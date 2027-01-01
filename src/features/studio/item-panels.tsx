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
import { useT } from "@/i18n/client";
import type { Message } from "@/i18n/translate";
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
  const t = useT();
  const selected = useSelected();
  const addItem = useStudio((s) => s.addItem);
  const full = useStudio((s) => s.design.items.length >= MAX_ITEMS);
  const scale = usePaperScale();
  return (
    <>
      {selected?.kind === "sticker" && (
        <Group title={itemName(selected, t)}>
          <ItemControls item={selected} />
        </Group>
      )}
      {full && <p className="mb-3 text-sm">{t("That's the limit of {max} objects. Delete one to add another.", { max: MAX_ITEMS })}</p>}
      {stickerGroups.map((group) => (
        <Group key={group} title={t(group)}>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(4.75rem,1fr))] gap-1.5">
            {stickers
              .filter((s) => s.group === group)
              .map((s) => (
                <OptionTile
                  key={s.id}
                  name={t(s.name)}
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

const dateModes: { value: DateMode; label: Message }[] = [
  { value: "off", label: "Off" },
  { value: "footer", label: "Under photos" },
  { value: "stamp", label: "On photo" },
];

export function TextPanel() {
  const t = useT();
  const design = useStudio((s) => s.design);
  const { setDesign, addItem } = useStudio.getState();
  const selected = useSelected();
  const scale = usePaperScale();
  return (
    <>
      {selected?.kind === "text" && (
        <Group title={t("Selected text")}>
          <TextControls item={selected} />
          <ItemControls item={selected} />
        </Group>
      )}
      <Group title={t("Text on the strip")}>
        <Button
          variant="glass"
          className="w-full"
          disabled={design.items.length >= MAX_ITEMS}
          onClick={() =>
            addItem({
              kind: "text",
              text: t("Your text"),
              lettering: design.lettering,
              color: "#ffffff",
              outline: true,
              size: 72 * scale,
            })
          }
        >
          <Plus /> {t("Add text")}
        </Button>
      </Group>
      <Group title={t("Under the photos")}>
        <div className="grid gap-4">
          <Field
            label={t("Caption")}
            value={design.caption}
            maxLength={CAPTION_MAX}
            placeholder={t("Names, a place, an inside joke")}
            onChange={(e) => setDesign({ caption: e.target.value })}
          />
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">{t("Date")}</span>
            <Segmented label={t("Date")} value={design.date} options={dateModes.map((o) => ({ ...o, label: t(o.label) }))} onChange={(date) => setDesign({ date })} />
          </div>
          <div className="grid gap-1.5">
            <span className="text-sm font-semibold">{t("Lettering")}</span>
            <LetteringPicker value={design.lettering} onChange={(lettering) => setDesign({ lettering })} />
          </div>
        </div>
      </Group>
      <Layers />
    </>
  );
}

function TextControls({ item }: { item: TextItem }) {
  const t = useT();
  const updateItem = useStudio((s) => s.updateItem);
  const change = (patch: Partial<TextItem>) => updateItem(item.id, patch);
  return (
    <div className="mb-4 grid gap-4">
      <label className="grid gap-1.5 text-sm font-semibold">
        {t("Words")}
        <textarea
          value={item.text}
          rows={2}
          maxLength={TEXT_MAX}
          onFocus={(e) => item.text === t("Your text") && e.currentTarget.select()}
          onChange={(e) => change({ text: e.target.value })}
          className="w-full resize-none rounded-control border bg-field px-3.5 py-2.5 text-base font-normal"
        />
      </label>
      <LetteringPicker value={item.lettering} onChange={(lettering) => change({ lettering })} />
      <ColorPicker label={t("Color")} value={item.color} colors={inkColors} onChange={(color) => change({ color })} />
      <Segmented
        label={t("Edge")}
        value={item.outline ? "on" : "off"}
        options={[
          { value: "on", label: t("With edge") },
          { value: "off", label: t("No edge") },
        ]}
        onChange={(v) => change({ outline: v === "on" })}
      />
    </div>
  );
}

/** Size, rotation, layer order, copy and delete. The same for stickers and text. */
function ItemControls({ item }: { item: Item }) {
  const t = useT();
  const { updateItem, duplicateItem, removeItem, shiftItem } = useStudio.getState();
  const index = useStudio((s) => s.design.items.findIndex((i) => i.id === item.id));
  const count = useStudio((s) => s.design.items.length);
  const { min, max } = ITEM_SIZE[item.kind];
  return (
    <div className="grid gap-3">
      <Slider label={t("Size")} value={Math.round(item.size)} min={min} max={max} onChange={(size) => updateItem(item.id, { size })} />
      <Slider
        label={t("Rotation")}
        value={Math.round(item.rotation)}
        min={-180}
        max={180}
        format={(v) => `${v}°`}
        onChange={(rotation) => updateItem(item.id, { rotation })}
      />
      <div className="flex flex-wrap gap-1.5">
        <Button variant="glass" size="icon" aria-label={t("Bring forward")} title={t("Bring forward")} disabled={index === count - 1} onClick={() => shiftItem(item.id, 1)}>
          <ArrowUp />
        </Button>
        <Button variant="glass" size="icon" aria-label={t("Send backward")} title={t("Send backward")} disabled={index === 0} onClick={() => shiftItem(item.id, -1)}>
          <ArrowDown />
        </Button>
        {item.kind === "sticker" && (
          <Button variant="glass" size="icon" aria-label={t("Flip")} title={t("Flip")} onClick={() => updateItem(item.id, { flip: !item.flip })}>
            <CaretsToAxisDashedVertical />
          </Button>
        )}
        <Button variant="glass" size="icon" aria-label={t("Duplicate")} title={t("Duplicate")} disabled={count >= MAX_ITEMS} onClick={() => duplicateItem(item.id)}>
          <Copy />
        </Button>
        <Button variant="danger" size="icon" aria-label={t("Delete")} title={t("Delete")} className="ml-auto" onClick={() => removeItem(item.id)}>
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}

/** Every object, front to back, so that covered ones can still be selected. */
function Layers() {
  const t = useT();
  const items = useStudio((s) => s.design.items);
  const selectedId = useStudio((s) => s.selectedId);
  const select = useStudio((s) => s.select);
  if (!items.length) return null;
  return (
    <Group title={t("Layers, front to back")}>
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
              {itemName(item, t)}
            </button>
          </li>
        ))}
      </ol>
    </Group>
  );
}
