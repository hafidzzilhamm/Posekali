import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { MAX_FILE_BYTES } from "./limits";

/** The private bucket created by supabase/migrations. */
export const BUCKET = "projects";

export const filePath = (userId: string, projectId: string, fileId: string) =>
  `${userId}/${projectId}/${fileId}.jpg`;

/** The JPEG in a request, or the HTTP status that explains why it was refused. */
export async function readJpeg(request: Request): Promise<Uint8Array<ArrayBuffer> | number> {
  // A missing length reads as 0 and is refused too.
  const length = Number(request.headers.get("content-length"));
  if (!length) return 411;
  if (length > MAX_FILE_BYTES) return 413;
  const bytes = new Uint8Array(await request.arrayBuffer());
  if (bytes.length > MAX_FILE_BYTES) return 413;
  return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff ? bytes : 415;
}

/** Ids of the files stored for a project. */
export async function listFiles(supabase: SupabaseClient, userId: string, projectId: string): Promise<string[]> {
  const { data, error } = await supabase.storage.from(BUCKET).list(`${userId}/${projectId}`, { limit: 1000 });
  if (error) throw error;
  return data.map((file) => file.name.replace(/\.jpg$/, ""));
}

export async function removeFiles(supabase: SupabaseClient, userId: string, projectId: string, files: string[]) {
  if (!files.length) return;
  const { error } = await supabase.storage.from(BUCKET).remove(files.map((f) => filePath(userId, projectId, f)));
  if (error) throw error;
}

/** Everything an account has stored, including leftovers of projects that are no longer listed. */
export async function removeAllFiles(supabase: SupabaseClient, userId: string) {
  const { data: folders, error } = await supabase.storage.from(BUCKET).list(userId, { limit: 1000 });
  if (error) throw error;
  for (const { name } of folders) {
    await removeFiles(supabase, userId, name, await listFiles(supabase, userId, name));
  }
}
