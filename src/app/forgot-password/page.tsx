import type { Metadata } from "next";
import Link from "next/link";
import { requestReset } from "@/features/auth/actions";
import { AuthCard, authLink } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard title="Reset your password">
      <p className="-mt-2 mb-5 text-ink-soft">Enter your email and we&apos;ll send you a link to choose a new one.</p>
      <AuthForm action={requestReset} fields={["email"]} submit="Send reset link" />
      <p className="mt-5 text-sm">
        <Link href="/login" className={authLink}>
          Back to log in
        </Link>
      </p>
    </AuthCard>
  );
}
