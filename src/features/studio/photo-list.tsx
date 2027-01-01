"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Crop, ImageUp, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ACCEPTED_TYPES, readFiles } from "@/features/upload/files";
import { useT } from "@/i18n/client";
import { CropDialog } from "./crop-dialog";
import { useStudio } from "./store";
import { useStrip } from "./use-strip";

/** Every photo with reorder, crop, replace and delete. Used on the upload and finish steps. */
export function PhotoList({ className, onProblem }: { className?: string; onProblem: (problems: string[]) => void }) {
  const t = useT();
  const { photos, slots } = useStrip();
  const { movePhoto, removePhoto, replacePhoto } = useStudio.getState();
  const [cropId, setCropId] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  const replaceInput = useRef<HTMLInputElement>(null);
  const replaceId = useRef<string | null>(null);

  const replace = async (file: File | undefined) => {
    if (!file || !replaceId.current) return;
    const { images, problems } = await readFiles([file], 1, t);
    onProblem(problems);
    if (images[0]) replacePhoto(replaceId.current, images[0]);
  };

  return (
    <>
      <ul className={cn("grid grid-cols-2 gap-3", className)}>
        {photos.map((photo, i) => (
          <li
            key={photo.id}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", String(i));
              setDragFrom(i);
            }}
            onDragEnd={() => {
              setDragFrom(null);
              setDragOver(null);
            }}
            onDragOver={(e) => {
              if (dragFrom === null) return;
              e.preventDefault();
              setDragOver(i);
            }}
            onDrop={(e) => {
              if (dragFrom === null) return;
              e.preventDefault();
              e.stopPropagation();
              movePhoto(dragFrom, i);
            }}
            className={cn(
              "rounded-2xl border bg-field p-1.5 transition-[opacity,box-shadow]",
              dragFrom === i && "opacity-40",
              dragOver === i && dragFrom !== i && "ring-2 ring-iris",
            )}
          >
            <div className="relative cursor-grab">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
              <img
                src={photo.url}
                alt={t("Photo {n}", { n: i + 1 })}
                draggable={false}
                className={cn("aspect-[4/3] w-full rounded-xl object-cover", i >= slots && "opacity-55")}
              />
              <span className="glass-solid absolute top-1.5 left-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold">
                {i < slots ? i + 1 : t("Spare")}
              </span>
            </div>
            <div className="mt-1 flex justify-between">
              <Tool label={t("Move photo {n} earlier", { n: i + 1 })} disabled={i === 0} onClick={() => movePhoto(i, i - 1)}>
                <ArrowLeft />
              </Tool>
              <Tool
                label={t("Move photo {n} later", { n: i + 1 })}
                disabled={i === photos.length - 1}
                onClick={() => movePhoto(i, i + 1)}
              >
                <ArrowRight />
              </Tool>
              <Tool label={t("Crop photo {n}", { n: i + 1 })} onClick={() => setCropId(photo.id)}>
                <Crop />
              </Tool>
              <Tool
                label={t("Replace photo {n}", { n: i + 1 })}
                onClick={() => {
                  replaceId.current = photo.id;
                  replaceInput.current?.click();
                }}
              >
                <ImageUp />
              </Tool>
              <Tool label={t("Delete photo {n}", { n: i + 1 })} onClick={() => removePhoto(photo.id)}>
                <Trash2 />
              </Tool>
            </div>
          </li>
        ))}
      </ul>
      <input
        ref={replaceInput}
        type="file"
        accept={ACCEPTED_TYPES.join(",")}
        hidden
        aria-label={t("Replacement photo")}
        onChange={(e) => {
          void replace(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <CropDialog photoId={cropId} onClose={() => setCropId(null)} />
    </>
  );
}

function Tool({ label, children, ...props }: React.ComponentProps<"button"> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className="grid h-10 min-w-0 flex-1 place-items-center rounded-lg transition-colors hover:bg-iris-soft disabled:opacity-30 [&_svg]:size-4"
      {...props}
    >
      {children}
    </button>
  );
}
