"use client";

import { useEffect, useRef } from "react";
import { ArrowDown, ArrowUp, CaretsToAxisDashedVertical, Copy, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ColorPicker, inkColors } from "@/components/ui/color-picker";
import { Field } from "@/components/ui/field";
import { OptionTile } from "@/components/ui/option-tile";
import { Segmented } from "@/components/ui/segmented";
import { Slider } from "@/components/ui/slider";
import { CAPTION_MAX } from "@/features/photobooth/design-query";
import { ITEM_SIZE, MAX_ITEMS, TEXT_MAX, type Item, type TextItem } from "@/features/photobooth/items";
import { getLayout } from "@/features/photobooth/layouts";
import { LetteringPicker } from "@/features/photobooth/pickers";
import { drawSticker, stickerGroups, stickers } from "@/features/photobooth/stickers";
import type { DateMode } from "@/features/photobooth/styles";
import { cn } from "@/lib/utils";
import { Group } from "./group";
import { itemName } from "./item-layer";
import { useStudio } from "./store";

function useSelected() {
  return useStudio((s) => s.design.items.find((i) => i.id === s.selectedId));
}

/** New objects are sized for the paper: cards are twice as wide as strips. */
function usePaperScale() {
  return useStudio((s) => getLayout(s.design.layoutId).width / 600);
}

export function StickersPanel() {
  const selected = useSelected();
  const addItem = useStudio((s) => s.addItem);
  const full = useStudio((s) => s.design.items.length >= MAX_ITEMS);
  const scale = usePaperScale();
  return (
    <>
      {selected?.kind === "sticker" && (
        <Group title={itemName(selected)}>
          <ItemControls item={selected} />
        </Group>
      )}
      {full && <p className="mb-3 text-sm">That&apos;s the limit of {MAX_ITEMS} objects. Delete one to add another.</p>}
      {stickerGroups.map((group) => (
        <Group key={group} title={group}>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-1.5">
            {stickers
              .filter((s) => s.group === group)
              .map((s) => (
                <OptionTile
                  key={s.id}
                  name={s.name}
                  onSelect={() => addItem({ kind: "sticker", sticker: s.id, size: 170 * scale, flip: false })}
                >
                  <StickerThumb id={s.id} />
                </OptionTile>
              ))}
          </div>
        </Group>
      ))}
      <Layers />
    </>
  );
}

function StickerThumb({ id }: { id: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 64, 64);
    ctx.clearRect(-64, -64, 128, 128);
    drawSticker(ctx, id, 100);
  }, [id]);
  return (
    <span className="grid w-full place-items-center rounded-lg bg-[#c9c3f0] dark:bg-[#4a4690]">
      <canvas ref={ref} width={128} height={128} aria-hidden className="size-14" />
    </span>
  );
}

const dateModes: { value: DateMode; label: string }[] = [
  { value: "off", label: "Off" },
  { value: "footer", label: "Under photos" },
  { value: "stamp", label: "On photo" },
];

export function TextPanel() {
  const design = useStudio((s) => s.design);
  const { setDesign, addItem } = useStudio.getState();
  const selected = useSelected();
  const scale = usePaperScale();
  return (
    <>
      {selected?.kind === "text" && (
        <Group title="Selected text">
          <TextControls item={selected} />
          <ItemControls item={selected} />
        </Group>
      )}
      <Group title="Text on the strip">
        <Button
          variant="glass"
          className="w-full"
          disabled={design.items.length >= MAX_ITEMS}
          onClick={() =>
            addItem({
              kind: "text",
              text: "Your text",
              lettering: design.lettering,
              color: "#ffffff",
              outline: true,
              size: 72 * scale,
            })
          }
        >
          <Plus /> Add text
        </Button>
      </Group>
      <Group title="Under the photos">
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
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">Lettering</span>
            <LetteringPicker value={design.lettering} onChange={(lettering) => setDesign({ lettering })} />
          </div>
        </div>
      </Group>
      <Layers />
    </>
  );
}

