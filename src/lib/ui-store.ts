"use client";

import { create } from "zustand";

type MobilePane = "list" | "editor";

interface UIState {
  commandOpen: boolean;
  settingsOpen: boolean;
  shortcutsOpen: boolean;
  focusMode: boolean;
  /** Which pane is visible on small screens. */
  mobilePane: MobilePane;
  searchFocusToken: number;
  /** Id of the note currently being dragged (for drop-target highlights). */
  draggingNoteId: string | null;

  setCommandOpen: (open: boolean) => void;
  toggleCommand: () => void;
  setSettingsOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  toggleShortcuts: () => void;
  toggleFocusMode: () => void;
  setFocusMode: (on: boolean) => void;
  setMobilePane: (pane: MobilePane) => void;
  requestSearchFocus: () => void;
  setDraggingNote: (id: string | null) => void;
}

export const useUI = create<UIState>((set) => ({
  commandOpen: false,
  settingsOpen: false,
  shortcutsOpen: false,
  focusMode: false,
  mobilePane: "list",
  searchFocusToken: 0,
  draggingNoteId: null,

  setCommandOpen: (open) => set({ commandOpen: open }),
  toggleCommand: () => set((s) => ({ commandOpen: !s.commandOpen })),
  setSettingsOpen: (open) => set({ settingsOpen: open }),
  setShortcutsOpen: (open) => set({ shortcutsOpen: open }),
  toggleShortcuts: () => set((s) => ({ shortcutsOpen: !s.shortcutsOpen })),
  toggleFocusMode: () => set((s) => ({ focusMode: !s.focusMode })),
  setFocusMode: (on) => set({ focusMode: on }),
  setMobilePane: (pane) => set({ mobilePane: pane }),
  requestSearchFocus: () =>
    set((s) => ({ searchFocusToken: s.searchFocusToken + 1 })),
  setDraggingNote: (id) => set({ draggingNoteId: id }),
}));
