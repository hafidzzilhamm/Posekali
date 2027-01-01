import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { logIn } from "@/features/auth/actions";
import { AuthCard, authLink } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
import { safeNext } from "@/features/auth/safe-next";
import { getUser } from "@/features/auth/session";

export const metadata: Metadata = { title: "Log in" };

type Props = { searchParams: Promise<{ next?: string | string[]; problem?: string | string[] }> };

async function LoginForm({ searchParams }: Props) {
  const { next, problem } = await searchParams;
  const target = safeNext(next);
  if (await getUser()) redirect(target);
  return (
    <>
      {problem === "link" && (
        <p role="alert" className="mb-4 rounded-control bg-danger/10 px-3.5 py-2.5 text-sm text-danger">
          That link has expired or was already used. Log in, or request a new one.
        </p>
      )}
      <AuthForm action={logIn} fields={["email", "password"]} submit="Log in" next={target} />
    </>
  );
}

export default function LoginPage({ searchParams }: Props) {
  return (
    <AuthCard title="Log in">
      <Suspense fallback={<div className="h-56" />}>
        <LoginForm searchParams={searchParams} />
      </Suspense>
      <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
        <Link href="/forgot-password" className={authLink}>
          Forgot your password?
        </Link>
        <Link href="/register" className={authLink}>
          Create an account
        </Link>
      </div>
    </AuthCard>
  );
}
