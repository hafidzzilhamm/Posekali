/** Only allows paths on this site, so links can't bounce people to somewhere else after login. */
export function safeNext(next: unknown, fallback = "/dashboard"): string {
  if (typeof next !== "string" || !next.startsWith("/")) return fallback;
  try {
    const url = new URL(next, "http://site.invalid");
    return url.origin === "http://site.invalid" ? url.pathname + url.search : fallback;
  } catch {
    return fallback;
  }
}
