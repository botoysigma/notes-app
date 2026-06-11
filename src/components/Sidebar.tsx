"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  FileStack,
  Hash,
  Moon,
  MoreHorizontal,
  Pencil,
  Pin,
  Plus,
  Search,
  Settings,
  Star,
  Sun,
  Trash2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui-store";
import { noteCountForView } from "@/lib/selectors";
import type { ViewKind } from "@/lib/types";
import { ACCENT_HEX, cn, FOLDER_EMOJIS } from "@/lib/utils";
import { IconButton } from "./ui/IconButton";
import { Popover } from "./ui/Popover";
import { ConfirmDialog } from "./ui/ConfirmDialog";

function sameView(a: ViewKind, b: ViewKind): boolean {
  if (a.type !== b.type) return false;
  if ((a.type === "folder" || a.type === "tag") && (b.type === "folder" || b.type === "tag")) {
    return a.id === b.id;
  }
  return true;
}

export function Sidebar() {
  const notes = useStore((s) => s.notes);
  const folders = useStore((s) => s.folders);
  const tags = useStore((s) => s.tags);
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);
  const theme = useStore((s) => s.settings.theme);
  const setSettings = useStore((s) => s.setSettings);
  const createFolder = useStore((s) => s.createFolder);
  const renameFolder = useStore((s) => s.renameFolder);
  const deleteFolder = useStore((s) => s.deleteFolder);
  const deleteTag = useStore((s) => s.deleteTag);
  const moveToFolder = useStore((s) => s.moveToFolder);
  const toggleNoteTag = useStore((s) => s.toggleNoteTag);

  const draggingNoteId = useUI((s) => s.draggingNoteId);
  const setDraggingNote = useUI((s) => s.setDraggingNote);
  const setMobilePane = useUI((s) => s.setMobilePane);
  const setSettingsOpen = useUI((s) => s.setSettingsOpen);
  const toggleCommand = useUI((s) => s.toggleCommand);

  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [addingFolder, setAddingFolder] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [confirmDeleteFolder, setConfirmDeleteFolder] = useState<string | null>(
    null,
  );

  const isDark =
    theme === "dark" ||
    (theme === "system" &&
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches);

  const select = (v: ViewKind) => {
    setView(v);
    setMobilePane("list");
  };

  const navItems: {
    view: ViewKind;
    label: string;
    icon: typeof FileStack;
  }[] = [
    { view: { type: "all" }, label: "All Notes", icon: FileStack },
    { view: { type: "recent" }, label: "Recently Edited", icon: Clock },
    { view: { type: "favorites" }, label: "Favorites", icon: Star },
    { view: { type: "pinned" }, label: "Pinned", icon: Pin },
  ];

  return (
    <div className="flex h-full flex-col bg-surface-2/60">
      {/* Brand */}
      <div className="flex items-center gap-2.5 px-4 pb-2 pt-4">
        <div className="flex size-8 items-center justify-center rounded-xl bg-accent text-white shadow-soft">
          <Pencil className="size-4" strokeWidth={2.5} />
        </div>
        <span className="text-[15px] font-bold tracking-tight">Notes</span>
      </div>

      {/* Quick search trigger */}
      <button
        onClick={toggleCommand}
        className="mx-3 mb-2 flex items-center gap-2 rounded-xl border border-border-soft bg-surface px-3 py-2 text-left text-sm text-ink-faint shadow-soft transition-colors hover:bg-elevated"
      >
        <Search className="size-4" />
        <span className="flex-1">Search…</span>
        <kbd className="rounded-md bg-ink/[0.06] px-1.5 py-0.5 text-[10px] font-medium">
          ⌘K
        </kbd>
      </button>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4 no-scrollbar">
        {navItems.map((item) => {
          const count = noteCountForView(notes, item.view);
          const active = sameView(view, item.view);
          return (
            <NavRow
              key={item.label}
              active={active}
              icon={<item.icon className="size-[18px]" />}
              label={item.label}
              count={count}
              onClick={() => select(item.view)}
            />
          );
        })}

        {/* Folders */}
        <SectionHeader
          label="Folders"
          onAdd={() => {
            setAddingFolder(true);
            setFolderName("");
          }}
        />
        <AnimatePresence initial={false}>
          {addingFolder && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={(e) => {
                e.preventDefault();
                if (folderName.trim()) {
                  const emoji =
                    FOLDER_EMOJIS[
                      Math.floor(Math.random() * FOLDER_EMOJIS.length)
                    ];
                  const id = createFolder(folderName, emoji);
                  select({ type: "folder", id });
                }
                setAddingFolder(false);
              }}
              className="overflow-hidden px-1"
            >
              <input
                autoFocus
                value={folderName}
                onChange={(e) => setFolderName(e.target.value)}
                onBlur={() => setAddingFolder(false)}
                placeholder="Folder name…"
                className="my-1 w-full rounded-xl bg-ink/[0.06] px-3 py-2 text-sm outline-none placeholder:text-ink-faint"
              />
            </motion.form>
          )}
        </AnimatePresence>
        {folders.map((f) => {
          const count = notes.filter(
            (n) => n.folderId === f.id && !n.trashed,
          ).length;
          const active = view.type === "folder" && view.id === f.id;
          const isDrop = dropTarget === `folder:${f.id}`;
          return (
            <div
              key={f.id}
              onDragOver={(e) => {
                if (draggingNoteId) {
                  e.preventDefault();
                  setDropTarget(`folder:${f.id}`);
                }
              }}
              onDragLeave={() => setDropTarget(null)}
              onDrop={(e) => {
                const id =
                  e.dataTransfer.getData("text/note") || draggingNoteId;
                if (id) moveToFolder(id, f.id);
                setDropTarget(null);
                setDraggingNote(null);
              }}
            >
              <NavRow
                active={active}
                dropping={isDrop}
                icon={<span className="text-base leading-none">{f.emoji}</span>}
                label={f.name}
                count={count}
                onClick={() => select({ type: "folder", id: f.id })}
                menu={
                  <Popover
                    align="end"
                    width={180}
                    trigger={({ toggle, ref }) => (
                      <button
                        ref={ref}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggle();
                        }}
                        className="rounded-lg p-1 text-ink-faint opacity-0 transition-opacity hover:bg-ink/10 hover:text-ink group-hover:opacity-100"
                      >
                        <MoreHorizontal className="size-4" />
                      </button>
                    )}
                  >
                    {(close) => (
                      <>
                        <FolderRename
                          name={f.name}
                          emoji={f.emoji}
                          onSave={(name, emoji) => {
                            renameFolder(f.id, name, emoji);
                            close();
                          }}
                        />
                        <button
                          onClick={() => {
                            close();
                            setConfirmDeleteFolder(f.id);
                          }}
                          className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-sm text-[#ff453a] transition-colors hover:bg-[#ff453a]/10"
                        >
                          <Trash2 className="size-4" /> Delete folder
                        </button>
                      </>
                    )}
                  </Popover>
                }
              />
            </div>
          );
        })}
        {folders.length === 0 && !addingFolder && (
          <p className="px-3 py-1.5 text-xs text-ink-faint">No folders yet</p>
        )}

        {/* Tags */}
        <SectionHeader label="Tags" />
        {tags.map((t) => {
          const count = notes.filter(
            (n) => n.tagIds.includes(t.id) && !n.trashed,
          ).length;
          const active = view.type === "tag" && view.id === t.id;
          const isDrop = dropTarget === `tag:${t.id}`;
          return (
            <div
              key={t.id}
              onDragOver={(e) => {
                if (draggingNoteId) {
                  e.preventDefault();
                  setDropTarget(`tag:${t.id}`);
                }
              }}
              onDragLeave={() => setDropTarget(null)}
              onDrop={(e) => {
                const id =
                  e.dataTransfer.getData("text/note") || draggingNoteId;
                const note = notes.find((n) => n.id === id);
                if (id && note && !note.tagIds.includes(t.id)) {
                  toggleNoteTag(id, t.id);
                }
                setDropTarget(null);
                setDraggingNote(null);
              }}
            >
              <NavRow
                active={active}
                dropping={isDrop}
                icon={
                  <Hash
                    className="size-[17px]"
                    style={{ color: ACCENT_HEX[t.color] }}
                  />
                }
                label={t.name}
                count={count}
                onClick={() => select({ type: "tag", id: t.id })}
                menu={
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteTag(t.id);
                    }}
                    className="rounded-lg p-1 text-ink-faint opacity-0 transition-opacity hover:bg-ink/10 hover:text-ink group-hover:opacity-100"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                }
              />
            </div>
          );
        })}
        {tags.length === 0 && (
          <p className="px-3 py-1.5 text-xs text-ink-faint">No tags yet</p>
        )}

        <div className="h-2" />
        <NavRow
          active={view.type === "trash"}
          icon={<Trash2 className="size-[18px]" />}
          label="Recently Deleted"
          count={notes.filter((n) => n.trashed).length}
          onClick={() => select({ type: "trash" })}
        />
      </nav>

      {/* Footer */}
      <div className="flex items-center gap-1 border-t border-border-soft px-3 py-2.5">
        <IconButton
          tooltip={isDark ? "Light mode" : "Dark mode"}
          onClick={() => setSettings({ theme: isDark ? "light" : "dark" })}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDark ? "moon" : "sun"}
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {isDark ? <Moon /> : <Sun />}
            </motion.span>
          </AnimatePresence>
        </IconButton>
        <IconButton tooltip="Settings" onClick={() => setSettingsOpen(true)}>
          <Settings />
        </IconButton>
        <span className="ml-auto px-2 text-[11px] text-ink-faint">
          {notes.filter((n) => !n.trashed).length} notes
        </span>
      </div>

      <ConfirmDialog
        open={confirmDeleteFolder !== null}
        title="Delete folder?"
        description="The folder will be removed. Notes inside it won't be deleted — they'll move to All Notes."
        confirmLabel="Delete"
        destructive
        onConfirm={() => {
          if (confirmDeleteFolder) deleteFolder(confirmDeleteFolder);
        }}
        onClose={() => setConfirmDeleteFolder(null)}
      />
    </div>
  );
}

