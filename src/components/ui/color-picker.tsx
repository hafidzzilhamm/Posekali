"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useT } from "@/i18n/client";
import type { Message } from "@/i18n/translate";

/** A row of color swatches, ending with the system picker for any other color. */
export function ColorPicker({
  label,
  value,
  colors,
  onChange,
}: {
  label: string;
  value: string;
  colors: readonly { value: string; name: Message }[];
  onChange: (value: string) => void;
}) {
  const t = useT();
  const custom = !colors.some((c) => c.value === value);
  const dot = "relative grid size-9 place-items-center rounded-full border border-ink/25";
  return (
    <div role="group" aria-label={label} className="grid gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <div className="flex flex-wrap gap-2">
        {colors.map((c) => (
          <button
            key={c.value}
            type="button"
            aria-label={t(c.name)}
            aria-pressed={c.value === value}
            onClick={() => onChange(c.value)}
            className={cn(dot, c.value === value && "ring-2 ring-iris ring-offset-2 ring-offset-canvas")}
            style={{ background: c.value }}
          >
            {c.value === value && <Check className="size-4 text-white mix-blend-difference" />}
          </button>
        ))}
        <label
          className={cn(
            dot,
            "cursor-pointer overflow-hidden has-focus-visible:outline-3 has-focus-visible:outline-iris",
            custom && "ring-2 ring-iris ring-offset-2 ring-offset-canvas",
          )}
          style={{ background: custom ? value : "conic-gradient(#ff8fa8, #ffd36b, #9be8a8, #7fc8ff, #b49bff, #ff8fa8)" }}
        >
          <span className="sr-only">{t("Any color")}</span>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}

export const inkColors: { value: string; name: Message }[] = [
  { value: "#ffffff", name: "White" },
  { value: "#16181d", name: "Black" },
  { value: "#5a4fd0", name: "Violet" },
  { value: "#ff4f8b", name: "Pink" },
  { value: "#ff8420", name: "Orange" },
  { value: "#ffd84d", name: "Yellow" },
  { value: "#2f9e6e", name: "Green" },
  { value: "#2f7fe0", name: "Blue" },
];
