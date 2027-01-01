import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** The private bucket created by supabase/migrations. */
export const BUCKET = "projects";

export const filePath = (userId: string, projectId: string, fileId: string) =>
  `${userId}/${projectId}/${fileId}.jpg`;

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
