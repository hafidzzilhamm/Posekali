import { NextResponse, type NextRequest } from "next/server";
import { safeNext } from "@/features/auth/safe-next";
import { createSupabase } from "@/lib/supabase/server";

const OTP_TYPES = ["signup", "recovery", "email", "email_change"] as const;

/** Landing point for links in Supabase emails: the default ?code= or a ?token_hash= template. */
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const supabase = await createSupabase();
  const code = params.get("code");
  const tokenHash = params.get("token_hash");
  const type = OTP_TYPES.find((t) => t === params.get("type"));

  let ok = false;
  if (supabase && code) {
    ok = !(await supabase.auth.exchangeCodeForSession(code)).error;
  } else if (supabase && tokenHash && type) {
    ok = !(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).error;
  }
  const origin = process.env.SITE_URL || request.nextUrl.origin;
  const next = safeNext(params.get("next"));
  return NextResponse.redirect(new URL(ok ? next : `/login?problem=link&next=${encodeURIComponent(next)}`, origin));
}