function TextControls({ item }: { item: TextItem }) {
  const updateItem = useStudio((s) => s.updateItem);
  const change = (patch: Partial<TextItem>) => updateItem(item.id, patch);
  return (
    <div className="mb-4 grid gap-4">
      <label className="grid gap-1.5 text-sm font-semibold">
        Words
        <textarea
          value={item.text}
          rows={2}
          maxLength={TEXT_MAX}
          onFocus={(e) => item.text === "Your text" && e.currentTarget.select()}
          onChange={(e) => change({ text: e.target.value })}
          className="w-full resize-none rounded-control border bg-field px-3.5 py-2.5 text-base font-normal"
        />
      </label>
      <LetteringPicker value={item.lettering} onChange={(lettering) => change({ lettering })} />
      <ColorPicker label="Color" value={item.color} colors={inkColors} onChange={(color) => change({ color })} />
      <Segmented
        label="Edge"
        value={item.outline ? "on" : "off"}
        options={[
          { value: "on", label: "With edge" },
          { value: "off", label: "No edge" },
        ]}
        onChange={(v) => change({ outline: v === "on" })}
      />
    </div>
  );
}

/** Size, rotation, layer order, copy and delete. The same for stickers and text. */
function ItemControls({ item }: { item: Item }) {
  const { updateItem, duplicateItem, removeItem, shiftItem } = useStudio.getState();
  const index = useStudio((s) => s.design.items.findIndex((i) => i.id === item.id));
  const count = useStudio((s) => s.design.items.length);
  const { min, max } = ITEM_SIZE[item.kind];
  return (
    <div className="grid gap-3">
      <Slider label="Size" value={Math.round(item.size)} min={min} max={max} onChange={(size) => updateItem(item.id, { size })} />
      <Slider
        label="Rotation"
        value={Math.round(item.rotation)}
        min={-180}
        max={180}
        format={(v) => `${v}°`}
        onChange={(rotation) => updateItem(item.id, { rotation })}
      />
      <div className="flex flex-wrap gap-1.5">
        <Button variant="glass" size="icon" aria-label="Bring forward" title="Bring forward" disabled={index === count - 1} onClick={() => shiftItem(item.id, 1)}>
          <ArrowUp />
        </Button>
        <Button variant="glass" size="icon" aria-label="Send backward" title="Send backward" disabled={index === 0} onClick={() => shiftItem(item.id, -1)}>
          <ArrowDown />
        </Button>
        {item.kind === "sticker" && (
          <Button variant="glass" size="icon" aria-label="Flip" title="Flip" onClick={() => updateItem(item.id, { flip: !item.flip })}>
            <CaretsToAxisDashedVertical />
          </Button>
        )}
        <Button variant="glass" size="icon" aria-label="Duplicate" title="Duplicate" disabled={count >= MAX_ITEMS} onClick={() => duplicateItem(item.id)}>
          <Copy />
        </Button>
        <Button variant="danger" size="icon" aria-label="Delete" title="Delete" className="ml-auto" onClick={() => removeItem(item.id)}>
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}

/** Every object, front to back, so that covered ones can still be selected. */
function Layers() {
  const items = useStudio((s) => s.design.items);
  const selectedId = useStudio((s) => s.selectedId);
  const select = useStudio((s) => s.select);
  if (!items.length) return null;
  return (
    <Group title="Layers, front to back">
      <ol className="grid gap-1">
        {[...items].reverse().map((item) => (
          <li key={item.id}>
            <button
              type="button"
              aria-pressed={item.id === selectedId}
              onClick={() => select(item.id)}
              className={cn(
                "h-11 w-full truncate rounded-control px-3 text-left text-sm font-medium hover:bg-iris-soft",
                item.id === selectedId && "bg-iris-soft font-semibold text-iris",
              )}
            >
              {itemName(item)}
            </button>
          </li>
        ))}
      </ol>
    </Group>
  );
}
