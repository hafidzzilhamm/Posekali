"use client";

import { useEffect } from "react";
import { Camera } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { getStyle } from "@/features/photobooth/styles";
import { useStudio } from "./store";
import { useStrip } from "./use-strip";

/** The strip in progress on this device, or a way to start one. */
export function DraftCard() {
  const status = useStudio((s) => s.status);
  const load = useStudio((s) => s.load);
  const project = useStudio((s) => s.project);
  const { design, photos, used, slots, missing, takenAt } = useStrip();
  useEffect(() => void load(), [load]);

  if (status !== "ready") return <div className="h-64" />;
  if (!photos.length) {
    return (
      <div className="grid justify-items-start gap-4">
        <h2 className="display text-3xl">No strip in progress</h2>
        <p className="max-w-[42ch] text-ink-soft">
          Pick a style and take a few photos. Your strip waits here if you leave before it&apos;s finished.
        </p>
        <Button asChild>
          <Link href="/studio">
            <Camera /> Start a strip
          </Link>
        </Button>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-8">
      <div className={design.layoutId === "strip" || design.layoutId === "trio" ? "w-28" : "w-44"}>
        <StripCanvas design={design} photos={used} takenAt={takenAt} label="Your strip in progress" />
      </div>
      <div className="grid justify-items-start gap-3">
        <h2 className="display text-3xl">Your strip in progress</h2>
        <p className="text-ink-soft">
          {getStyle(design.styleId).name}, {used.length} of {slots} photos.{" "}
          {!project
            ? "Saved on this device only."
            : project.dirty
              ? `Has changes that aren't saved to “${project.name}” yet.`
              : `Saved as “${project.name}”.`}
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          <Button asChild>
            <Link href="/studio/editor">{missing ? "Keep going" : "Finish strip"}</Link>
          </Button>
          <Button asChild variant="glass">
            <Link href="/studio">Change style</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
