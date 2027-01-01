import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { requireUser } from "@/features/auth/session";
import { NewStripButton } from "@/features/projects/project-list";
import { ProjectsSection } from "@/features/projects/projects-section";
import { MAX_PROJECTS } from "@/features/projects/schema";
import { getT, pageMeta } from "@/i18n/server";

export const generateMetadata = pageMeta("Projects");

async function Projects() {
  const t = await getT();
  await requireUser("/projects");
  return (
    <>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="display text-4xl sm:text-5xl">{t("Projects")}</h1>
          <p className="mt-2 text-ink-soft">{t("Open one to keep editing. You can keep up to {max}.", { max: MAX_PROJECTS })}</p>
        </div>
        <NewStripButton />
      </div>
      <ProjectsSection />
    </>
  );
}

export default async function ProjectsPage() {
  const t = await getT();
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-6xl px-5 pt-28 pb-16">
        <Suspense fallback={<p role="status">{t("Opening your projects…")}</p>}>
          <Projects />
        </Suspense>
      </main>
    </>
  );
}
