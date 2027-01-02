import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logIn } from "@/features/auth/actions";
import { AuthCard, authLink } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
import { AccountDeleted } from "@/features/auth/delete-account";
import { safeNext } from "@/features/auth/safe-next";
import { getUser } from "@/features/auth/session";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Log in");

type Props = { searchParams: Promise<{ next?: string | string[]; problem?: string | string[] }> };

async function LoginForm({ searchParams }: Props) {
  const t = await getT();
  const { next, problem } = await searchParams;
  const target = safeNext(next);
  if (await getUser()) redirect(target);
  return (
    <>
      {problem === "deleted" && <AccountDeleted />}
      {problem === "link" && (
        <p role="alert" className="mb-4 rounded-control bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          {t("That link has expired or was already used. Log in, or request a new one.")}
        </p>
      )}
      <AuthForm action={logIn} fields={["email", "password"]} submit="Log in" next={target} />
      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
        <Link href="/forgot-password" className={authLink}>
          {t("Forgot your password?")}
        </Link>
        <Link href={`/register?next=${encodeURIComponent(target)}`} className={authLink}>
          {t("Create an account")}
        </Link>
      </div>
    </>
  );
}

export default async function LoginPage({ searchParams }: Props) {
  const t = await getT();
  return (
    <AuthCard title={t("Log in")}>
      <Suspense fallback={<div className="h-64" />}>
        <LoginForm searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
