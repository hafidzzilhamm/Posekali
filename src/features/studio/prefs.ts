"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { isOwnFrame, type OwnFrame } from "@/features/photobooth/own-frames";

type Prefs = {
  /** Frame ids, newest first. */
  favorites: string[];
  /** Frames of strips that were downloaded or shared, newest first. */
  recent: string[];
  ownFrames: OwnFrame[];
  poses: boolean;
  toggleFavorite: (frameId: string) => void;
  remember: (frameId: string) => void;
  togglePoses: () => void;
  /** Adds a frame, or replaces the one with the same id. Throws when the browser refuses to store it. */
  saveFrame: (frame: OwnFrame) => void;
  deleteFrame: (id: string) => void;
};

const NAME = "posekali-prefs";

export const prefsStore = create<Prefs>()(
  persist(
    (set, get) => {
      /** Starts from what is stored now, so that a tab left open can't undo what another tab saved. */
      const change = (patch: (prefs: Prefs) => Partial<Prefs>) => {
        void prefsStore.persist?.rehydrate();
        set(patch);
      };
      return {
        favorites: [],
        recent: [],
        ownFrames: [],
        poses: true,
        toggleFavorite: (id) =>
          change(({ favorites }) => ({
            favorites: favorites.includes(id) ? favorites.filter((f) => f !== id) : [id, ...favorites],
          })),
        // Mixes have no frame id, and saved frames have a shelf of their own.
        remember: (id) =>
          id &&
          !isOwnFrame(id) &&
          change(({ recent }) => ({ recent: [id, ...recent.filter((r) => r !== id)].slice(0, 4) })),
        togglePoses: () => change((s) => ({ poses: !s.poses })),
        saveFrame: (frame) => {
          if (!prefsStore.persist) throw new Error("Browser storage is blocked");
          void prefsStore.persist.rehydrate();
          const before = get().ownFrames;
          try {
            change(({ ownFrames }) => ({ ownFrames: [frame, ...ownFrames.filter((f) => f.id !== frame.id)] }));
          } catch (error) {
            // The list must not show a frame that will be gone after a reload.
            prefsStore.setState({ ownFrames: before });
            throw error;
          }
        },
        deleteFrame: (id) => change(({ ownFrames }) => ({ ownFrames: ownFrames.filter((f) => f.id !== id) })),
      };
    },
    // The server can't know these, so they load after the first render.
    { name: NAME, skipHydration: true },
  ),
);

/** Small choices kept in this browser. */
export function usePrefs<T>(select: (prefs: Prefs) => T): T {
  useEffect(() => {
    // Without `persist`, the browser blocks storage and choices last until the page closes.
    if (prefsStore.persist && !prefsStore.persist.hasHydrated()) void prefsStore.persist.rehydrate();
    const sync = (e: StorageEvent) => e.key === NAME && void prefsStore.persist?.rehydrate();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  return prefsStore(select);
}
