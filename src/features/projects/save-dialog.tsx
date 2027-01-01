"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { useStudio } from "@/features/studio/store";
import { useT } from "@/i18n/client";
import { type Message, Problem } from "@/i18n/translate";
import { NAME_MAX } from "./schema";
import { saveStrip } from "./transfer";

type State = { kind: "idle" | "saved" } | { kind: "working"; done: number; total: number } | { kind: "error"; message: Message };

export function SaveDialog({ signedIn }: { signedIn: boolean }) {
  const t = useT();
  const project = useStudio((s) => s.project);
  const caption = useStudio((s) => s.design.caption);
  const [name, setName] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const saved = project && !project.dirty;
  const working = state.kind === "working";

  const save = async (asCopy: boolean) => {
    const title = name.trim();
    if (!title) return setState({ kind: "error", message: "Give the project a name." });
    setState({ kind: "working", done: 0, total: 0 });
    try {
      await saveStrip(title, asCopy, (done, total) => setState({ kind: "working", done, total }));
      setState({ kind: "saved" });
    } catch (error) {
      setState({
        kind: "error",
        message: error instanceof Problem ? error.text : "We couldn't connect. Check your internet, then save again.",
      });
    }
  };

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open || working) return;
        setName(project?.name ?? caption.trim());
        setState({ kind: "idle" });
      }}
    >
      <DialogTrigger asChild>
        <Button variant="glass" className="max-lg:size-11 max-lg:px-0">
          {saved ? <BookmarkCheck /> : <Bookmark />} <span className="max-lg:sr-only">{t(saved ? "Saved" : "Save")}</span>
        </Button>
      </DialogTrigger>
      {signedIn ? (
        <DialogContent
          title={t(project ? "Save your changes" : "Save as a project")}
          description={t("This uploads the strip and its photos to your account. Only you can open them.")}
        >
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void save(false);
            }}
          >
            <Field
              label={t("Project name")}
              value={name}
              maxLength={NAME_MAX}
              placeholder={t("Graduation, Bali trip, movie night")}
              disabled={working}
              onChange={(e) => setName(e.target.value)}
            />
            <div className="flex flex-wrap justify-end gap-2">
              {project && (
                <Button variant="ghost" disabled={working} onClick={() => save(true)}>
                  {t("Save a copy")}
                </Button>
              )}
              <Button type="submit" disabled={working}>
                {t(working ? "Saving…" : project ? "Save changes" : "Save project")}
              </Button>
            </div>
            <p role="status" className="min-h-5 text-sm">
              {state.kind === "working" &&
                (state.total
                  ? t("Uploading {n} of {total}…", { n: Math.min(state.done + 1, state.total), total: state.total })
                  : t("Saving…"))}
              {state.kind === "error" && <span className="text-danger">{t(state.message)}</span>}
              {state.kind === "saved" && (
                <>
                  {t("Saved.")}{" "}
                  {/* Visited pages stay mounted, so links have to close the dialog they're in. */}
                  <DialogClose asChild>
                    <Link href="/projects" className="font-semibold text-iris underline">
                      {t("See your projects")}
                    </Link>
                  </DialogClose>
                </>
              )}
            </p>
          </form>
        </DialogContent>
      ) : (
        <DialogContent
          title={t("Log in to save projects")}
          description={t("A free account keeps your strips so you can edit them later on any device. This strip stays on this device while you log in.")}
        >
          <div className="flex flex-wrap justify-end gap-2">
            <DialogClose asChild>
              <Button asChild variant="glass">
                <Link href="/register">{t("Create account")}</Link>
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button asChild>
                <Link href="/login?next=/studio/editor">{t("Log in")}</Link>
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
