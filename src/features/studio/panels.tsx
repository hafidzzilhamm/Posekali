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
import { FramePicker } from "./frame-picker";
import { Group } from "./group";
import { PhotoList } from "./photo-list";
import { useStudio } from "./store";

export function StylePanel() {
  const styleId = useStudio((s) => s.design.styleId);
  const chooseFrame = useStudio((s) => s.chooseFrame);
  return (
    <>
      <Group title="Style">
        <div role="group" aria-label="Style" className="grid grid-cols-2 gap-1.5">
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
              {style.name}
            </button>
          ))}
        </div>
      </Group>
      <Group title="Frame">
        <FramePicker />
      </Group>
    </>
  );
}

export function LayoutPanel() {
  const design = useStudio((s) => s.design);
  const setDesign = useStudio((s) => s.setDesign);
  return (
    <>
      <Group title="Layout">
        <LayoutPicker value={design.layoutId} onChange={(layoutId) => setDesign({ layoutId })} />
      </Group>
      <Group title="Photo edges">
        <div className="grid gap-3">
          <Slider
            label="Spacing"
            value={design.spacing}
            min={SPACING.min}
            max={SPACING.max}
            onChange={(spacing) => setDesign({ spacing })}
          />
          <Slider label="Round corners" value={design.radius} min={0} max={80} onChange={(radius) => setDesign({ radius })} />
          <Slider
            label="Border"
            value={design.border.width}
            min={0}
            max={30}
            format={(v) => (v ? String(v) : "Off")}
            onChange={(width) => setDesign({ border: { ...design.border, width } })}
          />
          {design.border.width > 0 && (
            <ColorPicker
              label="Border color"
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
  const [problems, setProblems] = useState<string[]>([]);
  return (
    <Group title="Photo order">
      <p className="-mt-1 mb-3 text-sm text-ink-soft">Drag photos or use the arrows. Spares don&apos;t appear on the strip.</p>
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
  const { look, adjust } = useStudio((s) => s.design);
  const setDesign = useStudio((s) => s.setDesign);
  const photo = useStudio((s) => s.photos[0]);
  const adjusted = adjustments.some(({ key }) => adjust[key] !== 0);
  return (
    <>
      <Group title="Filter">
        <LookPicker value={look} onChange={(value) => setDesign({ look: value })} photo={photo} />
      </Group>
      <Group title="Adjust">
        <div className="grid gap-3">
          {adjustments.map(({ key, name }) => (
            <Slider
              key={key}
              label={name}
              value={adjust[key]}
              min={-100}
              max={100}
              format={signed}
              onChange={(value) => setDesign({ adjust: { ...adjust, [key]: value } })}
            />
          ))}
          <Button variant="ghost" disabled={!adjusted} onClick={() => setDesign({ adjust: noAdjust })} className="justify-self-start">
            Clear adjustments
          </Button>
        </div>
      </Group>
    </>
  );
}

export function MixPanel() {
  const design = useStudio((s) => s.design);
  const mix = useStudio((s) => s.mix);
  return (
    <>
      <Group title="Paper">
        <PaperPicker value={design.paper} onChange={(paper) => mix({ paper })} />
      </Group>
      <Group title="Decoration">
        <DecorPicker value={design.decor} onChange={(decor) => mix({ decor })} />
      </Group>
    </>
  );
}
