import { Suspense } from "react";
import Link from "next/link";
import { register } from "@/features/auth/actions";
import { AuthCard, authLink } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
import { safeNext } from "@/features/auth/safe-next";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Create an account");

type Props = { searchParams: Promise<{ next?: string | string[] }> };

async function RegisterForm({ searchParams }: Props) {
  const t = await getT();
  const target = safeNext((await searchParams).next);
  return (
    <>
      <AuthForm action={register} fields={["name", "email", "new-password"]} submit="Create account" next={target} />
      <p className="mt-5 text-sm">
        {t("Already have an account?")}{" "}
        <Link href={`/login?next=${encodeURIComponent(target)}`} className={authLink}>
          {t("Log in")}
        </Link>
      </p>
    </>
  );
}

export default async function RegisterPage({ searchParams }: Props) {
  const t = await getT();
  return (
    <AuthCard title={t("Create an account")}>
      <Suspense fallback={<div className="h-96" />}>
        <RegisterForm searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
