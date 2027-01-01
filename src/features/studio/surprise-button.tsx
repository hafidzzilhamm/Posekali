"use client";

import { Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { surprise } from "@/features/photobooth/surprise";
import { useT } from "@/i18n/client";
import { useStudio } from "./store";

export function SurpriseButton({ className }: { className?: string }) {
  const t = useT();
  return (
    <Button
      variant="glass"
      className={className}
      onClick={() => {
        const { design, mix } = useStudio.getState();
        mix(surprise(design));
      }}
    >
      <Shuffle /> {t("Surprise me")}
    </Button>
  );
}
