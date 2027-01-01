import type { Metadata } from "next";
import Link from "next/link";
import { register } from "@/features/auth/actions";
import { AuthCard, authLink } from "@/features/auth/auth-card";
import { AuthForm } from "@/features/auth/auth-form";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <AuthCard title="Create an account">
      <AuthForm action={register} fields={["name", "email", "new-password"]} submit="Create account" />
      <p className="mt-5 text-sm">
        Already have an account?{" "}
        <Link href="/login" className={authLink}>
          Log in
        </Link>
      </p>
    </AuthCard>
  );
}
