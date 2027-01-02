"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { useStudio } from "@/features/studio/store";
import { useT } from "@/i18n/client";
import { deleteAccount } from "./actions";
import { AuthForm } from "./auth-form";

export function DeleteAccountButton() {
  const t = useT();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="danger">{t("Delete account")}</Button>
      </DialogTrigger>
      <DialogContent
        title={t("Delete your account?")}
        description={t("Your account, saved strips, and QR codes will be gone for good. The strip on this device and the ones you downloaded stay.")}
      >
        <AuthForm action={deleteAccount} fields={["password"]} submit="Delete account" danger />
      </DialogContent>
    </Dialog>
  );
}

/** Where deleting an account ends. The strip on this device no longer has a saved copy to point to. */
export function AccountDeleted() {
  const t = useT();
  useEffect(() => {
    const studio = useStudio.getState();
    void studio.load().then(() => studio.setProject(null));
  }, []);
  return (
    <p role="status" className="mb-4 rounded-control bg-iris-soft px-3.5 py-2.5 text-sm">
      {t("Your account has been deleted.")}
    </p>
  );
}
