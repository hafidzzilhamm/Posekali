"use client";

import { useState } from "react";
import { Camera, Pencil, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { hasUnsavedStrip, useStudio } from "@/features/studio/store";
import { useLocale, useT } from "@/i18n/client";
import { type Message, Problem } from "@/i18n/translate";
import { deleteProject, renameProject } from "./actions";
import { fileUrl, NAME_MAX } from "./limits";
import type { ProjectSummary } from "./schema";
import { openSavedProject } from "./transfer";

/** Keeps the strip on this device in step when its project is renamed or deleted here. */
async function relink(id: string, name: string | null) {
  const studio = useStudio.getState();
  await studio.load();
  const { project } = useStudio.getState();
  if (project?.id === id) studio.setProject(name === null ? null : { ...project, name });
}

const OFFLINE: Message = "We couldn't connect. Check your internet, then try again.";

/** Runs an action that replaces the strip on this device, asking first when that would lose work. */
function useReplaceStrip() {
  const t = useT();
  const [pending, setPending] = useState<(() => void) | null>(null);
  const request = async (action: () => void) => {
    await useStudio.getState().load();
    if (hasUnsavedStrip(useStudio.getState())) setPending(() => action);
    else action();
  };
  const dialog = (
    <Dialog open={pending !== null} onOpenChange={(open) => !open && setPending(null)}>
      <DialogContent
        title={t("Replace your strip in progress?")}
        description={t("It has changes that aren't saved to a project. They'll be gone for good.")}
      >
        <div className="flex justify-end gap-2">
          <DialogClose asChild>
            <Button variant="ghost">{t("Keep it")}</Button>
          </DialogClose>
          <DialogClose asChild>
            <Button variant="danger" onClick={() => pending?.()}>
              {t("Replace it")}
            </Button>
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
  return { request, dialog };
}

export function NewStripButton() {
  const t = useT();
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
        <Camera /> {t("New strip")}
      </Button>
      {dialog}
    </>
  );
}

export function ProjectList({ projects }: { projects: ProjectSummary[] }) {
  const t = useT();
  const router = useRouter();
  const { request, dialog } = useReplaceStrip();
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState<Message>();

  const open = async (id: string) => {
    setError(undefined);
    setOpeningId(id);
    try {
      await openSavedProject(id);
      router.push("/studio/editor");
    } catch (e) {
      setError(e instanceof Problem ? e.text : OFFLINE);
    }
    setOpeningId(null);
  };

  return (
    <>
      <p role="status" className="mb-4 text-danger empty:hidden">
        {error && t(error)}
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
                  <span className="text-center text-sm text-ink-soft">{t("Saving didn't finish")}</span>
                )}
              </span>
              <span className="px-1">
                <span className="block truncate font-bold">{project.name}</span>
                <span className="block text-sm text-ink-soft">
                  {openingId === project.id ? t("Opening…") : <SavedOn date={project.updatedAt} />}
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

function SavedOn({ date }: { date: string }) {
  const locale = useLocale();
  // The server's time zone can put this on another day than the visitor's.
  return (
    <time dateTime={date} suppressHydrationWarning>
      {new Date(date).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" })}
    </time>
  );
}

function RenameDialog({ project }: { project: ProjectSummary }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(project.name);
  const [state, setState] = useState<{ working?: boolean; error?: Message }>({});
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
        <Button variant="ghost" size="icon" aria-label={t("Rename {name}", { name: project.name })} title={t("Rename")}>
          <Pencil />
        </Button>
      </DialogTrigger>
      <DialogContent title={t("Rename project")}>
        <form
          className="grid gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            void rename();
          }}
        >
          <Field
            label={t("Project name")}
            value={name}
            maxLength={NAME_MAX}
            error={state.error && t(state.error)}
            onChange={(e) => setName(e.target.value)}
          />
          <Button type="submit" disabled={state.working} className="justify-self-end">
            {t("Save name")}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog({ project }: { project: ProjectSummary }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<{ working?: boolean; error?: Message }>({});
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
        <Button variant="ghost" size="icon" aria-label={t("Delete {name}", { name: project.name })} title={t("Delete")} className="text-danger">
          <Trash2 />
        </Button>
      </DialogTrigger>
      <DialogContent
        title={t("Delete “{name}”?", { name: project.name })}
        description={t("The project and its photos will be deleted from your account for good. Strips you downloaded aren't affected.")}
      >
        <div className="flex flex-wrap items-center justify-end gap-2">
          <p role="status" className="mr-auto text-sm text-danger">
            {state.error && t(state.error)}
          </p>
          <DialogClose asChild>
            <Button variant="ghost">{t("Keep project")}</Button>
          </DialogClose>
          <Button variant="danger" disabled={state.working} onClick={remove}>
            {t(state.working ? "Deleting…" : "Delete project")}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
