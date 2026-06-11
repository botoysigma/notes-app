"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownUp,
  Check,
  FileText,
  Search,
  SquarePen,
  Trash2,
  X,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui-store";
import { selectVisibleNotes } from "@/lib/selectors";
import type { SortBy, ViewKind } from "@/lib/types";
import { cn } from "@/lib/utils";
import { NoteListItem } from "./NoteListItem";
import { EmptyState } from "./EmptyState";
import { NoteListSkeleton } from "./Skeletons";
import { IconButton } from "./ui/IconButton";
import { Popover } from "./ui/Popover";
import { ConfirmDialog } from "./ui/ConfirmDialog";

const SORT_LABELS: Record<SortBy, string> = {
  updated: "Date edited",
  created: "Date created",
  title: "Title",
  manual: "Manual",
};

function viewTitle(view: ViewKind, store: ReturnType<typeof useStore.getState>) {
  switch (view.type) {
    case "all":
      return "All Notes";
    case "recent":
      return "Recently Edited";
    case "favorites":
      return "Favorites";
    case "pinned":
      return "Pinned";
    case "trash":
      return "Recently Deleted";
    case "folder":
      return store.folders.find((f) => f.id === view.id)?.name ?? "Folder";
    case "tag":
      return `#${store.tags.find((t) => t.id === view.id)?.name ?? "tag"}`;
  }
}

export function NoteList({ loading }: { loading: boolean }) {
  const notes = useStore((s) => s.notes);
  const view = useStore((s) => s.view);
  const search = useStore((s) => s.search);
  const setSearch = useStore((s) => s.setSearch);
  const tags = useStore((s) => s.tags);
  const settings = useStore((s) => s.settings);
  const activeNoteId = useStore((s) => s.activeNoteId);
  const setActiveNote = useStore((s) => s.setActiveNote);
  const createNote = useStore((s) => s.createNote);
  const setSettings = useStore((s) => s.setSettings);
  const emptyTrash = useStore((s) => s.emptyTrash);

  const setMobilePane = useUI((s) => s.setMobilePane);
  const searchFocusToken = useUI((s) => s.searchFocusToken);

  const searchRef = useRef<HTMLInputElement>(null);
  const [confirmEmpty, setConfirmEmpty] = useState(false);

  useEffect(() => {
    if (searchFocusToken > 0) searchRef.current?.focus();
  }, [searchFocusToken]);

  const { pinned, rest, all } = useMemo(
    () => selectVisibleNotes(notes, view, search, settings),
    [notes, view, search, settings],
  );

  const title = viewTitle(view, useStore.getState());
  const isTrash = view.type === "trash";

  const openNote = (id: string) => {
    setActiveNote(id);
    setMobilePane("editor");
  };

  const handleCreate = () => {
    const id = createNote();
    openNote(id);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex-none px-4 pt-4 lg:px-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[22px] font-bold tracking-tight text-ink">
            {title}
          </h2>
          <div className="flex items-center gap-0.5">
            {!isTrash && (
              <Popover
                align="end"
                width={190}
                trigger={({ toggle, ref }) => (
                  <IconButton ref={ref} tooltip="Sort" onClick={toggle}>
                    <ArrowDownUp />
                  </IconButton>
                )}
              >
                {(close) => (
                  <div>
                    <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                      Sort by
                    </p>
                    {(Object.keys(SORT_LABELS) as SortBy[]).map((k) => (
                      <button
                        key={k}
                        onClick={() => {
                          setSettings({ sortBy: k });
                          close();
                        }}
                        className={cn(
                          "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition-colors hover:bg-ink/[0.06]",
                          settings.sortBy === k && "text-accent",
                        )}
                      >
                        {SORT_LABELS[k]}
                        {settings.sortBy === k && (
                          <Check className="ml-auto size-4" />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </Popover>
            )}
            {isTrash ? (
              <IconButton
                tooltip="Empty trash"
                onClick={() => setConfirmEmpty(true)}
                disabled={all.length === 0}
              >
                <Trash2 />
              </IconButton>
            ) : (
              <IconButton
                tooltip="New note"
                shortcut="⌘N"
                variant="soft"
                onClick={handleCreate}
              >
                <SquarePen />
              </IconButton>
            )}
          </div>
        </div>

        {/* Search */}
        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-ink/[0.05] px-3 py-2 transition-colors focus-within:bg-ink/[0.08]">
          <Search className="size-4 flex-none text-ink-faint" />
          <input
            ref={searchRef}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search notes"
            className="w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
          />
          <AnimatePresence>
            {search && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                onClick={() => setSearch("")}
                className="flex-none rounded-full p-0.5 text-ink-faint hover:text-ink"
              >
                <X className="size-4" />
              </motion.button>
            )}
          </AnimatePresence>
        </div>
        <p className="mt-2 px-1 text-xs text-ink-faint">
          {all.length} {all.length === 1 ? "note" : "notes"}
        </p>
      </div>

      {/* List */}
      <div className="mt-1 flex-1 overflow-y-auto px-2 pb-6">
        {loading ? (
          <NoteListSkeleton />
        ) : all.length === 0 ? (
          search ? (
            <EmptyState
              icon={Search}
              title="No results"
              description={`Nothing matches “${search}”. Try a different search.`}
            />
          ) : isTrash ? (
            <EmptyState
              icon={Trash2}
              title="Trash is empty"
              description="Deleted notes will appear here for 30 days before being removed."
            />
          ) : (
            <EmptyState
              icon={FileText}
              title="No notes yet"
              description="Create your first note to start capturing your thoughts."
              action={{ label: "New Note", onClick: handleCreate }}
            />
          )
        ) : (
          <div className="space-y-0.5">
            <AnimatePresence initial={false}>
              {pinned.length > 0 && (
                <SectionLabel key="pinned-label">Pinned</SectionLabel>
              )}
              {pinned.map((n) => (
                <NoteListItem
                  key={n.id}
                  note={n}
                  tags={tags}
                  active={n.id === activeNoteId}
                  search={search}
                  retentionDays={settings.trashRetentionDays}
                  onSelect={() => openNote(n.id)}
                />
              ))}
              {pinned.length > 0 && rest.length > 0 && (
                <SectionLabel key="notes-label">Notes</SectionLabel>
              )}
              {rest.map((n) => (
                <NoteListItem
                  key={n.id}
                  note={n}
                  tags={tags}
                  active={n.id === activeNoteId}
                  search={search}
                  isTrash={isTrash}
                  retentionDays={settings.trashRetentionDays}
                  onSelect={() => openNote(n.id)}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmEmpty}
        title="Empty Trash?"
        description="All notes in Recently Deleted will be permanently removed. This cannot be undone."
        confirmLabel="Empty Trash"
        destructive
        onConfirm={emptyTrash}
        onClose={() => setConfirmEmpty(false)}
      />
    </div>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <motion.p
      layout
      className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-faint"
    >
      {children}
    </motion.p>
  );
}
