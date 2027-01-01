import type { Design } from "@/features/photobooth/styles";
import type { Photo } from "./store";

export type Snapshot = { design: Design; photos: Photo[] };

export type History = {
  past: Snapshot[];
  future: Snapshot[];
  /** What the latest step changed and when, so that one drag becomes one step. */
  last: { key: string; at: number } | null;
};

export const emptyHistory: History = { past: [], future: [], last: null };

const LIMIT = 50;
const MERGE_MS = 800;
/** Changed by dragging, sliding or typing. Everything else is always a step of its own. */
const CONTINUOUS = new Set<keyof Design>(["spacing", "radius", "adjust", "border", "caption", "paper"]);

/** Names a continuous change, or returns null for a change that must not merge. */
export function changeKey(before: Snapshot, after: Snapshot): string | null {
  if (before.photos !== after.photos) return null;
  const keys = (Object.keys(after.design) as (keyof Design)[]).filter((k) => before.design[k] !== after.design[k]);
  if (keys.length === 1 && keys[0] === "items") {
    const [a, b] = [before.design.items, after.design.items];
    if (a.length !== b.length || a.some((item, i) => item.id !== b[i].id)) return null;
    const moved = b.filter((item, i) => item !== a[i]);
    return moved.length === 1 ? `item:${moved[0].id}` : null;
  }
  return keys.length && keys.every((k) => CONTINUOUS.has(k)) ? keys.join() : null;
}

export function record(history: History, before: Snapshot, after: Snapshot, now: number): History {
  const key = changeKey(before, after);
  const merge = key !== null && history.last?.key === key && now - history.last.at < MERGE_MS;
  return {
    past: merge ? history.past : [...history.past.slice(1 - LIMIT), before],
    future: [],
    last: key === null ? null : { key, at: now },
  };
}

export function undo(history: History, current: Snapshot): { history: History; snapshot: Snapshot } | null {
  const snapshot = history.past.at(-1);
  if (!snapshot) return null;
  return {
    snapshot,
    history: { past: history.past.slice(0, -1), future: [current, ...history.future], last: null },
  };
}

export function redo(history: History, current: Snapshot): { history: History; snapshot: Snapshot } | null {
  const [snapshot, ...future] = history.future;
  if (!snapshot) return null;
  return { snapshot, history: { past: [...history.past, current], future, last: null } };
}
