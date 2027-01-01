"use server";

import { revalidatePath } from "next/cache";
import type { ZodError } from "zod";
import { getUser } from "@/features/auth/session";
import type { Message } from "@/i18n/translate";
import { createSupabase } from "@/lib/supabase/server";
import { MAX_PROJECTS } from "./limits";
import {
  designSchema,
  nameSchema,
  photosSchema,
  projectIdSchema,
  saveSchema,
  type OpenedProject,
  type SaveInput,
} from "./schema";
import { listFiles, removeFiles } from "./storage";

type Result<T = object> = ({ ok: true } & T) | { ok: false; error: Message };

const fail = (error: Message) => ({ ok: false, error }) as const;
/** The schemas only use messages that have a translation. */
const firstProblem = (error: ZodError) => error.issues[0].message as Message;
const SIGNED_OUT = fail("You're logged out. Log in, then try again.");
const FAILED = fail("We couldn't reach your projects. Try again in a minute.");
const GONE = fail("That project no longer exists.");

/** Runs with the signed-in user's own permissions. Details of a failure stay in the server log. */
async function asUser<T>(
  work: (supabase: NonNullable<Awaited<ReturnType<typeof createSupabase>>>, userId: string) => Promise<T>,
) {
  const [user, supabase] = await Promise.all([getUser(), createSupabase()]);
  if (!user || !supabase) return SIGNED_OUT;
  try {
    return await work(supabase, user.id);
  } catch (error) {
    console.error("Project action failed", error);
    return FAILED;
  }
}

function refreshLists() {
  revalidatePath("/[lang]/projects", "page");
  revalidatePath("/[lang]/dashboard", "page");
}

/**
 * First half of a save: makes sure the project exists and says which files still need uploading.
 * An existing project isn't changed until finishSave, so a failed upload can't damage it. A new
 * one is listed straight away, so photos from an unfinished save can still be found and deleted.
 */
export async function startSave(input: SaveInput): Promise<Result<{ id: string; missing: string[] }>> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success) return fail(firstProblem(parsed.error));
  const { id, name, design, photos, preview } = parsed.data;
  return asUser(async (supabase, userId) => {
    if (id) {
      const found = await supabase.from("projects").select("id").eq("id", id).maybeSingle();
      if (found.error) throw found.error;
      if (found.data) {
        const stored = new Set(await listFiles(supabase, userId, id));
        return { ok: true, id, missing: [...photos.map((p) => p.id), preview].filter((f) => !stored.has(f)) };
      }
      // Deleted elsewhere, or it belongs to another account on this device: save as new.
    }
    const { count, error: countError } = await supabase.from("projects").select("id", { count: "exact", head: true });
    if (countError) throw countError;
    // shortcut: two saves at the same moment can pass this together; move it to a trigger if it matters.
    if ((count ?? 0) >= MAX_PROJECTS) {
      return fail("You've reached the project limit. Delete one to save another.");
    }
    const created = await supabase
      .from("projects")
      .insert({ user_id: userId, name, design, photos: [] })
      .select("id")
      .single();
    if (created.error) throw created.error;
    refreshLists();
    return { ok: true, id: created.data.id, missing: [...photos.map((p) => p.id), preview] };
  });
}

/** Second half: points the project at the uploaded files, then deletes the ones it no longer uses. */
export async function finishSave(input: SaveInput & { id: string }): Promise<Result> {
  const parsed = saveSchema.safeParse(input);
  if (!parsed.success || !parsed.data.id) return FAILED;
  const { id, name, design, photos, preview } = parsed.data;
  return asUser(async (supabase, userId) => {
    const stored = await listFiles(supabase, userId, id);
    const used = new Set([...photos.map((p) => p.id), preview]);
    if ([...used].some((file) => !stored.includes(file))) {
      return fail("Some photos didn't upload. Save again to send the rest.");
    }
    const { data, error } = await supabase
      .from("projects")
      .update({ name, design, photos, preview, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) return GONE;
    // The save itself worked. Leftovers are removed by the next save or when the project is deleted.
    await removeFiles(supabase, userId, id, stored.filter((file) => !used.has(file))).catch((e) =>
      console.error("Could not remove unused project files", e),
    );
    refreshLists();
    return { ok: true };
  });
}

export async function getProject(id: string): Promise<Result<{ project: OpenedProject }>> {
  if (!projectIdSchema.safeParse(id).success) return GONE;
  return asUser(async (supabase) => {
    const { data, error } = await supabase
      .from("projects")
      .select("id, name, design, photos")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return GONE;
    const design = designSchema.safeParse(data.design);
    const photos = photosSchema.safeParse(data.photos);
    if (!design.success) return fail("This project can't be read.");
    if (!photos.success) return fail("This project has no photos because saving it didn't finish.");
    return { ok: true, project: { id: data.id, name: data.name, design: design.data, photos: photos.data } };
  });
}

export async function renameProject(id: string, name: string): Promise<Result<{ name: string }>> {
  const parsed = nameSchema.safeParse(name);
  if (!parsed.success) return fail(firstProblem(parsed.error));
  if (!projectIdSchema.safeParse(id).success) return GONE;
  return asUser(async (supabase) => {
    const { data, error } = await supabase
      .from("projects")
      .update({ name: parsed.data })
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) throw error;
    if (!data) return GONE;
    refreshLists();
    return { ok: true, name: parsed.data };
  });
}

export async function deleteProject(id: string): Promise<Result> {
  if (!projectIdSchema.safeParse(id).success) return GONE;
  return asUser(async (supabase, userId) => {
    // Files first: if that fails, the project stays listed and can be deleted again.
    await removeFiles(supabase, userId, id, await listFiles(supabase, userId, id));
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw error;
    refreshLists();
    return { ok: true };
  });
}
