import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { updatePassword } from "@/features/auth/actions";
import { AuthCard, authLink } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";
import { requireUser } from "@/features/auth/session";

export const metadata: Metadata = { title: "Choose a new password" };

async function ResetForm() {
  // The emailed link signs the person in before sending them here.
  await requireUser("/reset-password");
  return <AuthForm action={updatePassword} fields={["new-password"]} submit="Save password" />;
}

export default function ResetPasswordPage() {
  return (
    <AuthCard title="Choose a new password">
      <Suspense fallback={<div className="h-36" />}>
        <ResetForm />
      </Suspense>
      <p className="mt-5 text-sm">
        <Link href="/dashboard" className={authLink}>
          Go to your dashboard
        </Link>
      </p>
    </AuthCard>
  );
}
