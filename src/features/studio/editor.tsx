"use client";

import { useState } from "react";
import { Camera, ImagePlus, Images, LayoutGrid, Palette, SlidersHorizontal, Sparkles, Type } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getLayout, slotRects } from "@/features/photobooth/layouts";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { CropDialog } from "./crop-dialog";
import { DownloadDialog } from "./download-dialog";
import { FilterPanel, LayoutPanel, MixPanel, PhotosPanel, StylePanel, TextPanel } from "./panels";
import { StripStage } from "./strip-stage";
import { useStudio } from "./store";
import { useStrip } from "./use-strip";

const tools = [
  { id: "style", name: "Style", icon: Sparkles, Panel: StylePanel },
  { id: "layout", name: "Layout", icon: LayoutGrid, Panel: LayoutPanel },
  { id: "photos", name: "Photos", icon: Images, Panel: PhotosPanel },
  { id: "filter", name: "Filter", icon: SlidersHorizontal, Panel: FilterPanel },
  { id: "mix", name: "Paper", icon: Palette, Panel: MixPanel },
  { id: "text", name: "Text", icon: Type, Panel: TextPanel },
] as const;

export function Editor() {
  const { design, photos, used, slots, missing, takenAt } = useStrip();
  const repeatPhotos = useStudio((s) => s.repeatPhotos);
  const [toolId, setToolId] = useState<(typeof tools)[number]["id"]>("style");
  const [cropId, setCropId] = useState<string | null>(null);
  const tool = tools.find((t) => t.id === toolId) ?? tools[0];

  if (!photos.length) return <NoPhotos />;

  const layout = getLayout(design.layoutId);
  const rects = slotRects(layout, design.spacing);

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-3 px-3 pb-[calc(4.75rem+env(safe-area-inset-bottom))] max-lg:h-[calc(100dvh-8.5rem)] max-lg:min-h-[27rem] max-lg:grid-rows-[minmax(0,1fr)_34dvh] sm:px-4 lg:h-[calc(100dvh-10.5rem)] lg:gap-4 lg:min-h-[34rem] lg:grid-cols-[5.5rem_minmax(0,1fr)_23rem] lg:pb-4">
      <h1 className="sr-only">Finish your strip</h1>

      <nav
        aria-label="Editing tools"
        className="glass-solid fixed inset-x-0 bottom-0 z-30 flex border-x-0 border-b-0 px-1 pt-1 pb-[max(0.25rem,env(safe-area-inset-bottom))] lg:static lg:flex-col lg:gap-1 lg:self-start lg:rounded-panel lg:border lg:p-2"
      >
        {tools.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === toolId}
            onClick={() => setToolId(id)}
            className={cn(
              "grid min-w-0 flex-1 justify-items-center gap-1 rounded-control px-1 py-2.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-iris-soft lg:py-3",
              id === toolId && "bg-iris-soft text-iris",
            )}
          >
            <Icon className="size-5" strokeWidth={1.9} />
            {name}
          </button>
        ))}
      </nav>

      <section aria-label="Your strip" className="relative flex min-h-0 flex-col gap-2 lg:gap-3">
        <StripStage layoutId={design.layoutId} className="min-h-0 flex-1">
          <StripCanvas design={design} photos={used} takenAt={takenAt} label="Your strip" />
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
                aria-label={`Crop photo ${i + 1}`}
                onClick={() => setCropId(photo.id)}
                className="absolute rounded-sm ring-iris transition-shadow hover:ring-3"
                style={box}
              />
            ) : (
              <Link
                key={i}
                href="/studio/upload"
                aria-label={`Add photo ${i + 1}`}
                className="absolute grid place-items-center rounded-sm border-2 border-dashed border-iris/70 text-iris hover:bg-iris-soft"
                style={box}
              >
                <ImagePlus className="size-6" />
              </Link>
            );
          })}
        </StripStage>

        {/* On small screens the strip needs the height, so Download floats beside it. */}
        <div className="absolute top-0 right-0 lg:hidden">
          <DownloadDialog disabled={missing > 0} />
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
                {missing === 1 ? "1 spot is" : `${missing} spots are`} still empty.
              </p>
              <Button variant="glass" onClick={repeatPhotos}>
                Repeat photos
              </Button>
              <Button asChild variant="glass" size="icon">
                <Link href="/studio/camera" aria-label="Take more photos">
                  <Camera />
                </Link>
              </Button>
            </>
          ) : (
            <p className="mr-auto pl-2 text-sm text-ink-soft">
              {photos.length > slots ? `${photos.length - slots} spare in Photos. ` : ""}Select a photo to crop it.
            </p>
          )}
          <div className="max-lg:hidden">
            <DownloadDialog disabled={missing > 0} />
          </div>
        </div>
      </section>

      <section
        key={tool.id}
        aria-label={tool.name}
        className="glass min-h-0 overflow-y-auto overscroll-contain rounded-panel p-4 sm:p-5"
      >
        <tool.Panel />
      </section>
      <CropDialog photoId={cropId} onClose={() => setCropId(null)} />
    </div>
  );
}

function NoPhotos() {
  return (
    <div className="glass mx-4 grid max-w-xl justify-items-center gap-4 rounded-panel px-6 py-14 text-center sm:mx-auto">
      <ImagePlus className="size-10 text-iris" strokeWidth={1.6} />
      <h1 className="display text-3xl">Your strip needs photos</h1>
      <p className="text-ink-soft">Take some now or add ones you already have. Then finish and download the strip here.</p>
      <div className="flex flex-wrap justify-center gap-2.5">
        <Button asChild>
          <Link href="/studio/camera">
            <Camera /> Open camera
          </Link>
        </Button>
        <Button asChild variant="glass">
          <Link href="/studio/upload">
            <Images /> Upload photos
          </Link>
        </Button>
      </div>
    </div>
  );
}