function NavRow({
  active,
  dropping,
  icon,
  label,
  count,
  onClick,
  menu,
}: {
  active: boolean;
  dropping?: boolean;
  icon: React.ReactNode;
  label: string;
  count?: number;
  onClick: () => void;
  menu?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "group relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors duration-150",
        active ? "text-accent" : "text-ink-muted hover:bg-ink/[0.05] hover:text-ink",
        dropping && "ring-2 ring-accent ring-offset-1 ring-offset-canvas",
      )}
    >
      {active && (
        <motion.span
          layoutId="active-nav"
          className="absolute inset-0 -z-0 rounded-xl bg-accent-soft"
          transition={{ type: "spring", stiffness: 500, damping: 38 }}
        />
      )}
      <span className="relative z-10 flex-none">{icon}</span>
      <span className="relative z-10 flex-1 truncate">{label}</span>
      {menu ? (
        <span className="relative z-10">{menu}</span>
      ) : null}
      {count !== undefined && count > 0 && (
        <span
          className={cn(
            "relative z-10 flex-none text-xs tabular-nums",
            active ? "text-accent/70" : "text-ink-faint",
            menu && "group-hover:hidden",
          )}
        >
          {count}
        </span>
      )}
    </button>
  );
}

function SectionHeader({
  label,
  onAdd,
}: {
  label: string;
  onAdd?: () => void;
}) {
  return (
    <div className="flex items-center justify-between px-3 pb-1 pt-4">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
        {label}
      </span>
      {onAdd && (
        <button
          onClick={onAdd}
          className="rounded-md p-0.5 text-ink-faint transition-colors hover:bg-ink/10 hover:text-ink"
          aria-label={`Add ${label}`}
        >
          <Plus className="size-3.5" />
        </button>
      )}
    </div>
  );
}

