"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { removeAllFiles } from "@/features/projects/storage";
import type { Message } from "@/i18n/translate";
import { createSupabase } from "@/lib/supabase/server";
import { safeNext } from "./safe-next";
import { currentPasswordSchema, emailSchema, loginSchema, passwordSchema, profileSchema, registerSchema } from "./schemas";

export type FormState = {
  /** May name one of the values below, such as {email}. The form translates it. */
  error?: Message;
  success?: Message;
  fields?: Record<string, Message[] | undefined>;
  /** Echoed back so that an error doesn't clear the form. Never includes the password. */
  values?: { email?: string; name?: string };
};

const NOT_CONFIGURED: FormState = { error: "Accounts aren't available on this site yet. You can still use the photobooth." };
const UNAVAILABLE: Message = "We couldn't reach the account service. Try again in a minute.";

function text(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value : "";
}

function invalid(error: z.ZodError, form: FormData): FormState {
  return {
    fields: z.flattenError(error).fieldErrors as FormState["fields"],
    values: { email: text(form, "email"), name: text(form, "name") },
  };
}

/** Maps to messages that are safe to show; details stay in the server log. */
function explain(error: { code?: string; status?: number; message: string }): Message {
  console.error("Supabase auth error", error.code, error.status);
  switch (error.code) {
    case "invalid_credentials":
      return "That email and password don't match. Check both, or reset your password.";
    case "email_not_confirmed":
      return "Confirm your email first. Open the link we sent you, then log in.";
    case "weak_password":
      return "That password is too easy to guess. Choose a longer one.";
    case "same_password":
      return "That's already your password. Choose a new one.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Too many attempts. Wait a few minutes, then try again.";
    case "signup_disabled":
      return "New accounts are closed right now.";
    default:
      return UNAVAILABLE;
  }
}

async function callbackUrl(next: string) {
  const list = await headers();
  const origin = process.env.SITE_URL || `http://${list.get("host")}`;
  return `${origin.replace(/\/$/, "")}/auth/callback?next=${encodeURIComponent(next)}`;
}

export async function logIn(_: FormState, form: FormData): Promise<FormState> {
  const parsed = loginSchema.safeParse({ email: text(form, "email"), password: text(form, "password") });
  if (!parsed.success) return invalid(parsed.error, form);
  const supabase = await createSupabase();
  if (!supabase) return NOT_CONFIGURED;
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: explain(error), values: { email: parsed.data.email } };
  revalidatePath("/", "layout");
  redirect(safeNext(form.get("next")));
}

export async function register(_: FormState, form: FormData): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    name: text(form, "name"),
    email: text(form, "email"),
    password: text(form, "password"),
  });
  if (!parsed.success) return invalid(parsed.error, form);
  const supabase = await createSupabase();
  if (!supabase) return NOT_CONFIGURED;
  const { name, email, password } = parsed.data;
  const next = safeNext(form.get("next"));
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name }, emailRedirectTo: await callbackUrl(next) },
  });
  // Same answer for an address that is taken, so this form can't be used to look people up.
  if (error && error.code !== "user_already_exists" && error.code !== "email_exists") {
    return { error: explain(error), values: { email, name } };
  }
  if (data?.session) {
    revalidatePath("/", "layout");
    redirect(next);
  }
  return {
    success: "Check {email} for a link to confirm your account. If you already have one, log in instead.",
    values: { email, name },
  };
}

export async function requestReset(_: FormState, form: FormData): Promise<FormState> {
  const parsed = emailSchema.safeParse({ email: text(form, "email") });
  if (!parsed.success) return invalid(parsed.error, form);
  const supabase = await createSupabase();
  if (!supabase) return NOT_CONFIGURED;
  const { email } = parsed.data;
  const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: await callbackUrl("/reset-password") });
  if (error) return { error: explain(error), values: { email } };
  return { success: "If {email} has an account, a reset link is on its way.", values: { email } };
}

export async function updatePassword(_: FormState, form: FormData): Promise<FormState> {
  const parsed = passwordSchema.safeParse({ password: text(form, "password") });
  if (!parsed.success) return invalid(parsed.error, form);
  const supabase = await createSupabase();
  if (!supabase) return NOT_CONFIGURED;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "This link has expired. Request a new one." };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: explain(error) };
  return { success: "Password saved." };
}

export async function updateProfile(_: FormState, form: FormData): Promise<FormState> {
  const parsed = profileSchema.safeParse({ name: text(form, "name") });
  if (!parsed.success) return invalid(parsed.error, form);
  const supabase = await createSupabase();
  if (!supabase) return NOT_CONFIGURED;
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login?next=/settings");
  const { error } = await supabase.auth.updateUser({ data: { name: parsed.data.name } });
  if (error) return { error: explain(error), values: { name: parsed.data.name } };
  revalidatePath("/", "layout");
  return { success: "Name saved.", values: { name: parsed.data.name } };
}

/** Asks for the password again, because this can't be undone. */
export async function deleteAccount(_: FormState, form: FormData): Promise<FormState> {
  const parsed = currentPasswordSchema.safeParse({ password: text(form, "password") });
  if (!parsed.success) return invalid(parsed.error, form);
  const supabase = await createSupabase();
  if (!supabase) return NOT_CONFIGURED;
  const { data } = await supabase.auth.getUser();
  if (!data.user?.email) redirect("/login?next=/settings");
  const { error } = await supabase.auth.signInWithPassword({ email: data.user.email, password: parsed.data.password });
  if (error) return { error: error.code === "invalid_credentials" ? "That password isn't right." : explain(error) };
  try {
    // Files first: if that fails, the account still exists and this can be tried again.
    await removeAllFiles(supabase, data.user.id);
    const deleted = await supabase.rpc("delete_account");
    if (deleted.error) throw deleted.error;
  } catch (problem) {
    console.error("Could not delete an account", problem);
    return { error: "Your account couldn't be deleted completely. Try again in a minute." };
  }
  await supabase.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/login?problem=deleted");
}

export async function logOut() {
  const supabase = await createSupabase();
  await supabase?.auth.signOut({ scope: "local" });
  revalidatePath("/", "layout");
  redirect("/");
}
