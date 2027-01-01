import type { Message } from "@/i18n/translate";

export type CameraProblem = "unsupported" | "denied" | "missing" | "busy" | "ended" | "unknown";

export function cameraProblem(error: unknown): CameraProblem {
  switch (error instanceof Error ? error.name : "") {
    case "NotAllowedError":
    case "SecurityError":
      return "denied";
    case "NotFoundError":
    case "OverconstrainedError":
      return "missing";
    case "NotReadableError":
    case "AbortError":
      return "busy";
    default:
      return "unknown";
  }
}

export const cameraHelp: Record<CameraProblem, { title: Message; body: Message }> = {
  denied: {
    title: "Camera access is blocked",
    body: "Select the camera or lock icon next to this page's address, allow the camera, then try again. On iPhone, check Settings, then Safari, then Camera.",
  },
  missing: {
    title: "No camera found",
    body: "Connect a camera and try again, or use photos you already have.",
  },
  busy: {
    title: "The camera is in use",
    body: "Another app or tab is using it. Close video calls and other camera apps, then try again.",
  },
  ended: {
    title: "The camera stopped",
    body: "It was disconnected or switched off. Your photos are safe. Turn it back on to continue.",
  },
  unsupported: {
    title: "The camera can't run here",
    body: "Camera access needs a secure https address and an up-to-date browser. In-app browsers often block it, so try opening this page in Safari or Chrome.",
  },
  unknown: {
    title: "The camera didn't start",
    body: "Try again. If that doesn't work, reload the page or upload photos.",
  },
};
