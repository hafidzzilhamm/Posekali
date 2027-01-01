import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-control border bg-field px-3.5 text-base transition-colors placeholder:text-ink-soft/80 focus-visible:border-iris focus-visible:outline-2 focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-danger",
        className,
      )}
      {...props}
    />
  );
}

/** Label, control, and its hint or error, wired together for screen readers. */
export function Field({
  label,
  error,
  hint,
  ...props
}: React.ComponentProps<"input"> & { label: string; error?: string; hint?: string }) {
  const id = React.useId();
  const note = error ?? hint;
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <Input id={id} aria-invalid={error ? true : undefined} aria-describedby={note ? `${id}-note` : undefined} {...props} />
      {note && (
        <p id={`${id}-note`} className={cn("text-sm", error ? "text-danger" : "text-ink-soft")}>
          {note}
        </p>
      )}
    </div>
  );
}
