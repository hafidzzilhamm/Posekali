"use client";

import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { useStudio } from "./store";

const themes = [
  { value: "system", label: "Match device" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const noop = () => () => {};

export function ThemeSetting() {
  const { theme, setTheme } = useTheme();
  // The saved theme is only known in the browser, so wait for it to avoid a mismatch.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return <Segmented label="Theme" value={(ready && theme) || "system"} options={themes} onChange={setTheme} />;
}

export function DeletePhotosSetting() {
  const reset = useStudio((s) => s.reset);
  const [result, setResult] = useState<"deleted" | "failed" | null>(null);
  const remove = async () => {
    try {
      await reset();
      setResult("deleted");
    } catch {
      setResult("failed");
    }
  };
  return (
    <div className="grid justify-items-start gap-2">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="danger">Delete my photos</Button>
        </DialogTrigger>
        <DialogContent
          title="Delete photos on this device?"
          description="Your strip in progress and its photos will be gone for good. Strips you downloaded aren't affected."
        >
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="ghost">Keep photos</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="danger" onClick={remove}>
                Delete photos
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
      <p role="status" className="text-sm text-ink-soft">
        {result === "deleted" && "Photos deleted from this device."}
        {result === "failed" && "The photos couldn't be deleted. Clear this site's data in your browser settings instead."}
      </p>
    </div>
  );
}
