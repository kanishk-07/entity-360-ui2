"use client";

import { create } from "zustand";
import { directory, findPerson } from "./directory";
import { logger } from "./logger";

type Visit = { id: string; at: number };
type Workspace = {
  history: Visit[];
  saved: string[];
  now: number;
  ready: boolean;
  immersive: boolean;
  setImmersive: (enabled: boolean) => void;
  initialize: () => void;
  visit: (id: string) => void;
  toggleSaved: (id: string) => void;
  clearHistory: () => void;
};

const KEY = "entity360-demo-v1";
const seed = [2, 18, 60, 180, 1440, 2880].map((minutes, i) => ({
  id: directory[i].id,
  at: -minutes * 60_000,
}));

function readWorkspace(now: number) {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (Array.isArray(data.saved) && Array.isArray(data.history)) {
        const saved: string[] = data.saved.filter((id: string) => findPerson(id));
        const history: Visit[] = data.history.filter(
          (entry: Visit) => findPerson(entry?.id) && Number.isFinite(entry.at),
        );
        return { saved, history };
      }
    }
  } catch {
    logger.warn("Local workspace could not be loaded");
  }
  return { saved: [directory[1].id], history: seed.map((v) => ({ ...v, at: now + v.at })) };
}

export const useWorkspace = create<Workspace>((set, get) => ({
  history: seed,
  saved: [directory[1].id],
  now: 0,
  ready: false,
  immersive: true,
  setImmersive(immersive) {
    set({ immersive });
    try {
      localStorage.setItem("entity360-view", immersive ? "immersive" : "dashboard");
    } catch {
      logger.warn("Profile view preference could not be saved");
    }
  },
  initialize() {
    if (get().ready) return;
    const now = Date.now();
    let immersive = true;
    try {
      immersive = localStorage.getItem("entity360-view") !== "dashboard";
    } catch {
      logger.warn("Profile view preference unavailable");
    }
    set({ ...readWorkspace(now), now, ready: true, immersive });
  },
  visit(id) {
    const now = Date.now();
    set((state) => ({
      now,
      history: [{ id, at: now }, ...state.history.filter((v) => v.id !== id)],
    }));
    logger.debug("Profile opened");
  },
  toggleSaved(id) {
    set(({ saved }) => ({
      saved: saved.includes(id) ? saved.filter((item) => item !== id) : [id, ...saved],
    }));
  },
  clearHistory: () => set({ history: [] }),
}));

useWorkspace.subscribe(({ ready, history, saved }, prev) => {
  if (!ready || (history === prev.history && saved === prev.saved)) return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ history, saved }));
  } catch {
    logger.warn("Unable to persist mock workspace changes");
  }
});

export function timeSince(at: number, now: number) {
  const minutes = Math.floor((now - at) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return minutes + " min ago";
  const hours = Math.floor(minutes / 60);
  if (hours === 1) return "1 hour ago";
  if (hours < 24) return hours + " hours ago";
  return hours < 48 ? "Yesterday" : Math.floor(hours / 24) + " days ago";
}
