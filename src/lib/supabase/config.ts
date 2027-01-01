/** Supabase is optional: without these variables the app runs in guest mode. */
export const supabaseConfig =
  process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY
    ? { url: process.env.SUPABASE_URL, key: process.env.SUPABASE_PUBLISHABLE_KEY }
    : null;

/** Only the server talks to Supabase, so page scripts never need to read the session. */
export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;
