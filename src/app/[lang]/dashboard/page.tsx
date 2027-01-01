import { Suspense } from "react";
import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { logOut } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/session";
import { ProjectsSection } from "@/features/projects/projects-section";
import { StyleLine } from "@/features/marketing/style-line";
import { DraftCard } from "@/features/studio/draft-card";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Dashboard");

async function Dashboard() {
  const t = await getT();
  const user = await requireUser("/dashboard");
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display min-w-0 text-4xl wrap-anywhere sm:text-5xl">{t("Hi, {name}", { name: user.name })}</h1>
        <div className="flex gap-2">
          <Button asChild variant="glass">
            <Link href="/settings">{t("Settings")}</Link>
          </Button>
          <form action={logOut}>
            <Button type="submit" variant="ghost">
              {t("Log out")}
            </Button>
          </form>
        </div>
      </div>
      <section className="glass rounded-panel p-6 sm:p-10">
        <DraftCard />
      </section>
      <section className="mt-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="display text-3xl">{t("Recent projects")}</h2>
          <Button asChild variant="ghost">
            <Link href="/projects">{t("All projects")}</Link>
          </Button>
        </div>
        <Suspense fallback={<p role="status">{t("Loading your projects…")}</p>}>
          <ProjectsSection limit={4} />
        </Suspense>
      </section>
      <section className="mt-16">
        <h2 className="display mb-6 text-3xl">{t("Start with a style")}</h2>
        <div className="-mx-5">
          <StyleLine />
        </div>
      </section>
    </>
  );
}

export default async function DashboardPage() {
  const t = await getT();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-28 pb-16">
        <Suspense fallback={<p role="status">{t("Opening your dashboard…")}</p>}>
          <Dashboard />
        </Suspense>
      </main>
    </>
  );
}
