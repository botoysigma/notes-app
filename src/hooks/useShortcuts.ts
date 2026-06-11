"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui-store";

function isEditableTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return (
    el.isContentEditable ||
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT"
  );
}

/** Global keyboard shortcuts. */
export function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const ui = useUI.getState();
      const store = useStore.getState();

      // Command palette — always available
      if (mod && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ui.toggleCommand();
        return;
      }

      if (mod && e.key.toLowerCase() === "n") {
        e.preventDefault();
        const id = store.createNote();
        store.setActiveNote(id);
        ui.setMobilePane("editor");
        return;
      }

      if (mod && e.key === "/") {
        e.preventDefault();
        ui.toggleShortcuts();
        return;
      }

      if (mod && e.key === ".") {
        e.preventDefault();
        ui.toggleFocusMode();
        return;
      }

      if (mod && e.key === "\\") {
        e.preventDefault();
        store.setSettings({
          sidebarCollapsed: !store.settings.sidebarCollapsed,
        });
        return;
      }

      // Search focus — only when not typing in an editable element
      if (mod && e.key.toLowerCase() === "f" && !isEditableTarget(e.target)) {
        e.preventDefault();
        ui.requestSearchFocus();
        return;
      }

      if (e.key === "Escape") {
        if (ui.focusMode) {
          ui.setFocusMode(false);
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}
