"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowRight, Images, RotateCcw } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { getLayout, slotRects } from "@/features/photobooth/layouts";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { StripStage } from "@/features/studio/strip-stage";
import { useStudio } from "@/features/studio/store";
import { useStrip } from "@/features/studio/use-strip";
import { useT } from "@/i18n/client";
import { ShotTray } from "./shot-tray";
import { useCamera } from "./use-camera";
import { useSession } from "./use-session";
import { Viewfinder } from "./viewfinder";

const timers = [3, 5, 10].map((s) => ({ value: String(s), label: `${s}s` }));

export function CameraStudio() {
  const t = useT();
  const camera = useCamera();
  const { design, photos, used, slots, takenAt } = useStrip();
  const addPhotos = useStudio((s) => s.addPhotos);
  const replacePhoto = useStudio((s) => s.replacePhoto);
  const clearPhotos = useStudio((s) => s.clearPhotos);

  const [seconds, setSeconds] = useState("3");
  const [extra, setExtra] = useState("0");
  const [retakeId, setRetakeId] = useState<string | null>(null);
  const [shotCount, setShotCount] = useState(0);
  const [failed, setFailed] = useState(false);
  const retakeRef = useRef<string | null>(null);

  const target = slots + Number(extra);
  const remaining = Math.max(0, target - photos.length);

  const { capture } = camera;
  const shoot = useCallback(async () => {
    try {
      const image = await capture();
      setShotCount((n) => n + 1);
      if (retakeRef.current) replacePhoto(retakeRef.current, image);
      else addPhotos([image]);
    } catch (error) {
      console.warn("Capture failed", error);
      setFailed(true);
    }
  }, [capture, addPhotos, replacePhoto]);

  const session = useSession(shoot);

  const begin = async (shots: number, retake: string | null = null) => {
    setFailed(false);
    retakeRef.current = retake;
    setRetakeId(retake);
    await session.begin(shots, Number(seconds));
    retakeRef.current = null;
    setRetakeId(null);
  };
  const cancel = () => {
    session.cancel();
    retakeRef.current = null;
    setRetakeId(null);
  };

  // Frame the live picture like the slot that the next photo lands in.
  const layout = getLayout(design.layoutId);
  const rects = slotRects(layout, design.spacing);
  const retakeIndex = photos.findIndex((p) => p.id === retakeId);
  const slot = rects[(retakeIndex >= 0 ? retakeIndex : photos.length) % rects.length];
  const live = camera.status === "live";

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-3 pb-6 sm:px-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <section aria-label={t("Camera")} className="glass grid grid-cols-1 content-start gap-3 self-start rounded-panel p-2.5 sm:p-3 short:grid-cols-[minmax(0,1fr)_14rem]">
        <Viewfinder camera={camera} aspect={slot.w / slot.h} count={session.count} shots={shotCount} />

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-3 px-1 pb-1.5 sm:gap-x-5 short:content-center">
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <span className="text-sm font-semibold">{t("Timer")}</span>
            <Segmented label={t("Countdown")} value={seconds} options={timers} onChange={setSeconds} disabled={session.running} />
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            <span className="text-sm font-semibold">{t("Shots")}</span>
            <Segmented
              label={t("Number of shots")}
              value={extra}
              options={[0, 2, 4].map((n) => ({ value: String(n), label: String(slots + n) }))}
              onChange={setExtra}
              disabled={session.running}
            />
          </div>

          {session.running ? (
            <Button size="lg" variant="danger" onClick={cancel} className="w-full sm:w-auto sm:min-w-52">
              {t("Stop")}
            </Button>
          ) : remaining > 0 ? (
            <Button size="lg" disabled={!live} onClick={() => begin(remaining)} className="w-full sm:w-auto sm:min-w-52">
              {t(photos.length === 0 ? "Take {n} photos" : "Take {n} more", { n: remaining })}
            </Button>
          ) : (
            <Button asChild size="lg" className="w-full sm:w-auto sm:min-w-52">
              <Link href="/studio/editor">
                {t("Finish strip")} <ArrowRight />
              </Link>
            </Button>
          )}
        </div>
        <p role="status" className="sr-only">
          {session.running
            ? t("{n} photos left", { n: session.left })
            : t("{n} photos taken", { n: photos.length })}
        </p>
        {failed && (
          <p role="alert" className="px-2 pb-2 text-center text-sm text-danger">
            {t("That shot didn't save. Take it again.")}
          </p>
        )}
      </section>

      <aside aria-label={t("Your strip")} className="grid grid-cols-1 content-start gap-4">
        <StripStage layoutId={design.layoutId} className="hidden h-[calc(100dvh-24rem)] min-h-64 lg:grid">
          <StripCanvas design={design} photos={used} takenAt={takenAt} label={t("Your strip, {count} of {slots} photos", { count: used.length, slots })} />
        </StripStage>

        <ShotTray slots={slots} busy={session.running || !live} onRetake={(id) => void begin(1, id)} />

        <div className="flex flex-wrap gap-2">
          <Button asChild variant="glass" className="flex-1">
            <Link href="/studio/upload">
              <Images /> {t("Upload instead")}
            </Link>
          </Button>
          {photos.length > 0 && !session.running && (
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="glass" className="flex-1">
                  <RotateCcw /> {t("Start over")}
                </Button>
              </DialogTrigger>
              <DialogContent
                title={t("Delete these photos?")}
                description={t("All {n} photos in this strip will be deleted from this device.", { n: photos.length })}
              >
                <div className="flex justify-end gap-2">
                  <DialogClose asChild>
                    <Button variant="ghost">{t("Keep photos")}</Button>
                  </DialogClose>
                  <DialogClose asChild>
                    <Button variant="danger" onClick={clearPhotos}>
                      {t("Delete photos")}
                    </Button>
                  </DialogClose>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </aside>
    </div>
  );
}
