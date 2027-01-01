import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, toLocale } from "@/i18n/translate";
import { cookieOptions, supabaseConfig } from "@/lib/supabase/config";

/**
 * Serves each page in the chosen language from app/[lang] without showing that in the address, and
 * refreshes the session cookie. Access is checked again next to the data (see
 * features/auth/session.ts); this is not the security boundary.
 */
export async function proxy(request: NextRequest) {
  const proceed = () => {
    if (request.nextUrl.pathname.startsWith("/api/")) return NextResponse.next({ request });
    const url = request.nextUrl.clone();
    url.pathname = `/${toLocale(request.cookies.get(LOCALE_COOKIE)?.value)}${url.pathname}`;
    return NextResponse.rewrite(url, { request });
  };
  let response = proceed();
  if (!supabaseConfig) return response;

  const supabase = createServerClient(supabaseConfig.url, supabaseConfig.key, {
    cookieOptions,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (items, headers) => {
        items.forEach(({ name, value }) => request.cookies.set(name, value));
        response = proceed();
        items.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, { ...options, ...cookieOptions }),
        );
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });
  await supabase.auth.getUser();
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|auth/callback|s/|.*\\.(?:svg|png|jpg|ico|webp)$).*)"],
};