function FolderRename({
  name,
  emoji,
  onSave,
}: {
  name: string;
  emoji: string;
  onSave: (name: string, emoji: string) => void;
}) {
  const [value, setValue] = useState(name);
  const [emo, setEmo] = useState(emoji);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave(value, emo);
      }}
      className="mb-1 px-1"
    >
      <div className="flex items-center gap-1">
        <Popover
          width={232}
          trigger={({ toggle, ref }) => (
            <button
              ref={ref}
              type="button"
              onClick={toggle}
              className="flex size-9 flex-none items-center justify-center rounded-xl bg-ink/[0.06] text-lg hover:bg-ink/10"
            >
              {emo}
            </button>
          )}
        >
          {(close) => (
            <div className="grid grid-cols-6 gap-1">
              {FOLDER_EMOJIS.map((e) => (
                <button
                  key={e}
                  type="button"
                  onClick={() => {
                    setEmo(e);
                    close();
                  }}
                  className="flex size-8 items-center justify-center rounded-lg text-lg hover:bg-ink/10"
                >
                  {e}
                </button>
              ))}
            </div>
          )}
        </Popover>
        <input
          autoFocus
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full rounded-xl bg-ink/[0.06] px-2.5 py-2 text-sm outline-none"
        />
      </div>
    </form>
  );
}
