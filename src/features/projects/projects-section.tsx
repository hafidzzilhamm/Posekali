import { ProjectList } from "./project-list";
import { listProjects } from "./queries";

/** The signed-in user's projects, or why there are none to show. */
export async function ProjectsSection({ limit }: { limit?: number }) {
  const projects = await listProjects(limit);
  if (!projects) return <p role="status">We couldn&apos;t load your projects. Reload the page to try again.</p>;
  if (!projects.length) {
    return (
      <p className="max-w-[52ch] text-ink-soft">
        No saved projects yet. When you finish a strip, choose Save in the editor to keep it here.
      </p>
    );
  }
  return <ProjectList projects={projects} />;
}
