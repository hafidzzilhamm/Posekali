"use client";

import { useState } from "react";
import { QrCode as QrIcon } from "lucide-react";
import Link from "next/link";
import { create } from "zustand";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { exportStrip, type RenderInput } from "@/features/photobooth/render";
import { loadDesignFonts, type Design } from "@/features/photobooth/styles";
import { MAX_FILE_BYTES } from "@/features/projects/limits";
import { usePrefs } from "@/features/studio/prefs";
import { useStrip } from "@/features/studio/use-strip";
import { useT } from "@/i18n/client";
import { Problem, type Message } from "@/i18n/translate";
import { SHARE_DAYS } from "./limits";
import { QrCode } from "./qr-code";

type Share = { id: string; url: string; design: Design; photos: unknown };

/** Outlives the dialog, so that a link can still be deleted after closing it. */
const useShare = create<{ share: Share | null }>(() => ({ share: null }));

const OFFLINE: Message = "We couldn't connect. Check your internet, then try again.";

async function send(input: RenderInput) {
  let blob = await exportStrip(input, "jpeg", 2);
  if (blob.size > MAX_FILE_BYTES) blob = await exportStrip(input, "jpeg", 1);
  const response = await fetch("/api/shares", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: blob });
  if (response.status === 401) throw new Problem("You're logged out. Log in, then try again.");
  if (response.status === 409) throw new Problem("You have too many links. Delete them in Settings to make another.");
  if (!response.ok) throw new Problem(OFFLINE);
  const { id } = (await response.json()) as { id: string };
  return { id, url: `${window.location.origin}/s/${id}` };
}

/** Uploads only the finished strip, and only when asked, then shows its link as a QR code. */
export function QrShare({ signedIn }: { signedIn: boolean }) {
  const t = useT();
  const { design, photos, used, takenAt } = useStrip();
  const remember = usePrefs((p) => p.remember);
  const share = useShare((s) => s.share);
  const [state, setState] = useState<"idle" | "working" | "copied" | { error: Message }>("idle");
  const current = share?.design === design && share.photos === photos ? share : null;

  const attempt = async (work: () => Promise<void>) => {
    setState("working");
    try {
      await work();
      setState("idle");
    } catch (error) {
      setState({ error: error instanceof Problem ? error.text : OFFLINE });
    }
  };
  const make = () =>
    attempt(async () => {
      const families = await loadDesignFonts(design);
      const made = await send({ design, photos: used, families, takenAt: new Date(takenAt ?? Date.now()) });
      useShare.setState({ share: { ...made, design, photos } });
      remember(design.frameId);
    });
  const remove = (id: string) =>
    attempt(async () => {
      const response = await fetch(`/api/shares?id=${id}`, { method: "DELETE" });
      if (!response.ok) throw new Problem(OFFLINE);
      useShare.setState({ share: null });
    });

  return (
    <div className="grid justify-items-start gap-2 border-t pt-4">
      <span className="text-sm font-semibold">{t("QR code")}</span>
      {!signedIn ? (
        <p className="text-sm text-ink-soft">
          <DialogClose asChild>
            <Link href="/login?next=/studio/editor" className="font-semibold text-iris underline">
              {t("Log in")}
            </Link>
          </DialogClose>{" "}
          {t("to send this strip to another phone with a QR code.")}
        </p>
      ) : current ? (
        <div className="grid w-full items-center gap-4 sm:grid-cols-[20rem_1fr]">
          <QrCode value={current.url} label={t("QR code that opens your strip")} />
          <div className="grid gap-3">
            <p className="text-sm text-ink-soft">
              {t("Scan it to open the strip on another phone. Anyone with the link can see it for {days} days.", { days: SHARE_DAYS })}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="glass" onClick={() => void navigator.clipboard.writeText(current.url).then(() => setState("copied"))}>
                {t(state === "copied" ? "Copied" : "Copy link")}
              </Button>
              <Button variant="danger" disabled={state === "working"} onClick={() => remove(current.id)}>
                {t("Delete link")}
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <p className="text-sm text-ink-soft">
            {t("Uploads this strip, not your original photos. Anyone with the link can see it for {days} days.", { days: SHARE_DAYS })}
          </p>
          <Button variant="glass" disabled={state === "working"} onClick={make}>
            <QrIcon /> {t(state === "working" ? "Uploading…" : "Make a QR code")}
          </Button>
        </>
      )}
      <p role="status" className="text-sm text-danger empty:hidden">
        {typeof state === "object" && t(state.error)}
      </p>
    </div>
  );
}

/** For settings: stops every link at once, including ones made on other devices. */
export function DeleteLinksButton() {
  const t = useT();
  const [state, setState] = useState<"idle" | "working" | "done" | "failed">("idle");
  const remove = async () => {
    setState("working");
    const ok = await fetch("/api/shares", { method: "DELETE" }).then((r) => r.ok, () => false);
    if (ok) useShare.setState({ share: null });
    setState(ok ? "done" : "failed");
  };
  return (
    <div className="grid justify-items-start gap-2">
      <Button variant="danger" disabled={state === "working"} onClick={remove}>
        {t("Delete all links")}
      </Button>
      <p role="status" className="text-sm text-ink-soft">
        {state === "done" && t("All links deleted.")}
        {state === "failed" && t(OFFLINE)}
      </p>
    </div>
  );
}
