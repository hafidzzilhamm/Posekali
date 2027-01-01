"use client";

import { Maximize2, X } from "lucide-react";
import { motion } from "motion/react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { Button } from "@/components/ui/button";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { useT } from "@/i18n/client";
import { StripStage } from "./strip-stage";
import { useStrip } from "./use-strip";

const BACKDROP =
  "radial-gradient(70vmax 60vmax at 50% 0%, #5b51b8, transparent 70%), radial-gradient(60vmax 50vmax at 50% 110%, #a14d86, transparent 70%), #171a38";

/** Shows the finished strip on its own, sliding in as if it was just printed. */
export function FullScreenButton({ className }: { className?: string }) {
  const t = useT();
  const { design, used, takenAt } = useStrip();
  return (
    <DialogPrimitive.Root>
      <DialogPrimitive.Trigger asChild>
        <Button variant="glass" size="icon" aria-label={t("Show full screen")} title={t("Show full screen")} className={className}>
          <Maximize2 />
        </Button>
      </DialogPrimitive.Trigger>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="fixed inset-0 z-[60] animate-overlay-in overflow-hidden"
          style={{ background: BACKDROP }}
        >
          <DialogPrimitive.Title className="sr-only">{t("Your finished strip")}</DialogPrimitive.Title>
          <motion.div
            initial={{ y: "-105%" }}
            animate={{ y: "0%" }}
            transition={{ duration: 1.3, ease: [0.3, 0.05, 0.25, 1], delay: 0.15 }}
            className="h-full px-6 py-[max(4.5rem,env(safe-area-inset-top))]"
          >
            <StripStage layoutId={design.layoutId} className="h-full">
              <StripCanvas design={design} photos={used} takenAt={takenAt} label={t("Your finished strip")} />
            </StripStage>
          </motion.div>
          <DialogPrimitive.Close asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("Close")}
              className="absolute top-[max(0.75rem,env(safe-area-inset-top))] right-3 bg-white/15 text-white hover:bg-white/25"
            >
              <X />
            </Button>
          </DialogPrimitive.Close>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
