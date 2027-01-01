"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { site } from "@/config/site";
import { getLayout } from "@/features/photobooth/layouts";
import { exportStrip, type ExportFormat } from "@/features/photobooth/render";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { loadDesignFonts } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";
import { type Message, Problem } from "@/i18n/translate";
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

export function DownloadDialog({ disabled }: { disabled: boolean }) {
  const t = useT();
  const { design, used, takenAt } = useStrip();
  const layout = getLayout(design.layoutId);
  const [format, setFormat] = useState<ExportFormat>("png");
  const [size, setSize] = useState<"1" | "2">("2");
  const [sheet, setSheet] = useState<"1" | "2">("1");
  const [state, setState] = useState<"idle" | "working" | "done" | { error: Message }>("idle");
  const scale = Number(size);
  // Cards already fill a 4 × 6 in sheet. Two strips fill one together.
  const narrow = layout.width === 600;
  const copies = narrow && sheet === "2" ? 2 : 1;

  const download = async () => {
    setState("working");
    try {
      const families = await loadDesignFonts(design);
      const input = { design, photos: used, families, takenAt: new Date(takenAt ?? Date.now()) };
      const blob = await exportStrip(input, format, scale, copies);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `${site.name.toLowerCase().replace(/\W+/g, "-")}-${design.styleId}-${layout.id}${copies === 2 ? "-print" : ""}.${format === "jpeg" ? "jpg" : "png"}`;
      link.click();
      // Safari reads the blob after the click returns.
      setTimeout(() => URL.revokeObjectURL(link.href), 60_000);
      setState("done");
    } catch (error) {
      setState({ error: error instanceof Problem ? error.text : "The download didn't finish. Try again." });
    }
  };

  return (
    <Dialog onOpenChange={() => setState("idle")}>
      <DialogTrigger asChild>
        {/* On small screens the button sits beside the strip, where only the icon fits. */}
        <Button disabled={disabled} className="max-lg:size-11 max-lg:px-0">
          <Download /> <span className="max-lg:sr-only">{t("Download")}</span>
        </Button>
      </DialogTrigger>
      <DialogContent title={t("Download your strip")} className="max-w-2xl">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_17rem]">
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
            <Button size="lg" onClick={download} disabled={state === "working"}>
              {t(state === "working" ? "Preparing…" : "Download")}
            </Button>
            <p role="status" className="min-h-5 text-sm">
              {state === "done" && t("Downloaded. Check your downloads folder.")}
              {typeof state === "object" && <span className="text-danger">{t(state.error)}</span>}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
