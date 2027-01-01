"use client";

import { useRef, useState } from "react";
import { ArrowRight, Camera, ImagePlus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { PhotoList } from "@/features/studio/photo-list";
import { StripStage } from "@/features/studio/strip-stage";
import { useStudio } from "@/features/studio/store";
import { useStrip } from "@/features/studio/use-strip";
import { useT } from "@/i18n/client";
import { ACCEPTED_TYPES, MAX_FILE_MB, MAX_FILES, readFiles } from "./files";

export function UploadStudio() {
  const t = useT();
  const { design, photos, used, slots, missing, takenAt } = useStrip();
  const addPhotos = useStudio((s) => s.addPhotos);
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const add = async (files: File[]) => {
    if (!files.length || busy) return;
    setBusy(true);
    const result = await readFiles(files, MAX_FILES - photos.length, t);
    addPhotos(result.images);
    setProblems(result.problems);
    setBusy(false);
  };

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 pb-28 lg:grid-cols-[minmax(0,1fr)_19rem] lg:pb-10">
      <section aria-label={t("Upload")} className="glass grid grid-cols-1 content-start gap-5 rounded-panel p-4 sm:p-6">
        <div
          onDragOver={(e) => {
            if (!e.dataTransfer.types.includes("Files")) return;
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            setOver(false);
            if (!e.dataTransfer.files.length) return;
            e.preventDefault();
            void add([...e.dataTransfer.files]);
          }}
          className={cn(
            "grid justify-items-center gap-3 rounded-[1.25rem] border-2 border-dashed border-ink/25 px-5 text-center transition-colors",
            photos.length ? "py-6" : "py-16 sm:py-24",
            over && "border-iris bg-iris-soft",
          )}
        >
          {!photos.length && <ImagePlus className="size-10 text-iris" strokeWidth={1.6} />}
          <h1 className="display text-2xl sm:text-3xl">
            {photos.length ? t("Add more photos") : t("Add {slots} photos to fill your strip", { slots })}
          </h1>
          <p className="text-ink-soft">
            {t("Drop them here or choose from your device. JPG, PNG, or WebP, up to {max} MB each.", { max: MAX_FILE_MB })}
          </p>
          <Button onClick={() => input.current?.click()} disabled={busy || photos.length >= MAX_FILES}>
            {t(busy ? "Opening photos…" : "Choose photos")}
          </Button>
          <input
            ref={input}
            type="file"
            multiple
            hidden
            aria-label={t("Photos")}
            accept={ACCEPTED_TYPES.join(",")}
            onChange={(e) => {
              void add([...(e.target.files ?? [])]);
              e.target.value = "";
            }}
          />
        </div>

        {problems.length > 0 && (
          <ul role="alert" className="grid gap-1 rounded-control bg-danger/10 p-3.5 text-sm text-danger">
            {problems.map((problem, i) => (
              <li key={i}>{problem}</li>
            ))}
          </ul>
        )}

        {photos.length > 0 && <PhotoList onProblem={setProblems} className="sm:grid-cols-3 xl:grid-cols-4" />}
      </section>

      <aside aria-label={t("Your strip")} className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
        <StripStage layoutId={design.layoutId} className="h-[calc(100dvh-18rem)] min-h-64">
          <StripCanvas design={design} photos={used} takenAt={takenAt} label={t("Your strip, {count} of {slots} photos", { count: used.length, slots })} />
        </StripStage>
      </aside>

      <div className="glass-solid fixed inset-x-0 bottom-0 z-30 flex gap-2.5 border-x-0 border-b-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:col-start-2 lg:flex-col lg:rounded-panel lg:border">
        <Button asChild variant="glass" className="flex-1 lg:flex-none">
          <Link href="/studio/camera">
            <Camera /> {missing > 0 && photos.length > 0 ? t("Take the other {n}", { n: missing }) : t("Use the camera")}
          </Link>
        </Button>
        {photos.length > 0 && (
          <Button asChild className="flex-1 lg:flex-none">
            <Link href="/studio/editor">
              {t("Finish strip")} <ArrowRight />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
