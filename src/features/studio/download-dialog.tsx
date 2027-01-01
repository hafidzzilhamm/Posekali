"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Download, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { site } from "@/config/site";
import { LoginLinks } from "@/features/auth/login-links";
import { getLayout } from "@/features/photobooth/layouts";
import { exportStrip, type ExportFormat } from "@/features/photobooth/render";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { loadDesignFonts } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";
import { type Message, Problem } from "@/i18n/translate";
import { FullScreenButton } from "./full-screen";
import { usePrefs } from "./prefs";
import { StripStage } from "./strip-stage";
import { useStrip } from "./use-strip";

const formats = [
  { value: "png", label: "PNG" },
  { value: "jpeg", label: "JPEG" },
] as const;

const sizes = [
  { value: "1", label: "Standard" },
  { value: "2", label: "High resolution" },
] as const;

const sheets = [
  { value: "1", label: "One strip" },
  { value: "2", label: "Print sheet" },
] as const;

const noop = () => () => {};

/** Phones and some computers can hand a picture to other apps. Firefox on computers can't. */
function useCanShare() {
  return useSyncExternalStore(
    noop,
    () => Boolean(navigator.canShare?.({ files: [new File([], "strip.png", { type: "image/png" })] })),
    () => false,
  );
}

/** When `locked`, it shows the finished strip and asks the person to log in instead of offering files. */
export function DownloadDialog({ locked, qr }: { locked: boolean; qr: React.ReactNode }) {
  const t = useT();
  const { design, used, missing, takenAt } = useStrip();
  const layout = getLayout(design.layoutId);
  const [format, setFormat] = useState<ExportFormat>("png");
  const [size, setSize] = useState<"1" | "2">("2");
  const [sheet, setSheet] = useState<"1" | "2">("1");
  const [state, setState] = useState<"idle" | "working" | "done" | "ready" | { error: Message }>("idle");
  const remember = usePrefs((p) => p.remember);
  const canShare = useCanShare();
  /** Kept while a phone needs a second tap before it opens its share sheet. */
  const prepared = useRef<File | null>(null);
  const scale = Number(size);
  // Cards already fill a 4 × 6 in sheet. Two strips fill one together.
  const narrow = layout.width === 600;
  const copies = narrow && sheet === "2" ? 2 : 1;

  const makeFile = async () => {
    const families = await loadDesignFonts(design);
    const input = { design, photos: used, families, takenAt: new Date(takenAt ?? Date.now()) };
    const blob = await exportStrip(input, format, scale, copies);
    const name = `${site.name.toLowerCase()}-${design.styleId}-${layout.id}${copies === 2 ? "-print" : ""}`;
    return new File([blob], `${name}.${format === "jpeg" ? "jpg" : "png"}`, { type: blob.type });
  };

  const run = async (work: () => Promise<typeof state>) => {
    setState("working");
    try {
      setState(await work());
      remember(design.frameId);
    } catch (error) {
      setState({ error: error instanceof Problem ? error.text : "The download didn't finish. Try again." });
    }
  };

  const download = () =>
    run(async () => {
      const file = await makeFile();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = file.name;
      link.click();
      // Safari reads the file after the click returns.
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      return "done";
    });

  const share = () =>
    run(async () => {
      prepared.current ??= await makeFile();
      try {
        await navigator.share({ files: [prepared.current] });
      } catch (error) {
        // Making a large picture can outlast the tap that browsers require. The next tap is instant.
        if (error instanceof DOMException && error.name === "NotAllowedError") return "ready";
        if (!(error instanceof DOMException && error.name === "AbortError")) throw error;
      }
      return "idle";
    });

  // Any change to the strip or its options makes the prepared picture out of date.
  useEffect(() => {
    prepared.current = null;
  }, [design, used, format, size, sheet]);

  return (
    <Dialog onOpenChange={() => setState("idle")}>
      <DialogTrigger asChild>
        {/* On small screens the button sits beside the strip, where only the icon fits. */}
        <Button disabled={missing > 0} className="max-lg:size-11 max-lg:px-0">
          <Download /> <span className="max-lg:sr-only">{t("Download")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent title={t("Download your strip")} className="max-w-2xl">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_17rem]">
          <div className="relative">
            <FullScreenButton className="absolute top-0 right-0 z-10" />
            {copies === 2 ? (
            <StripStage layoutId="grid" className="h-[26dvh] sm:h-[26rem]">
              <div className="grid grid-cols-2">
                <StripCanvas design={design} photos={used} takenAt={takenAt} label={t("Two of your strips on one sheet")} />
                <StripCanvas design={design} photos={used} takenAt={takenAt} />
              </div>
            </StripStage>
          ) : (
            <StripStage layoutId={design.layoutId} className="h-[26dvh] sm:h-[26rem]">
              <StripCanvas design={design} photos={used} takenAt={takenAt} label={t("Your finished strip")} />
            </StripStage>
            )}
          </div>
          {locked ? (
            <div className="grid content-center gap-4">
              <p className="text-lg font-bold">{t("Log in to download or share")}</p>
              <p className="text-ink-soft">{t("An account is free. This strip stays on this device while you log in.")}</p>
              <LoginLinks />
            </div>
          ) : (
            <>
              <div className="grid content-center gap-4 sm:gap-5">
                {narrow && (
                  <div className="grid gap-2">
                    <span className="text-sm font-semibold">{t("Layout")}</span>
                    <Segmented label={t("Layout")} value={sheet} options={sheets.map((o) => ({ ...o, label: t(o.label) }))} onChange={setSheet} />
                    {copies === 2 && (
                      <p className="text-sm text-ink-soft">{t("Two strips on a 4 × 6 in (4R) photo print. Cut it down the middle.")}</p>
                    )}
                  </div>
                )}
                <div className="grid gap-2">
                  <span className="text-sm font-semibold">{t("Format")}</span>
                  <Segmented label={t("Format")} value={format} options={formats} onChange={setFormat} />
                  <p className="text-sm text-ink-soft">
                    {t(format === "png" ? "Best quality, larger file." : "Smaller file, easier to send.")}
                  </p>
                </div>
                <div className="grid gap-2">
                  <span className="text-sm font-semibold">{t("Size")}</span>
                  <Segmented label={t("Size")} value={size} options={sizes.map((o) => ({ ...o, label: t(o.label) }))} onChange={setSize} />
                  <p className="text-sm text-ink-soft">
                    {t("{w} × {h} pixels, {dpi} dpi at {size}", {
                      w: layout.width * copies * scale,
                      h: layout.height * scale,
                      dpi: 300 * scale,
                      size: t(copies === 2 ? "4 × 6 in" : layout.size),
                    })}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button size="lg" onClick={download} disabled={state === "working"} className="flex-1 px-4">
                    {t(state === "working" ? "Preparing…" : "Download")}
                  </Button>
                  {canShare && (
                    <Button size="lg" variant="glass" onClick={share} disabled={state === "working"} className="flex-1 px-4">
                      <Share2 /> {t("Share")}
                    </Button>
                  )}
                </div>
                <p role="status" className="min-h-5 text-sm">
                  {state === "ready" && t("It's ready. Tap Share once more.")}
                  {state === "done" && t("Downloaded. Check your downloads folder.")}
                  {typeof state === "object" && <span className="text-danger">{t(state.error)}</span>}
                </p>
              </div>
              {qr && <div className="sm:col-span-2">{qr}</div>}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
