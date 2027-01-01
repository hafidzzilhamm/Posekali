"use client";

import { OptionTile } from "@/components/ui/option-tile";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { applyFrame, getStyle } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";
import { useStudio } from "./store";
import { useStrip } from "./use-strip";

/** Frames of the current style, previewed with the person's own photos once they have some. */
export function FramePicker() {
  const t = useT();
  const { design, used, takenAt } = useStrip();
  const chooseFrame = useStudio((s) => s.chooseFrame);
  return (
    <div role="group" aria-label={t("Frame")} className="grid grid-cols-4 gap-1.5">
      {getStyle(design.styleId).frames.map((frame) => (
        <OptionTile
          key={frame.id}
          name={t(frame.name)}
          selected={design.frameId === frame.id}
          onSelect={() => chooseFrame(design.styleId, frame.id)}
        >
          <StripCanvas
            design={applyFrame(design, design.styleId, frame.id)}
            photos={used.length ? used : undefined}
            takenAt={takenAt}
            className="mx-auto max-w-24"
          />
        </OptionTile>
      ))}
    </div>
  );
}
