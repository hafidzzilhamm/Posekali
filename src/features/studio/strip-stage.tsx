import { cn } from "@/lib/utils";
import { getLayout, type LayoutId } from "@/features/photobooth/layouts";

/** Fits a strip inside a box of any size, by width or height, whichever runs out first. */
export function StripStage({
  layoutId,
  className,
  children,
}: {
  layoutId: LayoutId;
  className?: string;
  children: React.ReactNode;
}) {
  const { width, height } = getLayout(layoutId);
  return (
    <div className={cn("grid place-items-center [container-type:size]", className)}>
      <div className="relative" style={{ width: `min(100cqw, calc(100cqh * ${width / height}))` }}>
        {children}
      </div>
    </div>
  );
}
