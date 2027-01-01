"use client";

import { useEffect } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type Prefs = {
  /** Frame ids, newest first. */
  favorites: string[];
  /** Frames of strips that were downloaded or shared, newest first. */
  recent: string[];
  poses: boolean;
  toggleFavorite: (frameId: string) => void;
  remember: (frameId: string) => void;
  togglePoses: () => void;
};

const store = create<Prefs>()(
  persist(
    (set) => ({
      favorites: [],
      recent: [],
      poses: true,
      toggleFavorite: (id) =>
        set(({ favorites }) => ({
          favorites: favorites.includes(id) ? favorites.filter((f) => f !== id) : [id, ...favorites],
        })),
      // A custom mix has no frame id.
      remember: (id) => id && set(({ recent }) => ({ recent: [id, ...recent.filter((r) => r !== id)].slice(0, 4) })),
      togglePoses: () => set((s) => ({ poses: !s.poses })),
    }),
    // The server can't know these, so they load after the first render.
    { name: "posekali-prefs", skipHydration: true },
  ),
);

/** Small choices kept in this browser. */
export function usePrefs<T>(select: (prefs: Prefs) => T): T {
  useEffect(() => {
    if (!store.persist.hasHydrated()) void store.persist.rehydrate();
  }, []);
  return store(select);
}
