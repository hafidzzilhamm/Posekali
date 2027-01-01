"use client";

import { useState } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Field } from "@/components/ui/field";
import { useStudio } from "@/features/studio/store";
import { NAME_MAX } from "./schema";
import { saveStrip } from "./transfer";

type State = { kind: "idle" | "saved" } | { kind: "working"; note: string } | { kind: "error"; message: string };

export function SaveDialog({ signedIn }: { signedIn: boolean }) {
  const project = useStudio((s) => s.project);
  const caption = useStudio((s) => s.design.caption);
  const [name, setName] = useState("");
  const [state, setState] = useState<State>({ kind: "idle" });
  const saved = project && !project.dirty;
  const working = state.kind === "working";

  const save = async (asCopy: boolean) => {
    const title = name.trim();
    if (!title) return setState({ kind: "error", message: "Give the project a name." });
    setState({ kind: "working", note: "Saving…" });
    try {
      await saveStrip(title, asCopy, (done, total) =>
        setState({ kind: "working", note: total ? `Uploading ${Math.min(done + 1, total)} of ${total}…` : "Saving…" }),
      );
      setState({ kind: "saved" });
    } catch (error) {
      const known = error instanceof Error && !(error instanceof TypeError);
      setState({
        kind: "error",
        message: known ? error.message : "We couldn't connect. Check your internet, then save again.",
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
          {saved ? <BookmarkCheck /> : <Bookmark />} <span className="max-lg:sr-only">{saved ? "Saved" : "Save"}</span>
        </Button>
      </DialogTrigger>
      {signedIn ? (
        <DialogContent
          title={project ? "Save your changes" : "Save as a project"}
          description="This uploads the strip and its photos to your account. Only you can open them."
        >
          <form
            className="grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              void save(false);
            }}
          >
            <Field
              label="Project name"
              value={name}
              maxLength={NAME_MAX}
              placeholder="Graduation, Bali trip, movie night"
              disabled={working}
              onChange={(e) => setName(e.target.value)}
            />
            <div className="flex flex-wrap justify-end gap-2">
              {project && (
                <Button variant="ghost" disabled={working} onClick={() => save(true)}>
                  Save a copy
                </Button>
              )}
              <Button type="submit" disabled={working}>
                {working ? "Saving…" : project ? "Save changes" : "Save project"}
              </Button>
            </div>
            <p role="status" className="min-h-5 text-sm">
              {state.kind === "working" && state.note}
              {state.kind === "error" && <span className="text-danger">{state.message}</span>}
              {state.kind === "saved" && (
                <>
                  Saved.{" "}
                  {/* Visited pages stay mounted, so links have to close the dialog they're in. */}
                  <DialogClose asChild>
                    <Link href="/projects" className="font-semibold text-iris underline">
                      See your projects
                    </Link>
                  </DialogClose>
                </>
              )}
            </p>
          </form>
        </DialogContent>
      ) : (
        <DialogContent
          title="Log in to save projects"
          description="A free account keeps your strips so you can edit them later on any device. This strip stays on this device while you log in."
        >
          <div className="flex flex-wrap justify-end gap-2">
            <DialogClose asChild>
              <Button asChild variant="glass">
                <Link href="/register">Create account</Link>
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button asChild>
                <Link href="/login?next=/studio/editor">Log in</Link>
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
