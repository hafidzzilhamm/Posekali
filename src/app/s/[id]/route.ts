import { NextResponse, type NextRequest } from "next/server";
import { BUCKET } from "@/features/projects/storage";
import { SHARE_ID } from "@/features/share/limits";
import { supabaseConfig } from "@/lib/supabase/config";
import { createSupabase } from "@/lib/supabase/server";

/** Opens the strip behind a QR code. Short addresses make simple codes that any phone can scan. */
export async function GET(request: NextRequest, ctx: RouteContext<"/s/[id]">) {
  const { id } = await ctx.params;
  const supabase = SHARE_ID.test(id) ? await createSupabase() : null;
  const { data, error } = supabase ? await supabase.rpc("share_url", { share_id: id }) : { data: null, error: null };
  if (error) console.error("Could not look up a shared strip", error.message);
  // Accounts can write their own links, so only follow ones to our own storage.
  const ours = `${supabaseConfig?.url.replace(/\/$/, "")}/storage/v1/object/sign/${BUCKET}/`;
  const found = typeof data === "string" && data.startsWith(ours);
  const response = NextResponse.redirect(found ? data : new URL("/expired", process.env.SITE_URL || request.nextUrl.origin));
  response.headers.set("Cache-Control", "no-store");
  return response;
}
