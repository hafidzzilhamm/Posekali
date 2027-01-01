"use client";

import { useEffect, useRef, useState } from "react";
import { MoveDiagonal2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { measureItem, type Item } from "@/features/photobooth/items";
import { getLayout } from "@/features/photobooth/layouts";
import type { Families } from "@/features/photobooth/lettering";
import { stickers } from "@/features/photobooth/stickers";
import { loadDesignFonts } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";
import type { Translate } from "@/i18n/translate";
import { useStudio } from "./store";

export function itemName(item: Item, t: Translate) {
  return item.kind === "text"
    ? `“${item.text.replace(/\s+/g, " ").trim() || t("Empty text")}”`
    : t(stickers.find((s) => s.id === item.sticker)?.name ?? "Sticker");
}

/**
 * Handles for the objects on the strip. The canvas underneath draws the objects themselves;
 * this layer only catches pointers and keys, so what is exported never depends on the DOM.
 */
export function ItemLayer() {
  const design = useStudio((s) => s.design);
  const selectedId = useStudio((s) => s.selectedId);
  const [families, setFamilies] = useState<Families | null>(null);
  const layer = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let stale = false;
    void loadDesignFonts(design).then((f) => !stale && setFamilies(f));
    return () => {
      stale = true;
    };
  }, [design]);

  if (!families) return null;
  const strip = getLayout(design.layoutId);
  return (
    <div ref={layer} className="pointer-events-none absolute inset-0">
      {design.items.map((item) => {
        const { w, h } = measureItem(item, families);
        return (
          <Handle
            key={item.id}
            item={item}
            selected={item.id === selectedId}
            layer={layer}
            style={{
              left: `${item.x * 100}%`,
              top: `${item.y * 100}%`,
              width: `${(w / strip.width) * 100}%`,
              height: `${(h / strip.height) * 100}%`,
              transform: `translate(-50%, -50%) rotate(${item.rotation}deg)`,
            }}
          />
        );
      })}
    </div>
  );
}

type Gesture =
  | { kind: "move"; startX: number; startY: number; x: number; y: number }
  | { kind: "turn"; cx: number; cy: number; distance: number; angle: number; size: number; rotation: number };

const degrees = (dx: number, dy: number) => (Math.atan2(dy, dx) * 180) / Math.PI;

function Handle({
  item,
  selected,
  layer,
  style,
}: {
  item: Item;
  selected: boolean;
  layer: React.RefObject<HTMLDivElement | null>;
  style: React.CSSProperties;
}) {
  const t = useT();
  const { select, updateItem, removeItem } = useStudio.getState();
  const gesture = useRef<Gesture | null>(null);

  const onPointerMove = (e: React.PointerEvent) => {
    const g = gesture.current;
    const box = layer.current?.getBoundingClientRect();
    if (!g || !box) return;
    if (g.kind === "move") {
      updateItem(item.id, {
        x: g.x + (e.clientX - g.startX) / box.width,
        y: g.y + (e.clientY - g.startY) / box.height,
      });
      return;
    }
    const dx = e.clientX - g.cx;
    const dy = e.clientY - g.cy;
    const rotation = g.rotation + degrees(dx, dy) - g.angle;
    // Settle on upright and quarter turns when close.
    const quarter = Math.round(rotation / 90) * 90;
    updateItem(item.id, {
      size: (g.size * Math.hypot(dx, dy)) / g.distance,
      rotation: Math.abs(rotation - quarter) < 4 ? quarter : rotation,
    });
  };
  const end = () => (gesture.current = null);

  return (
    // On top while selected, or an overlapping object would cover its controls.
    <div className={cn("absolute", selected && "z-10")} style={style}>
      <button
        type="button"
        aria-pressed={selected}
        aria-label={t("{name}. Arrow keys move it, Delete removes it.", { name: itemName(item, t) })}
        className={cn(
          "pointer-events-auto absolute inset-0 cursor-move touch-none rounded-sm",
          // Small objects stay easy to grab with a finger.
          "before:absolute before:top-1/2 before:left-1/2 before:size-full before:min-h-9 before:min-w-9 before:-translate-1/2",
          selected ? "ring-2 ring-iris" : "hover:ring-2 hover:ring-iris/50",
        )}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          select(item.id);
          gesture.current = { kind: "move", startX: e.clientX, startY: e.clientY, x: item.x, y: item.y };
        }}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onClick={() => select(item.id)}
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.05 : 0.01;
          const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
          if (move) {
            e.preventDefault();
            updateItem(item.id, { x: item.x + move[0], y: item.y + move[1] });
          } else if (e.key === "Delete" || e.key === "Backspace") {
            e.preventDefault();
            removeItem(item.id);
          } else if (e.key === "Escape") {
            select(null);
          }
        }}
      />
      {selected && (
        <>
          <button
            type="button"
            aria-label={t("Delete {name}", { name: itemName(item, t) })}
            onClick={() => removeItem(item.id)}
            className="pointer-events-auto absolute -top-6 -left-6 grid size-7 place-items-center rounded-full bg-white text-[#b3264a] shadow-md before:absolute before:-top-3 before:right-0 before:bottom-0 before:-left-3"
          >
            <X className="size-4" />
          </button>
          {/* Both controls sit outside the corners and grow outward: small objects must stay draggable. */}
          {/* Pointer only: the panel has sliders for size and rotation. */}
          <span
            aria-hidden
            className="pointer-events-auto absolute -right-6 -bottom-6 grid size-7 cursor-nwse-resize touch-none place-items-center rounded-full bg-iris text-canvas shadow-md before:absolute before:top-0 before:-right-3 before:-bottom-3 before:left-0"
            onPointerDown={(e) => {
              const box = e.currentTarget.parentElement?.getBoundingClientRect();
              if (!box) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              const cx = box.left + box.width / 2;
              const cy = box.top + box.height / 2;
              const dx = e.clientX - cx;
              const dy = e.clientY - cy;
              gesture.current = {
                kind: "turn",
                cx,
                cy,
                distance: Math.max(8, Math.hypot(dx, dy)),
                angle: degrees(dx, dy),
                size: item.size,
                rotation: item.rotation,
              };
            }}
            onPointerMove={onPointerMove}
            onPointerUp={end}
            onPointerCancel={end}
          >
            <MoveDiagonal2 className="size-4" />
          </span>
        </>
      )}
    </div>
  );
}
