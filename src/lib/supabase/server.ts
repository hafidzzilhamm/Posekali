import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cookieOptions, supabaseConfig } from "./config";

/** Returns null when Supabase isn't configured. */
export async function createSupabase() {
  // First, so these pages are never prerendered as signed out when a build lacks the variables.
  const store = await cookies();
  if (!supabaseConfig) return null;
  return createServerClient(supabaseConfig.url, supabaseConfig.key, {
    cookieOptions,
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        try {
          items.forEach(({ name, value, options }) => store.set(name, value, { ...options, ...cookieOptions }));
        } catch {
          // Server Components can't set cookies. proxy.ts has already refreshed the session.
        }
      },
    },
  });
}
