import { Suspense } from "react";
import Link from "next/link";
import { updatePassword } from "@/features/auth/actions";
import { AuthCard, authLink } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
import { requireUser } from "@/features/auth/session";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Choose a new password");

async function ResetForm() {
  // The emailed link signs the person in before sending them here.
  await requireUser("/reset-password");
  return <AuthForm action={updatePassword} fields={["new-password"]} submit="Save password" />;
}

export default async function ResetPasswordPage() {
  const t = await getT();
  return (
    <AuthCard title={t("Choose a new password")}>
      <Suspense fallback={<div className="h-36" />}>
        <ResetForm />
      </Suspense>
      <p className="mt-5 text-sm">
        <Link href="/dashboard" className={authLink}>
          {t("Go to your dashboard")}
        </Link>
      </p>
    </AuthCard>
  );
}
