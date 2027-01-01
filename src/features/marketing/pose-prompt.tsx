"use client";

import { useState } from "react";
import { Shuffle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { poses } from "@/features/camera/poses";
import { useT } from "@/i18n/client";

/** The camera's pose ideas, one at a time. */
export function PosePrompt() {
  const t = useT();
  const [index, setIndex] = useState(poses.indexOf("Serious, like an ID photo"));
  return (
    <div>
      <h2 className="text-xl font-bold">{t("Not sure how to pose?")}</h2>
      <p aria-live="polite" className="display mt-3 min-h-[2.1em] text-[clamp(2.1rem,5.4vw,4rem)] text-iris md:min-h-0">
        {t(poses[index])}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href="/studio">{t("Start Your Photobooth")}</Link>
        </Button>
        <Button size="lg" variant="glass" onClick={() => setIndex((i) => (i + 1) % poses.length)}>
          <Shuffle /> {t("Another pose")}
        </Button>
      </div>
    </div>
  );
}
