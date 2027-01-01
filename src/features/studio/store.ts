import { create } from "zustand";
import { uid } from "@/lib/utils";
import { defaultCrop, type Crop } from "@/features/photobooth/crop";
import {
  clampItem,
  MAX_ITEMS,
  placeItem,
  shiftLayer,
  type Item,
  type StickerItem,
  type TextItem,
} from "@/features/photobooth/items";
import { getLayout } from "@/features/photobooth/layouts";
import { resetToOwnFrame } from "@/features/photobooth/own-frames";
import { applyFrame, designFor, resetDesign, type Design, type StyleId } from "@/features/photobooth/styles";
import { deleteDraft, readDraft, writeDraft, type ProjectLink, type StoredPhoto } from "./draft-db";
import { emptyHistory, record, redo, undo, type History, type Snapshot } from "./history";
import type { PreparedImage } from "./prepare-image";
import { prefsStore } from "./prefs";

export type Photo = PreparedImage & { id: string; crop: Crop; takenAt: number };

type StudioState = Snapshot & {
  status: "empty" | "loading" | "ready";
  /** False when this browser refuses storage, e.g. some private windows. */
  canSave: boolean;
  // `photos` is in slot order. Photos beyond the layout's slots are spares.

  /** Null outside the editor: undo only covers editing, and it keeps old photos in memory. */
  history: History | null;
  /** The sticker or text being edited. */
  selectedId: string | null;
  /** The account project being edited, if any. */
  project: ProjectLink | null;

  load: () => Promise<void>;
  setDesign: (patch: Partial<Design>) => void;
  /** Changes a single ingredient, which makes the design a custom mix. */
  mix: (patch: Partial<Design>) => void;
  chooseFrame: (styleId: StyleId, frameId?: string) => void;

  addPhotos: (images: PreparedImage[]) => void;
  replacePhoto: (id: string, image: PreparedImage) => void;
  removePhoto: (id: string) => void;
  movePhoto: (from: number, to: number) => void;
  setCrop: (id: string, crop: Crop) => void;
  repeatPhotos: () => void;
  clearPhotos: () => void;

  addItem: (item: Parameters<typeof placeItem>[0]) => void;
  updateItem: (id: string, patch: Partial<StickerItem> | Partial<TextItem>) => void;
  duplicateItem: (id: string) => void;
  removeItem: (id: string) => void;
  shiftItem: (id: string, by: 1 | -1) => void;
  select: (id: string | null) => void;

  startHistory: () => void;
  stopHistory: () => void;
  /** Ends the current drag or slide, so that the next one is an undo step of its own. */
  endStep: () => void;
  undo: () => void;
  redo: () => void;
  /** Removes every edit but keeps the photos and the layout. */
  resetEdits: () => void;
  /** Replaces the strip on this device with a saved project. */
  openProject: (project: ProjectLink, design: Design, photos: Photo[]) => void;
  setProject: (project: ProjectLink | null) => void;
  /** Deletes the strip and its photos from this device. */
  reset: () => Promise<void>;
};

const toPhoto = (image: PreparedImage): Photo => ({
  ...image,
  id: uid(),
  crop: defaultCrop,
  takenAt: Date.now(),
});

export async function decodePhoto(photo: StoredPhoto, blob: Blob): Promise<Photo> {
  return { ...photo, blob, url: URL.createObjectURL(blob), image: await createImageBitmap(blob) };
}

const changed = (project: ProjectLink | null) => (project && !project.dirty ? { ...project, dirty: true } : project);

const initialDesign = designFor("korean");

let loading: Promise<void> | undefined;

