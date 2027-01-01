"use client";

import { useEffect, useState } from "react";
import { Camera, ImagePlus, Images, LayoutGrid, type LucideIcon, Palette, SlidersHorizontal, Sparkles, Sticker, Type } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getLayout, slotRects } from "@/features/photobooth/layouts";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { useT } from "@/i18n/client";
import type { Message } from "@/i18n/translate";
import { CropDialog } from "./crop-dialog";
import { DownloadDialog } from "./download-dialog";
import { HistoryButtons, useHistoryKeys } from "./history-buttons";
import { ItemLayer } from "./item-layer";
import { StickersPanel, TextPanel } from "./item-panels";
import { FilterPanel, LayoutPanel, MixPanel, PhotosPanel, StylePanel } from "./panels";
import { StripStage } from "./strip-stage";
import { useStudio } from "./store";
import { useStrip } from "./use-strip";

type ToolId = "style" | "layout" | "photos" | "filter" | "mix" | "stickers" | "text";

const tools: { id: ToolId; name: Message; icon: LucideIcon; Panel: React.ComponentType }[] = [
  { id: "style", name: "Style", icon: Sparkles, Panel: StylePanel },
  { id: "layout", name: "Layout", icon: LayoutGrid, Panel: LayoutPanel },
  { id: "photos", name: "Photos", icon: Images, Panel: PhotosPanel },
  { id: "filter", name: "Filter", icon: SlidersHorizontal, Panel: FilterPanel },
  { id: "mix", name: "Paper", icon: Palette, Panel: MixPanel },
  { id: "stickers", name: "Stickers", icon: Sticker, Panel: StickersPanel },
  { id: "text", name: "Text", icon: Type, Panel: TextPanel },
];

/** Undo only records while the editor is on screen. */
function useEditorHistory() {
  useEffect(() => {
    const { startHistory, stopHistory, endStep } = useStudio.getState();
    startHistory();
    window.addEventListener("pointerup", endStep);
    return () => {
      window.removeEventListener("pointerup", endStep);
      stopHistory();
    };
  }, []);
  useHistoryKeys();
}

