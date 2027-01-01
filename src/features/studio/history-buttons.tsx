"use client";

import { useEffect } from "react";
import { Redo2, RotateCcw, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/client";
import { useStudio } from "./store";

/** Ctrl/Cmd+Z and Shift+Ctrl/Cmd+Z or Ctrl+Y. Text fields keep their own undo. */
export function useHistoryKeys() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, [role=dialog]")) return;
      const key = e.key.toLowerCase();
      const { undo, redo } = useStudio.getState();
      if (key === "z") (e.shiftKey ? redo : undo)();
      else if (key === "y") redo();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}

export function HistoryButtons({ className }: { className?: string }) {
  const t = useT();
  const canUndo = useStudio((s) => Boolean(s.history?.past.length));
  const canRedo = useStudio((s) => Boolean(s.history?.future.length));
  const { undo, redo, resetEdits } = useStudio.getState();
  return (
    <div role="group" aria-label={t("History")} className={className}>
      <Button variant="glass" size="icon" aria-label={t("Undo")} title={t("Undo")} disabled={!canUndo} onClick={undo}>
        <Undo2 />
      </Button>
      <Button variant="glass" size="icon" aria-label={t("Redo")} title={t("Redo")} disabled={!canRedo} onClick={redo}>
        <Redo2 />
      </Button>
      <Button variant="glass" size="icon" aria-label={t("Reset changes")} title={t("Reset changes")} onClick={resetEdits}>
        <RotateCcw />
      </Button>
    </div>
  );
}
