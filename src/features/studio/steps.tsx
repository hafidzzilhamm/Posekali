"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import type { Message } from "@/i18n/translate";
import { useStudio } from "./store";

const steps: { name: Message; href: string; paths: string[] }[] = [
  { name: "Style", href: "/studio", paths: ["/studio"] },
  { name: "Photos", href: "/studio/camera", paths: ["/studio/camera", "/studio/upload"] },
  { name: "Finish", href: "/studio/editor", paths: ["/studio/editor"] },
];

export function StudioSteps() {
  const t = useT();
  // Prerendered pages see the language in the path; the address bar never has it.
  const pathname = usePathname().replace(/^\/(id|en)(?=\/|$)/, "");
  const hasPhotos = useStudio((s) => s.photos.length > 0);
  return (
    <nav aria-label={t("Studio steps")} className={cn("mx-auto mb-2 w-full max-w-md px-4 lg:mb-4", /camera|editor/.test(pathname) && "short:hidden")}>
      <ol className="flex items-center gap-2 text-sm font-semibold">
        {steps.map((step, i) => {
          const current = step.paths.includes(pathname);
          const locked = step.name === "Finish" && !hasPhotos && !current;
          const content = (
            <>
              <span
                className={cn(
                  "grid size-6 place-items-center rounded-full text-xs",
                  current ? "bg-ink text-canvas" : "bg-ink/12",
                )}
              >
                {i + 1}
              </span>
              {t(step.name)}
            </>
          );
          return (
            <li key={step.name} className="flex flex-1 items-center gap-2 last:flex-none">
              {locked ? (
                <span className="flex items-center gap-2 text-ink-soft" title={t("Add a photo first")}>
                  {content}
                </span>
              ) : (
                <Link
                  href={step.href}
                  aria-current={current ? "step" : undefined}
                  className={cn("flex min-h-11 items-center gap-2 rounded-lg", !current && "text-ink-soft hover:text-ink")}
                >
                  {content}
                </Link>
              )}
              {i < steps.length - 1 && <span aria-hidden className="h-0.5 flex-1 rounded-full bg-ink/15" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
