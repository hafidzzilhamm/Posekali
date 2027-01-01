import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSupabase } from "@/lib/supabase/server";

export type User = { id: string; email: string; name: string };

/** The signed-in user, verified with Supabase rather than trusted from the cookie. */
export const getUser = cache(async (): Promise<User | null> => {
  // Supabase compares the session with the clock, which Next.js only allows during a request.
  await connection();
  const supabase = await createSupabase();
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { id, email = "", user_metadata } = data.user;
  const name = typeof user_metadata.name === "string" ? user_metadata.name.trim() : "";
  return { id, email, name: name || email.split("@")[0] };
});

/** For account-only pages and actions. */
export async function requireUser(next: string): Promise<User> {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}