export const useStudio = create<StudioState>((set, get) => {
  /** Every edit goes through here, so that none of them can miss the undo history. */
  const change = (edit: (state: Snapshot) => Partial<Snapshot>, extra?: Partial<StudioState>) =>
    set((s) => {
      const before: Snapshot = { design: s.design, photos: s.photos };
      const after: Snapshot = { ...before, ...edit(before) };
      if (after.design === before.design && after.photos === before.photos) return extra ?? s;
      return { ...after, ...extra, project: changed(s.project), history: s.history && record(s.history, before, after, Date.now()) };
    });

  const changeItems = (edit: (items: Item[]) => Item[], extra?: Partial<StudioState>) =>
    change(({ design }) => ({ design: { ...design, items: edit(design.items) } }), extra);

  const travel = (go: typeof undo) => {
    const { history, design, photos, selectedId } = get();
    const result = history && go(history, { design, photos });
    if (!result) return;
    const stillThere = result.snapshot.design.items.some((i) => i.id === selectedId);
    set({ ...result.snapshot, project: changed(get().project), history: result.history, selectedId: stillThere ? selectedId : null });
  };

  const restore = async () => {
    set({ status: "loading" });
    try {
      const saved = await readDraft();
      if (saved) {
        const photos = await Promise.all(
          saved.draft.photos.map(async (p): Promise<Photo | null> => {
            const blob = saved.blobs.get(p.id);
            return blob ? decodePhoto(p, blob) : null;
          }),
        );
        // Drafts from older versions lack newer fields, so start from the defaults.
        set({
          design: { ...initialDesign, ...saved.draft.design },
          photos: photos.filter((p) => p !== null),
          project: saved.draft.project ?? null,
        });
      }
    } catch (error) {
      console.warn("Could not read the saved draft", error);
      set({ canSave: false });
    }
    set({ status: "ready" });
    // Drops photos that were only being kept for undo when the page closed.
    if (get().photos.length) saveNow();
  };

  return {
    status: "empty",
    canSave: true,
    design: initialDesign,
    photos: [],
    history: null,
    selectedId: null,
    project: null,

    // Everyone who asks waits for the same load, so nobody mistakes "still loading" for "no strip".
    load: () => (loading ??= restore()),

    setDesign: (patch) => change(({ design }) => ({ design: { ...design, ...patch } })),
    mix: (patch) => change(({ design }) => ({ design: { ...design, ...patch, styleId: "custom", frameId: "" } })),
    chooseFrame: (styleId, frameId) => change(({ design }) => ({ design: applyFrame(design, styleId, frameId) })),

    addPhotos: (images) => change(({ photos }) => ({ photos: [...photos, ...images.map(toPhoto)] })),
    // A new id, so the stored blob is replaced too.
    replacePhoto: (id, image) =>
      change(({ photos }) => ({ photos: photos.map((p) => (p.id === id ? toPhoto(image) : p)) })),
    removePhoto: (id) => change(({ photos }) => ({ photos: photos.filter((p) => p.id !== id) })),
    movePhoto: (from, to) =>
      change((s) => {
        if (to < 0 || to >= s.photos.length || from === to) return s;
        const photos = [...s.photos];
        const [moved] = photos.splice(from, 1);
        photos.splice(to, 0, moved);
        return { photos };
      }),
    setCrop: (id, crop) => change(({ photos }) => ({ photos: photos.map((p) => (p.id === id ? { ...p, crop } : p)) })),
    repeatPhotos: () =>
      change((s) => {
        const missing = getLayout(s.design.layoutId).cells.length - s.photos.length;
        if (!s.photos.length || missing <= 0) return s;
        const copies = Array.from({ length: missing }, (_, i) => ({ ...s.photos[i % s.photos.length], id: uid() }));
        return { photos: [...s.photos, ...copies] };
      }),
    // Starting over makes a new strip, so that a later save can't overwrite the project.
    clearPhotos: () => set((s) => ({ photos: [], project: null, history: s.history && emptyHistory })),

    addItem: (item) => {
      const { items } = get().design;
      if (items.length >= MAX_ITEMS) return;
      const placed = placeItem(item, items.length);
      changeItems((all) => [...all, placed], { selectedId: placed.id });
    },
    updateItem: (id, patch) =>
      changeItems((items) => items.map((i) => (i.id === id ? clampItem({ ...i, ...patch } as Item) : i))),
    duplicateItem: (id) => {
      const { items } = get().design;
      const source = items.find((i) => i.id === id);
      if (!source || items.length >= MAX_ITEMS) return;
      const copy = clampItem({ ...source, id: uid(), x: source.x + 0.06, y: source.y + 0.04 });
      changeItems((all) => [...all, copy], { selectedId: copy.id });
    },
    removeItem: (id) => changeItems((items) => items.filter((i) => i.id !== id), { selectedId: null }),
    shiftItem: (id, by) => changeItems((items) => shiftLayer(items, id, by)),
    select: (selectedId) => set({ selectedId }),

    startHistory: () => set({ history: emptyHistory, selectedId: null }),
    stopHistory: () => set({ history: null, selectedId: null }),
    endStep: () => set((s) => (s.history?.last ? { history: { ...s.history, last: null } } : s)),
    undo: () => travel(undo),
    redo: () => travel(redo),
    resetEdits: () =>
      change(
        ({ design, photos }) => {
          const frame = prefsStore.getState().ownFrames.find((f) => f.id === design.frameId);
          return {
            design: frame ? resetToOwnFrame(design, frame) : resetDesign(design),
            photos: photos.map((p) => ({ ...p, crop: defaultCrop })),
          };
        },
        { selectedId: null },
      ),

    openProject: (project, design, photos) =>
      set((s) => ({ project, design, photos, selectedId: null, history: s.history && emptyHistory })),
    setProject: (project) => set({ project }),

    reset: async () => {
      set((s) => ({ design: initialDesign, photos: [], project: null, selectedId: null, history: s.history && emptyHistory }));
      // Wait for a save in progress, or it could put the photos back.
      await saving;
      await deleteDraft();
    },
  };
});

