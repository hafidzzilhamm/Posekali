import "server-only";
import { createSupabase } from "@/lib/supabase/server";
import { MAX_PROJECTS } from "./limits";
import type { ProjectSummary } from "./schema";

/** The signed-in user's projects, newest first. Row level security keeps others out. Null means it failed. */
export async function listProjects(limit = MAX_PROJECTS): Promise<ProjectSummary[] | null> {
  const supabase = await createSupabase();
  if (!supabase) return null;
  const { data, error } = await supabase
    .from("projects")
    .select("id, name, preview, updated_at")
    .order("updated_at", { ascending: false })
    .limit(limit);
  if (error) {
    console.error("Could not list projects", error.code, error.message);
    return null;
  }
  return data.map((p) => ({ id: p.id, name: p.name, preview: p.preview, updatedAt: p.updated_at }));
}
