import { cn } from "@/lib/utils";

/** A selectable swatch or thumbnail with its name underneath. */
export function OptionTile({
  name,
  detail,
  selected,
  onSelect,
  children,
  className,
}: {
  name: string;
  detail?: string;
  /** Leave out for tiles that add something rather than choose it. */
  selected?: boolean;
  onSelect: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "group grid min-w-0 content-start justify-items-center gap-1.5 rounded-control p-1.5 text-center text-[0.8rem] leading-tight font-medium transition-colors hover:bg-iris-soft",
        selected && "bg-iris-soft font-semibold text-iris ring-2 ring-iris",
        className,
      )}
    >
      {children}
      <span className="line-clamp-2 w-full">{name}</span>
      {detail && <span className="-mt-1 text-xs font-normal text-ink-soft">{detail}</span>}
    </button>
  );
}