/** True when opening something else would lose work. */
export function hasUnsavedStrip({ photos, project }: StudioState) {
  return photos.length > 0 && (!project || project.dirty);
}

/** Every photo still reachable, including through undo. */
function reachablePhotos({ photos, history }: StudioState): Photo[] {
  const lists = new Set([photos]);
  for (const s of history?.past ?? []) lists.add(s.photos);
  for (const s of history?.future ?? []) lists.add(s.photos);
  return [...lists].flat();
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let saving: Promise<void> = Promise.resolve();

function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  const state = useStudio.getState();
  const { design, photos, project, status, canSave } = state;
  if (status !== "ready" || !canSave) return;
  const draft = {
    version: 1 as const,
    design,
    photos: photos.map(({ id, w, h, crop, takenAt }) => ({ id, w, h, crop, takenAt })),
    project,
    savedAt: Date.now(),
  };
  const blobs = new Map(reachablePhotos(state).map((p) => [p.id, p.blob]));
  // One write at a time, so an older save can never land on top of a newer one.
  saving = saving
    .then(() => writeDraft(draft, blobs))
    .catch((error) => {
      console.warn("Could not save the draft", error);
      useStudio.setState({ canSave: false });
    });
}

if (typeof window !== "undefined") {
  useStudio.subscribe((state, previous) => {
    if (state.photos !== previous.photos || (previous.history && !state.history)) {
      const inUse = new Set(reachablePhotos(state).map((p) => p.url));
      for (const { url } of reachablePhotos(previous)) if (!inUse.has(url)) URL.revokeObjectURL(url);
    }
    if (state.status !== "ready") return;
    // At once: photos can't be made again, and a stale link would claim the strip is saved after
    // its project was deleted. A browser closing the page doesn't wait for a write to finish.
    if (state.photos !== previous.photos || state.project !== previous.project) return saveNow();
    if (state.design === previous.design) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 350);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && saveTimer) saveNow();
  });
}
