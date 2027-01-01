"use client";

import { useEffect } from "react";
import { Camera } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { getStyle } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";
import { useStudio } from "./store";
import { useStrip } from "./use-strip";

/** The strip in progress on this device, or a way to start one. */
export function DraftCard() {
  const t = useT();
  const status = useStudio((s) => s.status);
  const load = useStudio((s) => s.load);
  const project = useStudio((s) => s.project);
  const { design, photos, used, slots, missing, takenAt } = useStrip();
  useEffect(() => void load(), [load]);

  if (status !== "ready") return <div className="h-64" />;
  if (!photos.length) {
    return (
      <div className="grid justify-items-start gap-4">
        <h2 className="display text-3xl">{t("No strip in progress")}</h2>
        <p className="max-w-[42ch] text-ink-soft">
          {t("Pick a style and take a few photos. If you leave before the strip is finished, you can continue here.")}
        </p>
        <Button asChild>
          <Link href="/studio">
            <Camera /> {t("Start a strip")}
          </Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-8">
      <div className={design.layoutId === "strip" || design.layoutId === "trio" ? "w-28" : "w-44"}>
        <StripCanvas design={design} photos={used} takenAt={takenAt} label={t("Your strip in progress")} />
      </div>
      <div className="grid justify-items-start gap-3">
        <h2 className="display text-3xl">{t("Your strip in progress")}</h2>
        <p className="text-ink-soft">
          {t("{style}, {count} of {slots} photos.", { style: t(getStyle(design.styleId).name), count: used.length, slots })}{" "}
          {t(
            !project
              ? "Saved on this device only."
              : project.dirty
                ? "Has changes that aren't saved to “{name}” yet."
                : "Saved as “{name}”.",
            { name: project?.name },
          )}
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/studio/editor">{t(missing ? "Keep going" : "Finish strip")}</Link>
          </Button>
          <Button asChild variant="glass">
            <Link href="/studio">{t("Change style")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
