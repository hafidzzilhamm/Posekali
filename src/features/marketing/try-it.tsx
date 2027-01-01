"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Segmented } from "@/components/ui/segmented";
import { CAPTION_MAX, studioHref } from "@/features/photobooth/design-query";
import { DecorPicker, LookPicker, PaperPicker } from "@/features/photobooth/pickers";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { designFor, type Design } from "@/features/photobooth/styles";
import { useT } from "@/i18n/client";

const tabs = [
  { value: "filter", label: "Filter" },
  { value: "paper", label: "Paper" },
  { value: "decor", label: "Decoration" },
] as const;

/** The studio's real controls on example photos. The design carries over to the studio. */
export function TryIt() {
  const t = useT();
  const [design, setDesign] = useState<Design>(() => ({
    ...designFor("custom"),
    layoutId: "six",
    paper: "sky",
    decor: "blossom",
    look: "none",
    caption: t("desk mates"),
    frameId: "",
  }));
  const [tab, setTab] = useState<(typeof tabs)[number]["value"]>("paper");
  const change = (patch: Partial<Design>) => setDesign((d) => ({ ...d, ...patch }));

  return (
    <div className="glass grid grid-cols-1 gap-6 rounded-[2.25rem] p-5 sm:p-8 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:gap-12 lg:p-10">
      <div className="mx-auto w-full max-w-60 self-center md:max-w-none">
        <StripCanvas design={design} label={t("Example strip that changes as you edit it")} />
      </div>
      <div className="grid grid-cols-1 content-start gap-5">
        <Segmented label={t("What to change")} value={tab} options={tabs.map((o) => ({ ...o, label: t(o.label) }))} onChange={setTab} className="w-full sm:max-w-sm" />
        <div className="md:min-h-64">
          {tab === "filter" && <LookPicker value={design.look} onChange={(look) => change({ look })} />}
          {tab === "paper" && <PaperPicker value={design.paper} onChange={(paper) => change({ paper })} />}
          {tab === "decor" && <DecorPicker value={design.decor} onChange={(decor) => change({ decor })} />}
        </div>
        <div className="grid items-end gap-4 sm:grid-cols-[1fr_auto]">
          <Field
            label={t("Caption")}
            value={design.caption}
            maxLength={CAPTION_MAX}
            onChange={(e) => change({ caption: e.target.value })}
          />
          <Button asChild>
            <Link href={studioHref(design)}>{t("Add my photos")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
