import type { SupabaseClient } from "@supabase/supabase-js";
import type { NextRequest } from "next/server";
import { getUser } from "@/features/auth/session";
import { BUCKET, filePath, readJpeg } from "@/features/projects/storage";
import { MAX_SHARES, SHARE_DAYS, SHARE_ID } from "@/features/share/limits";
import { createSupabase } from "@/lib/supabase/server";

/** Finished strips that someone made a link for. Storage policies keep each account to its own folder. */
const FOLDER = "shared";

const answer = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

/** Runs with the signed-in user's own permissions. Details of a failure stay in the server log. */
async function asUser(work: (supabase: SupabaseClient, userId: string) => Promise<Response>) {
  const [user, supabase] = await Promise.all([getUser(), createSupabase()]);
  if (!user || !supabase) return answer(401);
  try {
    return await work(supabase, user.id);
  } catch (error) {
    console.error("Share request failed", error);
    return answer(502);
  }
}

/** Files first: if that fails, the links stay listed and can be deleted again. */
async function removeShares(supabase: SupabaseClient, userId: string, ids: string[]) {
  if (!ids.length) return;
  const files = await supabase.storage.from(BUCKET).remove(ids.map((id) => filePath(userId, FOLDER, id)));
  if (files.error) throw files.error;
  const links = await supabase.from("shares").delete().in("id", ids);
  if (links.error) throw links.error;
}

async function ownShares(supabase: SupabaseClient) {
  const { data, error } = await supabase.from("shares").select("id, expires_at");
  if (error) throw error;
  return data as { id: string; expires_at: string }[];
}

/** Stores one strip behind a short link that stops working after a week. */
export const POST = (request: NextRequest) =>
  asUser(async (supabase, userId) => {
    const bytes = await readJpeg(request);
    if (typeof bytes === "number") return answer(bytes);

    const shares = await ownShares(supabase);
    const expired = shares.filter((s) => Date.parse(s.expires_at) < Date.now());
    await removeShares(supabase, userId, expired.map((s) => s.id));
    if (shares.length - expired.length >= MAX_SHARES) return answer(409);

    const id = crypto.randomUUID().replaceAll("-", "").slice(-16);
    const path = filePath(userId, FOLDER, id);
    const bucket = supabase.storage.from(BUCKET);
    const seconds = SHARE_DAYS * 86_400;
    const stored = await bucket.upload(path, bytes, { contentType: "image/jpeg" });
    if (stored.error) throw stored.error;
    const signed = await bucket.createSignedUrl(path, seconds);
    const expiresAt = new Date(Date.now() + seconds * 1000).toISOString();
    const listed = signed.data && (await supabase.from("shares").insert({ id, url: signed.data.signedUrl, expires_at: expiresAt }));
    const problem = signed.error ?? listed?.error;
    if (problem) {
      // Without its link nobody could find this file again to delete it.
      await bucket.remove([path]);
      throw problem;
    }
    return Response.json({ id }, { headers: { "Cache-Control": "no-store" } });
  });

/** Deletes one shared strip, or all of them without an id. Their links stop working. */
export const DELETE = (request: NextRequest) =>
  asUser(async (supabase, userId) => {
    const id = request.nextUrl.searchParams.get("id");
    if (id !== null && !SHARE_ID.test(id)) return answer(404);
    await removeShares(supabase, userId, id ? [id] : (await ownShares(supabase)).map((s) => s.id));
    return answer(204);
  });
