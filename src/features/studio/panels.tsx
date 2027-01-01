"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { Slider } from "@/components/ui/slider";
import { CAPTION_MAX } from "@/features/photobooth/design-query";
import { SPACING } from "@/features/photobooth/layouts";
import { DecorPicker, LayoutPicker, LetteringPicker, LookPicker, PaperPicker } from "@/features/photobooth/pickers";
import { styles, type DateMode } from "@/features/photobooth/styles";
import { cn } from "@/lib/utils";
import { FramePicker } from "./frame-picker";
import { PhotoList } from "./photo-list";
import { useStudio } from "./store";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6 last:mb-0">
      <h2 className="mb-2.5 font-bold">{title}</h2>
      {children}
    </div>
  );
}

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

export function FilterPanel() {
  const look = useStudio((s) => s.design.look);
  const setDesign = useStudio((s) => s.setDesign);
  const photo = useStudio((s) => s.photos[0]);
  return (
    <Group title="Filter">
      <LookPicker value={look} onChange={(value) => setDesign({ look: value })} photo={photo} />
    </Group>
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

const dateModes: { value: DateMode; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "footer", label: "Under photos" },
  { value: "stamp", label: "On photo" },
];

export function TextPanel() {
  const design = useStudio((s) => s.design);
  const setDesign = useStudio((s) => s.setDesign);
  return (
    <>
      <Group title="Text">
        <div className="grid gap-4">
          <Field
            label="Caption"
            value={design.caption}
            maxLength={CAPTION_MAX}
            placeholder="Names, a place, an inside joke"
            onChange={(e) => setDesign({ caption: e.target.value })}
          />
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">Date</span>
            <Segmented label="Date" value={design.date} options={dateModes} onChange={(date) => setDesign({ date })} />
          </div>
        </div>
      </Group>
      <Group title="Lettering">
        <LetteringPicker value={design.lettering} onChange={(lettering) => setDesign({ lettering })} />
      </Group>
    </>
  );
}
