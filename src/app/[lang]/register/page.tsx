import Link from "next/link";
import { register } from "@/features/auth/actions";
import { AuthCard, authLink } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Create an account");

export default async function RegisterPage() {
  const t = await getT();
  return (
    <AuthCard title={t("Create an account")}>
      <AuthForm action={register} fields={["name", "email", "new-password"]} submit="Create account" />
      <p className="mt-5 text-sm">
        {t("Already have an account?")}{" "}
        <Link href="/login" className={authLink}>
          {t("Log in")}
        </Link>
      </p>
    </AuthCard>
  );
}
