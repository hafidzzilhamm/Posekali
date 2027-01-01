"use client";

import { useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Segmented } from "@/components/ui/segmented";
import { useLocale, useT } from "@/i18n/client";
import { LOCALE_COOKIE, type Locale, type Message } from "@/i18n/translate";
import { useStudio } from "./store";

const themes: { value: string; label: Message }[] = [
  { value: "system", label: "Match device" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const languages = [
  { value: "id", label: "Bahasa Indonesia" },
  { value: "en", label: "English" },
] as const;

export function LanguageSetting() {
  const t = useT();
  const choose = (locale: Locale) => {
    document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
    // Pages that were already visited are still in the old language, so start fresh.
    window.location.reload();
  };
  return <Segmented label={t("Language")} value={useLocale()} options={languages} onChange={choose} />;
}

const noop = () => () => {};

export function ThemeSetting() {
  const t = useT();
  const { theme, setTheme } = useTheme();
  // The saved theme is only known in the browser, so wait for it to avoid a mismatch.
  const ready = useSyncExternalStore(noop, () => true, () => false);
  return <Segmented label={t("Theme")} value={(ready && theme) || "system"} options={themes.map((o) => ({ ...o, label: t(o.label) }))} onChange={setTheme} />;
}

export function DeletePhotosSetting() {
  const t = useT();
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
          <Button variant="danger">{t("Delete my photos")}</Button>
        </DialogTrigger>
        <DialogContent
          title={t("Delete photos on this device?")}
          description={t("Your strip in progress and its photos will be gone for good. Strips you downloaded aren't affected.")}
        >
          <div className="flex justify-end gap-2">
            <DialogClose asChild>
              <Button variant="ghost">{t("Keep photos")}</Button>
            </DialogClose>
            <DialogClose asChild>
              <Button variant="danger" onClick={remove}>
                {t("Delete photos")}
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
      <p role="status" className="text-sm text-ink-soft">
        {result === "deleted" && t("Photos deleted from this device.")}
        {result === "failed" &&
          t("The photos couldn't be deleted. Clear this site's data in your browser settings instead.")}
      </p>
    </div>
  );
}
