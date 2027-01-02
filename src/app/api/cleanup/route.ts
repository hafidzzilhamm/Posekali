import { createClient } from "@supabase/supabase-js";
import { connection } from "next/server";
import { BUCKET } from "@/features/projects/storage";
import { supabaseConfig } from "@/lib/supabase/config";

const MAX_ROUNDS = 50;

/**
 * Deletes strips whose QR code has ended. Vercel calls it once a day (see vercel.json). It needs no
 * secret: the database only lets it delete files that should be gone already.
 */
export async function GET() {
  await connection();
  const headers = { "Cache-Control": "no-store" };
  if (!supabaseConfig) return new Response(null, { status: 404, headers });
  const supabase = createClient(supabaseConfig.url, supabaseConfig.key, { auth: { persistSession: false } });
  try {
    for (let round = 0; round < MAX_ROUNDS; round++) {
      const ended = await supabase.rpc("clean_shares");
      if (ended.error) throw ended.error;
      const files = ended.data as string[];
      if (!files.length) break;
      const { data, error } = await supabase.storage.from(BUCKET).remove(files);
      if (error) throw error;
      if (!data.length) throw new Error("No ended files could be deleted. Is the latest migration in place?");
    }
    return new Response(null, { status: 204, headers });
  } catch (error) {
    console.error("Cleanup failed", error);
    return new Response(null, { status: 502, headers });
  }
}
