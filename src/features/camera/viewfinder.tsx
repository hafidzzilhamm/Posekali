"use client";

import { Camera, CameraOff, FlipHorizontal2, Images, Lightbulb, SwitchCamera } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { usePrefs } from "@/features/studio/prefs";
import { useT } from "@/i18n/client";
import { cameraHelp } from "./errors";
import { shufflePoses } from "./poses";
import type { useCamera } from "./use-camera";

export function Viewfinder({
  camera,
  aspect,
  count,
  shots,
}: {
  camera: ReturnType<typeof useCamera>;
  aspect: number;
  count: number | null;
  /** Photos taken so far: each one flashes, then suggests another pose. */
  shots: number;
}) {
  const t = useT();
  const { videoRef, status, mirror, setMirror, devices, deviceId, start, switchCamera } = camera;
  const live = status === "live";
  const running = count !== null;
  const posesOn = usePrefs((p) => p.poses);
  const togglePoses = usePrefs((p) => p.togglePoses);
  const [poses] = useState(shufflePoses);

  return (
    <div
      className="relative grid max-h-[62dvh] min-h-80 w-full place-items-center overflow-hidden rounded-[1.25rem] bg-[#171a38] text-white [container-type:size] sm:h-[min(62dvh,44rem)] short:h-[calc(100dvh-7rem)] short:max-h-none short:min-h-0"
      style={{ aspectRatio: aspect }}
    >
      <div
        className="relative overflow-hidden rounded-xl"
        style={{ width: `min(100cqw, calc(100cqh * ${aspect}))`, aspectRatio: aspect }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          aria-label={t("Live camera preview")}
          className={cn("size-full object-cover", mirror && "-scale-x-100", !live && "invisible")}
        />
        {shots > 0 && <div key={shots} aria-hidden className="pointer-events-none absolute inset-0 animate-flash bg-white" />}
        <AnimatePresence>
          {running && count > 0 && (
            <motion.div
              key={count}
              initial={{ opacity: 0, scale: 1.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.25 }}
              className="display pointer-events-none absolute inset-0 grid place-items-center text-[min(38cqh,12rem)] [text-shadow:0_4px_30px_rgb(20_22_60/0.6)]"
            >
              <span role="timer" aria-live="assertive">
                {count}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!live && (
        <div className="absolute inset-0 grid place-items-center p-6 text-center">
          {status === "starting" ? (
            <p role="status">{t("Starting the camera. Your browser may ask for permission.")}</p>
          ) : (
            <CameraGate problem={status === "off" ? null : status} onStart={() => void start()} />
          )}
        </div>
      )}

      {live && posesOn && (
        <p className="glass-solid absolute top-3 left-1/2 w-max max-w-[90%] -translate-x-1/2 rounded-full px-4 py-1.5 text-center font-semibold text-ink">
          {t(poses[shots % poses.length])}
        </p>
      )}

      {live && !running && (
        <div className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 text-ink">
          <Button
            variant="glass"
            aria-pressed={mirror}
            onClick={() => setMirror(!mirror)}
            className="glass-solid aria-pressed:text-iris"
          >
            <FlipHorizontal2 /> {t(mirror ? "Mirror on" : "Mirror off")}
          </Button>
          <Button
            variant="glass"
            aria-pressed={posesOn}
            aria-label={t("Pose ideas")}
            title={t("Pose ideas")}
            onClick={togglePoses}
            className="glass-solid aria-pressed:text-iris max-sm:size-11 max-sm:px-0"
          >
            <Lightbulb /> <span className="max-sm:sr-only">{t("Pose ideas")}</span>
          </Button>
          {devices.length > 1 && (
            <>
              <Button variant="glass" size="icon" aria-label={t("Switch camera")} onClick={() => void switchCamera()} className="glass-solid">
                <SwitchCamera />
              </Button>
              <select
                aria-label={t("Camera")}
                value={deviceId}
                onChange={(e) => void start({ deviceId: e.target.value })}
                className="glass-solid hidden h-11 max-w-56 truncate rounded-control px-3 text-sm font-semibold sm:block"
              >
                {devices.map((d, i) => (
                  <option key={d.deviceId} value={d.deviceId}>
                    {d.label || t("Camera {n}", { n: i + 1 })}
                  </option>
                ))}
              </select>
            </>
          )}
        </div>
      )}
    </div>
  );
}

function CameraGate({ problem, onStart }: { problem: keyof typeof cameraHelp | null; onStart: () => void }) {
  const t = useT();
  const help = problem && cameraHelp[problem];
  const Icon = problem ? CameraOff : Camera;
  return (
    <div role={problem ? "alert" : undefined} className="grid max-w-md justify-items-center gap-3">
      <span className="grid size-16 place-items-center rounded-full bg-white/12 short:hidden">
        <Icon className="size-7" />
      </span>
      <h1 className="text-2xl font-bold">{t(help ? help.title : "The camera is off")}</h1>
      <p className="text-white/80">
        {t(
          help
            ? help.body
            : "Turn on your camera and choose Allow when your browser asks. Photos stay on this device.",
        )}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Button onClick={onStart} className="bg-white text-[#1b2145]">
          {t(problem ? "Try again" : "Turn on camera")}
        </Button>
        {problem && (
          <Button asChild variant="ghost" className="border border-white/30 hover:bg-white/10">
            <Link href="/studio/upload">
              <Images /> {t("Upload photos")}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
