"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Keyboard,
  NotebookPen,
  PanelLeft,
  PanelLeftClose,
  Plus,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui-store";
import { useHydrated } from "@/hooks/useHydrated";
import { useThemeEffect } from "@/hooks/useTheme";
import { useShortcuts } from "@/hooks/useShortcuts";
import { Sidebar } from "./Sidebar";
import { NoteList } from "./NoteList";
import { Editor } from "./Editor";
import { EmptyState } from "./EmptyState";
import { EditorSkeleton, SidebarSkeleton } from "./Skeletons";
import { Onboarding } from "./Onboarding";
import { CommandPalette } from "./CommandPalette";
import { SettingsModal } from "./SettingsModal";
import { ShortcutsModal } from "./ShortcutsModal";
import { IconButton } from "./ui/IconButton";
import { cn } from "@/lib/utils";

export function AppShell() {
  useThemeEffect();
  useShortcuts();

  const hydrated = useHydrated();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 700);
    return () => clearTimeout(t);
  }, []);
  const loading = !hydrated || !ready;

  const onboarded = useStore((s) => s.settings.onboarded);
  const sidebarCollapsed = useStore((s) => s.settings.sidebarCollapsed);
  const setSettings = useStore((s) => s.setSettings);
  const note = useStore((s) =>
    s.notes.find((n) => n.id === s.activeNoteId),
  );
  const createNote = useStore((s) => s.createNote);
  const setActiveNote = useStore((s) => s.setActiveNote);

  const focusMode = useUI((s) => s.focusMode);
  const mobilePane = useUI((s) => s.mobilePane);
  const setMobilePane = useUI((s) => s.setMobilePane);
  const toggleShortcuts = useUI((s) => s.toggleShortcuts);

  const [drawerOpen, setDrawerOpen] = useState(false);

  const showOnboarding = hydrated && ready && !onboarded;

  const newNote = () => {
    const id = createNote();
    setActiveNote(id);
    setMobilePane("editor");
  };

  return (
    <>
      <AnimatePresence>{showOnboarding && <Onboarding />}</AnimatePresence>

      <div className="flex h-dvh w-full overflow-hidden bg-canvas text-ink">
        {/* ===== Desktop sidebar ===== */}
        <motion.aside
          initial={false}
          animate={{
            width: focusMode || sidebarCollapsed ? 0 : 280,
            opacity: focusMode || sidebarCollapsed ? 0 : 1,
          }}
          transition={{ type: "spring", stiffness: 300, damping: 34 }}
          className="hidden flex-none overflow-hidden border-r border-border-soft lg:block"
        >
          <div className="h-full w-[280px]">
            {loading ? <SidebarSkeleton /> : <Sidebar />}
          </div>
        </motion.aside>

        {/* ===== Note list ===== */}
        <motion.section
          initial={false}
          animate={{
            width: focusMode ? 0 : undefined,
            opacity: focusMode ? 0 : 1,
          }}
          className={cn(
            "flex-none flex-col border-r border-border-soft bg-surface-2/40",
            focusMode ? "hidden" : "hidden lg:flex lg:w-[340px]",
            !focusMode && mobilePane === "list" && "flex w-full",
          )}
        >
          {/* mobile top bar */}
          <div className="flex items-center gap-1 px-3 pt-3 lg:hidden">
            <IconButton tooltip="Menu" onClick={() => setDrawerOpen(true)}>
              <PanelLeft />
            </IconButton>
          </div>
          <div className="min-h-0 flex-1">
            <NoteList loading={loading} />
          </div>
        </motion.section>

        {/* ===== Editor ===== */}
        <section
          className={cn(
            "min-w-0 flex-1 flex-col bg-surface",
            focusMode ? "flex" : "hidden lg:flex",
            !focusMode && mobilePane === "editor" && "flex",
          )}
        >
          {/* desktop sidebar toggle row */}
          <div className="absolute left-2 top-2 z-20 hidden lg:flex">
            {!focusMode && (
              <IconButton
                tooltip={sidebarCollapsed ? "Show sidebar" : "Hide sidebar"}
                shortcut="⌘\"
                onClick={() =>
                  setSettings({ sidebarCollapsed: !sidebarCollapsed })
                }
              >
                {sidebarCollapsed ? <PanelLeft /> : <PanelLeftClose />}
              </IconButton>
            )}
          </div>

          {loading ? (
            <EditorSkeleton />
          ) : note ? (
            <div className="relative h-full pt-0 lg:pt-10">
              <AnimatePresence mode="wait">
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                >
                  <Editor note={note} />
                </motion.div>
              </AnimatePresence>
            </div>
          ) : (
            <div className="relative h-full">
              <EmptyState
                icon={NotebookPen}
                title="Pick up where you left off"
                description="Select a note from the list, or create a new one to start writing."
                action={{ label: "New Note", onClick: newNote }}
              />
            </div>
          )}
        </section>

        {/* Floating focus-mode exit */}
        <AnimatePresence>
          {focusMode && (
            <motion.button
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              onClick={() => useUI.getState().setFocusMode(false)}
              className="glass fixed bottom-5 left-1/2 z-30 -translate-x-1/2 rounded-full px-4 py-2 text-xs font-medium text-ink-muted shadow-float"
            >
              Focus mode · press Esc to exit
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* Floating quick-add (mobile) */}
      {!focusMode && !loading && mobilePane === "list" && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          whileTap={{ scale: 0.9 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
          onClick={newNote}
          className="fixed bottom-6 right-6 z-30 flex size-14 items-center justify-center rounded-2xl bg-accent text-white shadow-pop lg:hidden"
          aria-label="New note"
        >
          <Plus className="size-6" />
        </motion.button>
      )}

      {/* Help button */}
      {!focusMode && !loading && (
        <div className="fixed bottom-4 right-4 z-20 hidden lg:block">
          <IconButton
            variant="soft"
            tooltip="Keyboard shortcuts"
            shortcut="⌘/"
            tooltipSide="left"
            onClick={toggleShortcuts}
          >
            <Keyboard />
          </IconButton>
        </div>
      )}

      {/* ===== Mobile drawer ===== */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-[90] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 320, damping: 34 }}
              className="absolute inset-y-0 left-0 w-[280px] border-r border-border-soft bg-surface-2 shadow-pop"
              onClick={() => setDrawerOpen(false)}
            >
              <Sidebar />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ===== Global overlays ===== */}
      <CommandPalette />
      <SettingsModal />
      <ShortcutsModal />
    </>
  );
}
