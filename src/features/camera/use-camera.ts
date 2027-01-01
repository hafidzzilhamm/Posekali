"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { prepareImage, type PreparedImage } from "@/features/studio/prepare-image";
import { cameraProblem, type CameraProblem } from "./errors";

type Status = "off" | "starting" | "live" | CameraProblem;
type Source = { deviceId: string } | { facing: "user" | "environment" };

const stop = (stream: MediaStream | null) => stream?.getTracks().forEach((track) => track.stop());

/** Owns the MediaStream: starting, switching, capturing, and always releasing it. */
export function useCamera() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  // Bumped on every start or stop, so a slow getUserMedia can tell that it is out of date.
  const turn = useRef(0);
  const [status, setStatus] = useState<Status>("off");
  const [mirror, setMirror] = useState(true);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState<string>();

  const start = useCallback(async (source: Source = { facing: "user" }) => {
    const mine = ++turn.current;
    stop(streamRef.current);
    streamRef.current = null;
    if (!navigator.mediaDevices?.getUserMedia) {
      setStatus("unsupported");
      return;
    }
    setStatus("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          ...("deviceId" in source ? { deviceId: { exact: source.deviceId } } : { facingMode: source.facing }),
          width: { ideal: 1920 },
          height: { ideal: 1440 },
        },
      });
      const video = videoRef.current;
      if (mine !== turn.current || !video) {
        stop(stream);
        return;
      }
      streamRef.current = stream;
      const [track] = stream.getVideoTracks();
      track.addEventListener("ended", () => {
        if (mine === turn.current) setStatus("ended");
      });
      video.srcObject = stream;
      await video.play();
      if (mine !== turn.current) return;

      const settings = track.getSettings();
      setDeviceId(settings.deviceId);
      setMirror(settings.facingMode !== "environment");
      setStatus("live");
      // Labels are only available once access has been granted.
      const all = await navigator.mediaDevices.enumerateDevices();
      if (mine === turn.current) setDevices(all.filter((d) => d.kind === "videoinput"));
    } catch (error) {
      if (mine !== turn.current) return;
      stop(streamRef.current);
      streamRef.current = null;
      setStatus(cameraProblem(error));
    }
  }, []);

  /** Front/rear on phones; the next camera in the list on computers. */
  const switchCamera = useCallback(() => {
    const facing = streamRef.current?.getVideoTracks()[0]?.getSettings().facingMode;
    if (facing === "user" || facing === "environment") {
      return start({ facing: facing === "user" ? "environment" : "user" });
    }
    const next = devices[(devices.findIndex((d) => d.deviceId === deviceId) + 1) % devices.length];
    return next ? start({ deviceId: next.deviceId }) : undefined;
  }, [devices, deviceId, start]);

  const capture = useCallback(async (): Promise<PreparedImage> => {
    const video = videoRef.current;
    if (!video?.videoWidth) throw new Error("The camera isn't ready.");
    return prepareImage(video, video.videoWidth, video.videoHeight, mirror);
  }, [mirror]);

  // Skip our own "turn on" screen when access was granted on an earlier visit.
  useEffect(() => {
    let cancelled = false;
    const turns = turn;
    navigator.permissions
      ?.query({ name: "camera" as PermissionName })
      .then((permission) => {
        if (!cancelled && permission.state === "granted") void start();
      })
      .catch(() => {}); // Firefox and older Safari don't know this permission name.
    return () => {
      cancelled = true;
      turns.current++;
      stop(streamRef.current);
      streamRef.current = null;
      // Next.js keeps visited pages mounted but hidden, so this component can come back.
      setStatus("off");
    };
  }, [start]);

  return { videoRef, status, mirror, setMirror, devices, deviceId, start, switchCamera, capture };
}
