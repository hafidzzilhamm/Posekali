import Link from "next/link";
import { requestReset } from "@/features/auth/actions";
import { AuthCard, authLink } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Reset your password");

export default async function ForgotPasswordPage() {
  const t = await getT();
  return (
    <AuthCard title={t("Reset your password")}>
      <p className="-mt-2 mb-5 text-ink-soft">{t("Enter your email and we'll send you a link to choose a new one.")}</p>
      <AuthForm action={requestReset} fields={["email"]} submit="Send reset link" />
      <p className="mt-5 text-sm">
        <Link href="/login" className={authLink}>
          {t("Back to log in")}
        </Link>
      </p>
    </AuthCard>
  );
}
