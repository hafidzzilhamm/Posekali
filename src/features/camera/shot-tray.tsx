"use client";

import { RefreshCw, X } from "lucide-react";
import { useStudio } from "@/features/studio/store";
import { useT } from "@/i18n/client";

/** Thumbnails of the session, each with retake and delete. */
export function ShotTray({
  slots,
  busy,
  onRetake,
}: {
  slots: number;
  busy: boolean;
  onRetake: (id: string) => void;
}) {
  const t = useT();
  const photos = useStudio((s) => s.photos);
  const removePhoto = useStudio((s) => s.removePhoto);
  const empty = Math.max(0, slots - photos.length);

  return (
    <div>
      <ul className="no-scrollbar flex gap-2 overflow-x-auto p-1 lg:grid lg:grid-cols-3">
        {photos.map((photo, i) => (
          <li key={photo.id} className="relative w-24 shrink-0 lg:w-auto">
            {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
            <img src={photo.url} alt={t("Photo {n}", { n: i + 1 })} className="aspect-[4/3] w-full rounded-lg object-cover" />
            <div className="mt-1 flex justify-between">
              <button
                type="button"
                disabled={busy}
                onClick={() => onRetake(photo.id)}
                aria-label={t("Retake photo {n}", { n: i + 1 })}
                className="grid size-10 place-items-center rounded-lg hover:bg-iris-soft disabled:opacity-40"
              >
                <RefreshCw className="size-4" />
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => removePhoto(photo.id)}
                aria-label={t("Delete photo {n}", { n: i + 1 })}
                className="grid size-10 place-items-center rounded-lg hover:bg-iris-soft disabled:opacity-40"
              >
                <X className="size-4" />
              </button>
            </div>
          </li>
        ))}
        {Array.from({ length: empty }, (_, i) => (
          <li
            key={`empty-${i}`}
            aria-hidden
            className="grid aspect-[4/3] w-24 shrink-0 place-items-center rounded-lg border-2 border-dashed border-ink/20 font-semibold text-ink-soft lg:w-auto"
          >
            {photos.length + i + 1}
          </li>
        ))}
      </ul>
      {photos.length > slots && (
        <p className="mt-1 px-1 text-sm text-ink-soft">
          {t("Your layout uses the first {slots}. You can swap in the others in the next step.", { slots })}
        </p>
      )}
    </div>
  );
}
