"use client";

import { useEffect } from "react";
import { Camera, Images } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { designFromQuery } from "@/features/photobooth/design-query";
import { LayoutPicker } from "@/features/photobooth/pickers";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { getStyle, styles } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";
import { FavoriteButton, FrameShelf } from "./favorites";
import { FramePicker } from "./frame-picker";
import { OwnFrames, SaveFrameButton } from "./own-frames";
import { StripStage } from "./strip-stage";
import { SurpriseButton } from "./surprise-button";
import { useStudio } from "./store";
import { useStrip } from "./use-strip";

/** Applies a design that arrived in the address, then cleans the address up. */
function useDesignFromAddress() {
  const params = useSearchParams();
  const router = useRouter();
  const setDesign = useStudio((s) => s.setDesign);
  useEffect(() => {
    const design = designFromQuery(new URLSearchParams(params));
    if (!design) return;
    setDesign(design);
    router.replace("/studio", { scroll: false });
  }, [params, router, setDesign]);
}

export function StyleStudio() {
  const t = useT();
  useDesignFromAddress();
  const { design, photos, used, slots, takenAt } = useStrip();
  const setDesign = useStudio((s) => s.setDesign);
  const chooseFrame = useStudio((s) => s.chooseFrame);
  const style = getStyle(design.styleId);
  const hasPhotos = photos.length > 0;

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-5 px-4 pb-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] lg:pb-10">
      <section aria-label={t("Preview")} className="lg:sticky lg:top-24 lg:self-start">
        <StripStage layoutId={design.layoutId} className="h-[46dvh] lg:h-[calc(100dvh-14rem)]">
          <StripCanvas
            design={design}
            photos={hasPhotos ? used : undefined}
            takenAt={takenAt}
            label={t("Preview: {style}", { style: t(style.name) })}
          />
        </StripStage>
        {!hasPhotos && <p className="mt-3 text-center text-sm text-ink-soft">{t("Example photos. Yours go here.")}</p>}
      </section>

      <section className="glass grid grid-cols-1 content-start gap-7 rounded-panel p-5 sm:p-7">
        <div>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h1 className="display text-3xl sm:text-4xl">{t("Pick a style")}</h1>
            <SurpriseButton />
          </div>
          <div role="group" aria-label={t("Style")} className="grid gap-1.5 sm:grid-cols-2">
            {styles.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === design.styleId}
                onClick={() => chooseFrame(s.id)}
                className={cn(
                  "rounded-control p-3 text-left transition-colors hover:bg-iris-soft",
                  s.id === design.styleId && "bg-iris-soft ring-2 ring-iris",
                )}
              >
                <span className="block font-bold">{t(s.name)}</span>
                <span className="block text-sm leading-snug text-ink-soft">{t(s.description)}</span>
              </button>
            ))}
          </div>
        </div>

        <OwnFrames />
        <FrameShelf />

        <div>
          <div className="mb-1.5 flex min-h-11 items-center justify-between">
            <h2 className="text-lg font-bold">{t("Frame")}</h2>
            <FavoriteButton frameId={design.frameId} />
          </div>
          <FramePicker />
          <SaveFrameButton className="mt-3" />
        </div>

        <div>
          <h2 className="mb-3 text-lg font-bold">{t("Layout")}</h2>
          <LayoutPicker value={design.layoutId} onChange={(layoutId) => setDesign({ layoutId })} className="sm:grid-cols-6" />
        </div>
      </section>

      <div className="glass-solid fixed inset-x-0 bottom-0 z-30 border-x-0 border-b-0 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:static lg:col-start-2 lg:rounded-panel lg:border lg:p-4">
        <div className="flex items-center gap-2.5">
          <p className="mr-auto hidden pl-2 text-ink-soft lg:block">
            {hasPhotos
              ? t("{count} of {slots} photos ready", { count: photos.length, slots })
              : t("This layout needs {slots} photos", { slots })}
          </p>
          <Button asChild variant="glass" className="flex-1 lg:flex-none">
            <Link href="/studio/upload">
              <Images /> {t("Upload photos")}
            </Link>
          </Button>
          <Button asChild className="flex-1 lg:flex-none">
            {photos.length >= slots ? (
              <Link href="/studio/editor">{t("Finish strip")}</Link>
            ) : (
              <Link href="/studio/camera">
                <Camera /> {t("Open camera")}
              </Link>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
