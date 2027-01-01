import { site } from "@/config/site";

/** The letter P: a photo strip for its stem and a camera lens for its bowl. Also drawn in app/icon.svg. */
export function Logo() {
  return (
    <>
      <svg viewBox="6 2 53 60" className="h-8 shrink-0" aria-hidden>
        <path
          className="fill-ink"
          d="M14 4h24a19 19 0 0 1 0 38H28v12a6 6 0 0 1-6 6h-8a6 6 0 0 1-6-6V10a6 6 0 0 1 6-6z"
        />
        <rect x="13" y="9.5" width="10" height="12.5" rx="2" fill="#cbc3f7" />
        <rect x="13" y="25.7" width="10" height="12.5" rx="2" fill="#fbcfe1" />
        <rect x="13" y="42" width="10" height="12.5" rx="2" fill="#bcdcfb" />
        <circle cx="39" cy="23" r="11.5" fill="#5a4fd0" />
        <circle cx="39" cy="23" r="6.5" fill="#1b2145" />
        <circle cx="42.8" cy="19" r="2.7" fill="#fff" />
      </svg>
      <span className="text-xl font-bold tracking-tight [font-stretch:115%] max-[25rem]:sr-only">{site.name}</span>
    </>
  );
}
