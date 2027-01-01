"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DialogClose } from "@/components/ui/dialog";
import { useT } from "@/i18n/client";

const back = `?next=${encodeURIComponent("/studio/editor")}`;

/** For dialogs in the editor. Both ways lead back to the strip, which stays in the browser meanwhile. */
export function LoginLinks() {
  const t = useT();
  return (
    <div className="flex flex-wrap justify-end gap-2">
      <DialogClose asChild>
        <Button asChild variant="glass" className="flex-1">
          <Link href={`/register${back}`}>{t("Create account")}</Link>
        </Button>
      </DialogClose>
      <DialogClose asChild>
        <Button asChild className="flex-1">
          <Link href={`/login${back}`}>{t("Log in")}</Link>
        </Button>
      </DialogClose>
    </div>
  );
}
