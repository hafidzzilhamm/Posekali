"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ColorPicker, inkColors } from "@/components/ui/color-picker";
import { Slider } from "@/components/ui/slider";
import { SPACING } from "@/features/photobooth/layouts";
import { adjustments, noAdjust } from "@/features/photobooth/looks";
import { DecorPicker, LayoutPicker, LookPicker, PaperPicker } from "@/features/photobooth/pickers";
import { styles } from "@/features/photobooth/styles";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import { FramePicker } from "./frame-picker";
import { Group } from "./group";
import { OwnFrames, SaveFrameButton } from "./own-frames";
import { PhotoList } from "./photo-list";
import { useStudio } from "./store";
import { SurpriseButton } from "./surprise-button";

export function StylePanel() {
  const t = useT();
  const styleId = useStudio((s) => s.design.styleId);
  const chooseFrame = useStudio((s) => s.chooseFrame);
  return (
    <>
      <Group title={t("Style")}>
        <SurpriseButton className="mb-2 w-full" />
        <div role="group" aria-label={t("Style")} className="grid grid-cols-2 gap-1.5">
          {styles.map((style) => (
            <button
              key={style.id}
              type="button"
              aria-pressed={style.id === styleId}
              onClick={() => chooseFrame(style.id)}
              className={cn(
                "min-h-12 rounded-control border px-3 py-2 text-left text-sm leading-tight font-semibold transition-colors hover:bg-iris-soft",
                style.id === styleId && "border-transparent bg-iris-soft text-iris ring-2 ring-iris",
              )}
            >
              {t(style.name)}
            </button>
          ))}
        </div>
      </Group>
      <Group title={t("Frame")}>
        <FramePicker />
        <SaveFrameButton className="mt-3 w-full" />
      </Group>
      <OwnFrames />
    </>
  );
}

export function LayoutPanel() {
  const t = useT();
  const design = useStudio((s) => s.design);
  const setDesign = useStudio((s) => s.setDesign);
  return (
    <>
      <Group title={t("Layout")}>
        <LayoutPicker value={design.layoutId} onChange={(layoutId) => setDesign({ layoutId })} />
      </Group>
      <Group title={t("Photo edges")}>
        <div className="grid gap-3">
          <Slider
            label={t("Spacing")}
            value={design.spacing}
            min={SPACING.min}
            max={SPACING.max}
            onChange={(spacing) => setDesign({ spacing })}
          />
          <Slider label={t("Round corners")} value={design.radius} min={0} max={80} onChange={(radius) => setDesign({ radius })} />
          <Slider
            label={t("Border")}
            value={design.border.width}
            min={0}
            max={30}
            format={(v) => (v ? String(v) : t("Off"))}
            onChange={(width) => setDesign({ border: { ...design.border, width } })}
          />
          {design.border.width > 0 && (
            <ColorPicker
              label={t("Border color")}
              value={design.border.color}
              colors={inkColors}
              onChange={(color) => setDesign({ border: { ...design.border, color } })}
            />
          )}
        </div>
      </Group>
    </>
  );
}

export function PhotosPanel() {
  const t = useT();
  const [problems, setProblems] = useState<string[]>([]);
  return (
    <Group title={t("Photo order")}>
      <p className="-mt-1 mb-3 text-sm text-ink-soft">{t("Drag photos or use the arrows. Spares don't appear on the strip.")}</p>
      {problems.map((problem) => (
        <p key={problem} role="alert" className="mb-2 text-sm text-danger">
          {problem}
        </p>
      ))}
      <PhotoList onProblem={setProblems} />
    </Group>
  );
}

const signed = (value: number) => (value > 0 ? `+${value}` : String(value));

export function FilterPanel() {
  const t = useT();
  const { look, adjust } = useStudio((s) => s.design);
  const setDesign = useStudio((s) => s.setDesign);
  const photo = useStudio((s) => s.photos[0]);
  const adjusted = adjustments.some(({ key }) => adjust[key] !== 0);
  return (
    <>
      <Group title={t("Filter")}>
        <LookPicker value={look} onChange={(value) => setDesign({ look: value })} photo={photo} />
      </Group>
      <Group title={t("Adjust")}>
        <div className="grid gap-3">
          {adjustments.map(({ key, name }) => (
            <Slider
              key={key}
              label={t(name)}
              value={adjust[key]}
              min={-100}
              max={100}
              format={signed}
              onChange={(value) => setDesign({ adjust: { ...adjust, [key]: value } })}
            />
          ))}
          <Button variant="ghost" disabled={!adjusted} onClick={() => setDesign({ adjust: noAdjust })} className="justify-self-start">
            {t("Clear adjustments")}
          </Button>
        </div>
      </Group>
    </>
  );
}

export function MixPanel() {
  const t = useT();
  const design = useStudio((s) => s.design);
  const mix = useStudio((s) => s.mix);
  return (
    <>
      <Group title={t("Paper")}>
        <PaperPicker value={design.paper} onChange={(paper) => mix({ paper })} />
      </Group>
      <Group title={t("Decoration")}>
        <DecorPicker value={design.decor} onChange={(decor) => mix({ decor })} />
      </Group>
      <SaveFrameButton className="w-full" />
    </>
  );
}
