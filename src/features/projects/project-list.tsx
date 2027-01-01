"use client";

import { useState } from "react";
import { Camera, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { hasUnsavedStrip, useStudio } from "@/features/studio/store";
import { deleteProject, renameProject } from "./actions";
import { fileUrl, NAME_MAX, type ProjectSummary } from "./schema";
import { openSavedProject } from "./transfer";

/** Keeps the strip on this device in step when its project is renamed or deleted here. */
async function relink(id: string, name: string | null) {
  const studio = useStudio.getState();
  await studio.load();
  const { project } = useStudio.getState();
  if (project?.id === id) studio.setProject(name === null ? null : { ...project, name });
}

const OFFLINE = "We couldn't connect. Check your internet, then try again.";

/** Runs an action that replaces the strip on this device, asking first when that would lose work. */
function useReplaceStrip() {
  const [pending, setPending] = useState<(() => void) | null>(null);
  const request = async (action: () => void) => {
    await useStudio.getState().load();
    if (hasUnsavedStrip(useStudio.getState())) setPending(() => action);
    else action();
  };
  const dialog = (
    <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
      <DialogContent
        title="Replace your strip in progress?"
        description="It has changes that aren't saved to a project. They'll be gone for good."
      >
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="ghost">Keep it</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="danger" onClick={() => pending?.()}>
              Replace it
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
  return { request, dialog };
}

export function NewStripButton() {
  const router = useRouter();
  const { request, dialog } = useReplaceStrip();
  const start = async () => {
    // A browser that can't store drafts has nothing to delete.
    await useStudio.getState().reset().catch(() => {});
    router.push("/studio");
  };
  return (
    <>
      <Button onClick={() => request(() => void start())}>
        <Camera /> New strip
      </Button>
      {dialog}
    </>
  );
}

export function ProjectList({ projects }: { projects: ProjectSummary[] }) {
  const router = useRouter();
  const { request, dialog } = useReplaceStrip();
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const open = async (id: string) => {
    setError("");
    setOpeningId(id);
    try {
      await openSavedProject(id);
      router.push("/studio/editor");
    } catch (e) {
      setError(e instanceof Error && !(e instanceof TypeError) ? e.message : OFFLINE);
    }
    setOpeningId(null);
  };

  return (
    <>
      <p role="status" className="mb-4 text-danger empty:hidden">
        {error}
      </p>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
        {projects.map((project) => (
          <li key={project.id} className="glass flex flex-col rounded-panel p-2.5 sm:p-3">
            <button
              type="button"
              disabled={openingId !== null}
              onClick={() => request(() => void open(project.id))}
              className="grid flex-1 content-start gap-2 rounded-2xl text-left disabled:opacity-60"
            >
              <span className="grid aspect-[3/4] grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center rounded-2xl bg-iris-soft p-3">
                {project.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element -- private file, so no shared image cache
                  <img
                    src={fileUrl(project.id, project.preview)}
                    alt=""
                    loading="lazy"
                    className="paper max-h-full max-w-full"
                  />
                ) : (
                  <span className="text-center text-sm text-ink-soft">Saving didn&apos;t finish</span>
                )}
              </span>
              <span className="px-1">
                <span className="block truncate font-bold">{project.name}</span>
                <span className="block text-sm text-ink-soft">
                  {openingId === project.id ? "Opening…" : <SavedOn date={project.updatedAt} />}
                </span>
              </span>
            </button>
            <div className="mt-1 flex justify-end">
              <RenameDialog project={project} />
              <DeleteDialog project={project} />
            </div>
          </li>
        ))}
      </ul>
      {dialog}
    </>
  );
}

const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" });

function SavedOn({ date }: { date: string }) {
  // The server's time zone can put this on another day than the visitor's.
  return (
    <time dateTime={date} suppressHydrationWarning>
      {dateFormat.format(new Date(date))}
    </time>
  );
}

function RenameDialog({ project }: { project: ProjectSummary }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(project.name);
  const [state, setState] = useState<{ working?: boolean; error?: string }>({});
  const rename = async () => {
    setState({ working: true });
    const result = await renameProject(project.id, name).catch(() => ({ ok: false, error: OFFLINE }) as const);
    if (!result.ok) return setState({ error: result.error });
    await relink(project.id, result.name);
    setState({});
    setOpen(false);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setName(project.name);
        setState({});
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Rename ${project.name}`} title="Rename">
          <Pencil />
        </Button>
      </DialogTrigger>
      <DialogContent title="Rename project">
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void rename();
          }}
        >
          <Field
            label="Project name"
            value={name}
            maxLength={NAME_MAX}
            error={state.error}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" disabled={state.working} className="justify-self-end">
            Save name
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ project }: { project: ProjectSummary }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<{ working?: boolean; error?: string }>({});
  const remove = async () => {
    setState({ working: true });
    const result = await deleteProject(project.id).catch(() => ({ ok: false, error: OFFLINE }) as const);
    if (!result.ok) return setState({ error: result.error });
    await relink(project.id, null);
    setOpen(false);
  };
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        setState({});
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={`Delete ${project.name}`} title="Delete" className="text-danger">
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent
        title={`Delete “${project.name}”?`}
        description="The project and its photos will be deleted from your account for good. Strips you downloaded aren't affected."
      >
        <div className="flex flex-wrap items-center justify-end gap-2">
          <p role="status" className="mr-auto text-sm text-danger">
            {state.error}
          </p>
          <DialogClose asChild>
            <Button variant="ghost">Keep project</Button>
          </DialogClose>
          <Button variant="danger" disabled={state.working} onClick={remove}>
            {state.working ? "Deleting…" : "Delete project"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
