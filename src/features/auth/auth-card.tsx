import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { SiteHeader } from "@/components/site-header";
import { supabaseConfig } from "@/lib/supabase/config";
import { getT } from "@/i18n/server";

export function AuthCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="grid min-h-dvh place-items-center px-4 pt-24 pb-10">
        <div className="glass w-full max-w-md rounded-panel p-6 sm:p-8">
          <h1 className="display mb-5 text-3xl">{title}</h1>
          <Suspense>
            <GuestNotice />
          </Suspense>
          {children}
        </div>
      </main>
    </>
  );
}

async function GuestNotice() {
  const t = await getT();
  // Read the configuration per request, not at build time.
  await connection();
  if (supabaseConfig) return null;
  return (
    <p className="mb-5 rounded-control bg-iris-soft px-3.5 py-2.5 text-sm">
      {t("Accounts aren't switched on here yet.")}{" "}
      <Link href="/studio" className="font-semibold underline underline-offset-2">
        {t("Use the photobooth as a guest")}
      </Link>
      .
    </p>
  );
}

export const authLink = "font-semibold text-iris underline-offset-4 hover:underline";
