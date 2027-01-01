"use client";

import { useEffect } from "react";
import { useT } from "@/i18n/client";
import { useStudio } from "./store";

/** Restores the saved draft before any studio screen renders. */
export function StudioBoundary({ children }: { children: React.ReactNode }) {
  const t = useT();
  const status = useStudio((s) => s.status);
  const canSave = useStudio((s) => s.canSave);
  const load = useStudio((s) => s.load);
  useEffect(() => void load(), [load]);

  if (status !== "ready") {
    return (
      <div role="status" className="grid min-h-[60dvh] place-items-center text-ink-soft">
        {t("Opening the studio…")}
      </div>
    );
  }
  return (
    <>
      {!canSave && (
        <p role="status" className="mx-auto mb-3 max-w-2xl px-4 text-center text-sm text-ink-soft">
          {t("This browser isn't letting us keep a draft. Download your strip before you close this tab.")}
        </p>
      )}
      {children}
    </>
  );
}
