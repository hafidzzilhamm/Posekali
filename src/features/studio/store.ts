import { create } from "zustand";
import { defaultCrop, type Crop } from "@/features/photobooth/crop";
import { getLayout } from "@/features/photobooth/layouts";
import { applyFrame, designFor, type Design, type StyleId } from "@/features/photobooth/styles";
import { deleteDraft, readDraft, writeDraft } from "./draft-db";
import type { PreparedImage } from "./prepare-image";

export type Photo = PreparedImage & { id: string; crop: Crop; takenAt: number };

type StudioState = {
  status: "empty" | "loading" | "ready";
  /** False when this browser refuses storage, e.g. some private windows. */
  canSave: boolean;
  design: Design;
  /** Slot order. Photos beyond the layout's slots are spares. */
  photos: Photo[];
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
  reset: () => Promise<void>;
};

const toPhoto = (image: PreparedImage): Photo => ({
  ...image,
  id: crypto.randomUUID(),
  crop: defaultCrop,
  takenAt: Date.now(),
});

const initialDesign = designFor("korean");

export const useStudio = create<StudioState>((set, get) => ({
  status: "empty",
  canSave: true,
  design: initialDesign,
  photos: [],

  load: async () => {
    if (get().status !== "empty") return;
    set({ status: "loading" });
    try {
      const saved = await readDraft();
      if (saved) {
        const photos = await Promise.all(
          saved.draft.photos.map(async (p): Promise<Photo | null> => {
            const blob = saved.blobs.get(p.id);
            if (!blob) return null;
            return { ...p, blob, url: URL.createObjectURL(blob), image: await createImageBitmap(blob) };
          }),
        );
        set({ design: { ...initialDesign, ...saved.draft.design }, photos: photos.filter((p) => p !== null) });
      }
    } catch (error) {
      console.warn("Could not read the saved draft", error);
      set({ canSave: false });
    }
    set({ status: "ready" });
  },

  setDesign: (patch) => set((s) => ({ design: { ...s.design, ...patch } })),
  mix: (patch) => set((s) => ({ design: { ...s.design, ...patch, styleId: "custom", frameId: "" } })),
  chooseFrame: (styleId, frameId) => set((s) => ({ design: applyFrame(s.design, styleId, frameId) })),

  addPhotos: (images) => set((s) => ({ photos: [...s.photos, ...images.map(toPhoto)] })),
  // A new id, so the stored blob is replaced too.
  replacePhoto: (id, image) =>
    set((s) => ({ photos: s.photos.map((p) => (p.id === id ? toPhoto(image) : p)) })),
  removePhoto: (id) => set((s) => ({ photos: s.photos.filter((p) => p.id !== id) })),
  movePhoto: (from, to) =>
    set((s) => {
      if (to < 0 || to >= s.photos.length || from === to) return s;
      const photos = [...s.photos];
      const [moved] = photos.splice(from, 1);
      photos.splice(to, 0, moved);
      return { photos };
    }),
  setCrop: (id, crop) => set((s) => ({ photos: s.photos.map((p) => (p.id === id ? { ...p, crop } : p)) })),
  repeatPhotos: () =>
    set((s) => {
      const slots = getLayout(s.design.layoutId).cells.length;
      const missing = Math.max(0, slots - s.photos.length);
      if (!s.photos.length || !missing) return s;
      const copies = Array.from({ length: missing }, (_, i) => ({
        ...s.photos[i % s.photos.length],
        id: crypto.randomUUID(),
      }));
      return { photos: [...s.photos, ...copies] };
    }),
  clearPhotos: () => set({ photos: [] }),

  reset: async () => {
    set({ design: initialDesign, photos: [] });
    await deleteDraft();
  },
}));

let saveTimer: ReturnType<typeof setTimeout> | undefined;
let saving: Promise<void> = Promise.resolve();

function saveNow() {
  clearTimeout(saveTimer);
  saveTimer = undefined;
  const { design, photos, status, canSave } = useStudio.getState();
  if (status !== "ready" || !canSave) return;
  const draft = {
    version: 1 as const,
    design,
    photos: photos.map(({ id, w, h, crop, takenAt }) => ({ id, w, h, crop, takenAt })),
    savedAt: Date.now(),
  };
  const blobs = new Map(photos.map((p) => [p.id, p.blob]));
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
    if (state.photos !== previous.photos) {
      const inUse = new Set(state.photos.map((p) => p.url));
      for (const { url } of previous.photos) if (!inUse.has(url)) URL.revokeObjectURL(url);
    }
    if (state.status !== "ready") return;
    if (state.design === previous.design && state.photos === previous.photos) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 350);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden" && saveTimer) saveNow();
  });
}