/** `save` and `qr` need an account. They come from the server, which knows who is signed in. */
export function Editor({ save, qr }: { save: React.ReactNode; qr: React.ReactNode }) {
  const t = useT();
  useEditorHistory();
  const { design, photos, used, slots, missing, takenAt } = useStrip();
  const repeatPhotos = useStudio((s) => s.repeatPhotos);
  const selected = useStudio((s) => s.design.items.find((i) => i.id === s.selectedId));
  const select = useStudio((s) => s.select);
  const [toolId, setToolId] = useState<ToolId>("style");
  // On phones and tablets, choosing the open tool again folds its panel away.
  const [folded, setFolded] = useState(false);
  const [cropId, setCropId] = useState<string | null>(null);
  const tool = tools.find((t) => t.id === toolId) ?? tools[0];

  // Selecting an object opens the panel that edits it.
  const selectedKind = selected?.kind;
  const [seenId, setSeenId] = useState<string>();
  if (selected?.id !== seenId) {
    setSeenId(selected?.id);
    if (selectedKind) {
      setToolId(selectedKind === "text" ? "text" : "stickers");
      setFolded(false);
    }
  }

  if (!photos.length) return <NoPhotos />;

  const layout = getLayout(design.layoutId);
  const rects = slotRects(layout, design.spacing);

  return (
    <div
      className={cn(
        "mx-auto grid max-w-7xl grid-cols-1 gap-3 px-3 pb-[calc(4.75rem+env(safe-area-inset-bottom))] max-lg:h-[calc(100dvh-8.5rem)] max-lg:min-h-[27rem] sm:px-4 lg:h-[calc(100dvh-10.5rem)] lg:min-h-[26rem] lg:gap-4 lg:grid-cols-[5.5rem_minmax(0,1fr)_23rem] lg:pb-4",
        "short:h-[calc(100dvh-5.25rem)] short:min-h-0 short:grid-rows-1 short:pb-[calc(3.75rem+env(safe-area-inset-bottom))]",
        !folded && "short:grid-cols-[minmax(0,1fr)_min(20rem,44vw)]",
        folded ? "max-lg:grid-rows-[minmax(0,1fr)]" : "max-lg:grid-rows-[minmax(0,1fr)_34dvh]",
      )}
    >
      <h1 className="sr-only">{t("Finish your strip")}</h1>

      <nav
        aria-label={t("Editing tools")}
        className="glass-solid fixed inset-x-0 bottom-0 z-30 flex border-x-0 border-b-0 px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:static lg:flex-col lg:gap-1 lg:self-start lg:rounded-panel lg:border lg:p-2"
      >
        {tools.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === toolId}
            onClick={() => {
              setFolded(id === toolId && !folded);
              setToolId(id);
            }}
            className={cn(
              "grid min-w-0 flex-1 justify-items-center gap-1 rounded-control px-0.5 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-iris-soft max-[22rem]:text-[0.65rem] max-[18.5rem]:px-0 max-[18.5rem]:tracking-tighter lg:py-[clamp(0.25rem,1.4dvh,0.75rem)] short:flex short:items-center short:justify-center short:gap-2 short:py-3",
              id === toolId && "bg-iris-soft text-iris",
            )}
          >
            <Icon className="size-5" strokeWidth={1.9} />
            {t(name)}
          </button>
        ))}
      </nav>

      <section aria-label={t("Your strip")} className="relative flex min-h-0 flex-col gap-2 lg:gap-3">
        <StripStage layoutId={design.layoutId} className="min-h-0 flex-1 max-lg:px-12">
          <StripCanvas design={design} photos={used} takenAt={takenAt} label={t("Your strip")} />
          {rects.map((r, i) => {
            const box = {
              left: `${(r.x / layout.width) * 100}%`,
              top: `${(r.y / layout.height) * 100}%`,
              width: `${(r.w / layout.width) * 100}%`,
              height: `${(r.h / layout.height) * 100}%`,
            };
            const photo = photos[i];
            return photo ? (
              <button
                key={i}
                type="button"
                aria-label={t("Crop photo {n}", { n: i + 1 })}
                onClick={() => (selected ? select(null) : setCropId(photo.id))}
                className="absolute rounded-sm ring-iris transition-shadow hover:ring-3"
                style={box}
              />
            ) : (
              <Link
                key={i}
                href="/studio/upload"
                aria-label={t("Add photo {n}", { n: i + 1 })}
                className="absolute grid place-items-center rounded-sm border-2 border-dashed border-iris/70 text-iris hover:bg-iris-soft"
                style={box}
              >
                <ImagePlus className="size-6" />
              </Link>
            );
          })}
          <ItemLayer />
        </StripStage>

        {/* On small screens the strip needs the height, so Download floats beside it. */}
        <HistoryButtons className="absolute top-0 left-0 z-10 grid gap-1.5 lg:hidden" />
        <div className="absolute top-0 right-0 z-10 grid gap-1.5 lg:hidden">
          <DownloadDialog disabled={missing > 0} qr={qr} />
          {save}
        </div>

        <div
          className={cn(
            "glass flex flex-wrap items-center justify-end gap-2 rounded-2xl p-2",
            missing === 0 && "max-lg:hidden",
          )}
        >
          {missing > 0 ? (
            <>
              <p role="status" className="mr-auto pl-2 text-sm">
                {t(missing === 1 ? "1 spot is still empty." : "{n} spots are still empty.", { n: missing })}
              </p>
              <Button variant="glass" onClick={repeatPhotos}>
                {t("Repeat photos")}
              </Button>
              <Button asChild variant="glass" size="icon">
                <Link href="/studio/camera" aria-label={t("Take more photos")}>
                  <Camera />
                </Link>
              </Button>
            </>
          ) : (
            <p className="mr-auto pl-2 text-sm text-ink-soft">
              {photos.length > slots && `${t("{n} spare in Photos.", { n: photos.length - slots })} `}
              {t("Select a photo to crop it.")}
            </p>
          )}
          <HistoryButtons className="flex gap-1.5 max-lg:hidden" />
          <div className="flex gap-1.5 max-lg:hidden">
            {save}
            <DownloadDialog disabled={missing > 0} qr={qr} />
          </div>
        </div>
      </section>

      <section
        key={tool.id}
        aria-label={t(tool.name)}
        className={cn(
          "glass min-h-0 overflow-y-auto overscroll-contain rounded-panel p-4 sm:p-5",
          folded && "max-lg:hidden",
        )}
      >
        <tool.Panel />
      </section>
      <CropDialog photoId={cropId} onClose={() => setCropId(null)} />
    </div>
  );
}

function NoPhotos() {
  const t = useT();
  return (
    <div className="glass mx-4 grid max-w-xl justify-items-center gap-4 rounded-panel px-6 py-14 text-center sm:mx-auto">
      <ImagePlus className="size-10 text-iris" strokeWidth={1.6} />
      <h1 className="display text-3xl">{t("Your strip needs photos")}</h1>
      <p className="text-ink-soft">{t("Take some now or add ones you already have. Then finish and download the strip here.")}</p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button asChild>
          <Link href="/studio/camera">
            <Camera /> {t("Open camera")}
          </Link>
        </Button>
        <Button asChild variant="glass">
          <Link href="/studio/upload">
            <Images /> {t("Upload photos")}
          </Link>
        </Button>
      </div>
    </div>
  );
}
