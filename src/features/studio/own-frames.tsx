"use client";

import { useState } from "react";
import { Bookmark, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { OptionTile } from "@/components/ui/option-tile";
import {
  applyOwnFrame,
  FRAME_NAME_MAX,
  frameFrom,
  MAX_OWN_FRAMES,
  type OwnFrame,
} from "@/features/photobooth/own-frames";
import { StripCanvas } from "@/features/photobooth/strip-canvas";
import { useT } from "@/i18n/client";
import type { Message } from "@/i18n/translate";
import { uid } from "@/lib/utils";
import { usePrefs } from "./prefs";
import { useStudio } from "./store";
import { useStrip } from "./use-strip";

const sameName = (frames: readonly OwnFrame[], name: string) =>
  frames.find((f) => f.name.toLowerCase() === name.trim().toLowerCase());

export function SaveFrameButton({ className }: { className?: string }) {
  const t = useT();
  const frames = usePrefs((p) => p.ownFrames);
  const saveFrame = usePrefs((p) => p.saveFrame);
  const currentId = useStudio((s) => s.design.frameId);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<Message>();
  const existing = sameName(frames, name);

  const save = () => {
    if (!name.trim()) return setError("Give the frame a name.");
    if (!existing && frames.length >= MAX_OWN_FRAMES) return setError("You have too many frames. Delete one first.");
    const { design, setDesign, select } = useStudio.getState();
    const frame = frameFrom(design, name.trim(), uid());
    const saved = existing ? { ...frame, id: existing.id } : frame;
    try {
      saveFrame(saved);
    } catch (e) {
      console.warn("Could not save the frame", e);
      return setError("This browser isn't letting us save the frame.");
    }
    // Everything on the strip is part of the frame now, so choosing it again can't add a second copy.
    select(null);
    setDesign(applyOwnFrame({ ...design, items: [] }, saved));
    setOpen(false);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setName(frames.find((f) => f.id === currentId)?.name ?? "");
        setError(undefined);
      }}
    >
      <DialogTrigger asChild>
        <Button variant="glass" className={className}>
          <Bookmark /> {t("Save as my frame")}
        </Button>
      </DialogTrigger>
      <DialogContent
        title={t("Save as my frame")}
        description={t("Keeps the paper, decoration, lettering, filter, edges, stickers, and text on this device. Your photos aren't part of it.")}
      >
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <Field
            label={t("Frame name")}
            value={name}
            maxLength={FRAME_NAME_MAX}
            placeholder={t("Birthday, class of 2027, our anniversary")}
            error={error && t(error)}
            hint={existing && t("You already have a frame with this name. Saving replaces it.")}
            onChange={(e) => {
              setName(e.target.value);
              setError(undefined);
            }}
          />
          <Button type="submit" className="justify-self-end">
            {t(existing ? "Replace frame" : "Save frame")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** The person's saved frames, if they have any. */
export function OwnFrames({ className }: { className?: string }) {
  const t = useT();
  const { design, used, takenAt } = useStrip();
  const setDesign = useStudio((s) => s.setDesign);
  const frames = usePrefs((p) => p.ownFrames);
  const deleteFrame = usePrefs((p) => p.deleteFrame);
  const current = frames.find((f) => f.id === design.frameId);
  if (!frames.length) return null;
  return (
    <div className={className}>
      <div className="mb-1.5 flex min-h-11 items-center justify-between">
        <h2 className="text-lg font-bold">{t("My frames")}</h2>
        {current && (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="icon" aria-label={t("Delete {name}", { name: current.name })} className="text-danger">
                <Trash2 />
              </Button>
            </DialogTrigger>
            <DialogContent
              title={t("Delete “{name}”?", { name: current.name })}
              description={t("The frame will be gone for good. Strips that already use it keep their look.")}
            >
              <div className="flex justify-end gap-2">
                <DialogClose asChild>
                  <Button variant="ghost">{t("Keep frame")}</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button variant="danger" onClick={() => deleteFrame(current.id)}>
                    {t("Delete frame")}
                  </Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
      <div role="group" aria-label={t("My frames")} className="grid grid-cols-4 gap-1.5">
        {frames.map((frame) => (
          <OptionTile
            key={frame.id}
            name={frame.name}
            selected={frame.id === design.frameId}
            onSelect={() => setDesign(applyOwnFrame(design, frame))}
          >
            <StripCanvas
              design={applyOwnFrame({ ...design, items: [] }, frame)}
              photos={used.length ? used : undefined}
              takenAt={takenAt}
              className="mx-auto max-w-24"
            />
          </OptionTile>
        ))}
      </div>
    </div>
  );
}
