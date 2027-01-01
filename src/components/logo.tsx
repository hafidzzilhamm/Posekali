import { site } from "@/config/site";

/** A tilted photo strip. */
export function Logo() {
  return (
    <>
      <svg viewBox="0 0 32 32" className="size-8 shrink-0" aria-hidden>
        <g transform="rotate(9 16 16)">
          <rect x="8" y="1.5" width="16" height="29" rx="3" className="fill-ink" />
          <rect x="10.8" y="4.4" width="10.4" height="6.6" rx="1.2" fill="#cbc3f7" />
          <rect x="10.8" y="12.7" width="10.4" height="6.6" rx="1.2" fill="#fbcfe1" />
          <rect x="10.8" y="21" width="10.4" height="6.6" rx="1.2" fill="#bcdcfb" />
        </g>
      </svg>
      <span className="text-xl font-bold tracking-tight [font-stretch:115%] max-[25rem]:sr-only">{site.name}</span>
    </>
  );
}
