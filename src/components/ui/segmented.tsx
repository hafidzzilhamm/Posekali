"use client";

import { RadioGroup } from "radix-ui";
import { cn } from "@/lib/utils";

/** A short, single-choice row of options. */
export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
  className,
}: {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <RadioGroup.Root
      aria-label={label}
      value={value}
      onValueChange={(v) => onChange(v as T)}
      disabled={disabled}
      orientation="horizontal"
      className={cn("flex flex-wrap rounded-control bg-ink/8 p-1", className)}
    >
      {options.map((option) => (
        <RadioGroup.Item
          key={option.value}
          value={option.value}
          className="h-9 flex-1 rounded-[0.65rem] px-2 sm:px-3 text-sm font-semibold whitespace-nowrap text-ink-soft transition-colors hover:text-ink disabled:opacity-50 data-[state=checked]:bg-[var(--glass-solid)] data-[state=checked]:text-ink data-[state=checked]:shadow-sm dark:data-[state=checked]:bg-white/20"
        >
          {option.label}
        </RadioGroup.Item>
      ))}
    </RadioGroup.Root>
  );
}
