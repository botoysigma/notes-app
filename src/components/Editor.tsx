"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  FolderInput,
  Maximize2,
  MoreHorizontal,
  Pin,
  Plus,
  RotateCcw,
  Star,
  Tag as TagIcon,
  Trash2,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui-store";
import type { Note } from "@/lib/types";
import {
  cn,
  countWords,
  formatFullDate,
  readingTime,
} from "@/lib/utils";
import { RichTextEditor } from "./editor/RichTextEditor";
import { IconButton } from "./ui/IconButton";
import { Popover } from "./ui/Popover";
import { TagPill } from "./TagPill";
import { ConfirmDialog } from "./ui/ConfirmDialog";

export function Editor({ note }: { note: Note }) {
  const updateNoteContent = useStore((s) => s.updateNoteContent);
  const togglePin = useStore((s) => s.togglePin);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const trashNote = useStore((s) => s.trashNote);
  const restoreNote = useStore((s) => s.restoreNote);
  const deleteForever = useStore((s) => s.deleteForever);
  const moveToFolder = useStore((s) => s.moveToFolder);
  const toggleNoteTag = useStore((s) => s.toggleNoteTag);
  const createTag = useStore((s) => s.createTag);
  const folders = useStore((s) => s.folders);
  const tags = useStore((s) => s.tags);
  const showWordCount = useStore((s) => s.settings.showWordCount);
  const setActiveNote = useStore((s) => s.setActiveNote);

  const focusMode = useUI((s) => s.focusMode);
  const toggleFocusMode = useUI((s) => s.toggleFocusMode);
  const setMobilePane = useUI((s) => s.setMobilePane);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [tagInput, setTagInput] = useState("");

  const words = useMemo(() => countWords(note.plainText), [note.plainText]);
  const chars = note.plainText.length;
  const noteTags = useMemo(
    () => tags.filter((t) => note.tagIds.includes(t.id)),
    [tags, note.tagIds],
  );
  const folder = folders.find((f) => f.id === note.folderId);

  if (note.trashed) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border-soft px-4 py-3 lg:px-8">
          <span className="text-sm font-medium text-ink-muted">
            In Recently Deleted
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => restoreNote(note.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-accent px-3 py-1.5 text-sm font-semibold text-white shadow-soft transition-transform hover:brightness-105 active:scale-95"
            >
              <RotateCcw className="size-4" /> Restore
            </button>
            <IconButton
              tooltip="Delete forever"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 />
            </IconButton>
          </div>
        </div>
        <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-6 py-8 opacity-70 lg:px-10">
          <div
            className="prose-note"
            dangerouslySetInnerHTML={{ __html: note.content }}
          />
        </div>
        <ConfirmDialog
          open={confirmDelete}
          title="Delete note forever?"
          description="This note will be permanently deleted. This action cannot be undone."
          confirmLabel="Delete Forever"
          destructive
          onConfirm={() => deleteForever(note.id)}
          onClose={() => setConfirmDelete(false)}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div
        className={cn(
          "flex flex-none items-center gap-1 px-3 py-2.5 lg:px-6",
          focusMode && "opacity-0 transition-opacity hover:opacity-100",
        )}
      >
        <IconButton
          className="lg:hidden"
          tooltip="Back"
          onClick={() => setMobilePane("list")}
        >
          <ArrowLeft />
        </IconButton>

        <span className="ml-1 hidden text-xs font-medium text-ink-faint sm:block">
          {formatFullDate(note.updatedAt)}
        </span>

        <div className="ml-auto flex items-center gap-0.5">
          <IconButton
            tooltip={note.pinned ? "Unpin" : "Pin"}
            active={note.pinned}
            onClick={() => togglePin(note.id)}
          >
            <Pin className={note.pinned ? "fill-current" : ""} />
          </IconButton>
          <IconButton
            tooltip={note.favorite ? "Unfavorite" : "Favorite"}
            active={note.favorite}
            onClick={() => toggleFavorite(note.id)}
          >
            <Star className={note.favorite ? "fill-current" : ""} />
          </IconButton>

          {/* Move to folder */}
          <Popover
            align="end"
            trigger={({ toggle, ref }) => (
              <IconButton ref={ref} tooltip="Move to folder" onClick={toggle}>
                <FolderInput />
              </IconButton>
            )}
          >
            {(close) => (
              <div className="max-h-72 overflow-y-auto">
                <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                  Move to
                </p>
                <MenuRow
                  active={note.folderId === null}
                  onClick={() => {
                    moveToFolder(note.id, null);
                    close();
                  }}
                >
                  <span className="text-base">🗂️</span> No folder
                </MenuRow>
                {folders.map((f) => (
                  <MenuRow
                    key={f.id}
                    active={note.folderId === f.id}
                    onClick={() => {
                      moveToFolder(note.id, f.id);
                      close();
                    }}
                  >
                    <span className="text-base">{f.emoji}</span> {f.name}
                  </MenuRow>
                ))}
              </div>
            )}
          </Popover>

          {/* Tags */}
          <Popover
            align="end"
            width={260}
            trigger={({ toggle, ref }) => (
              <IconButton ref={ref} tooltip="Tags" onClick={toggle}>
                <TagIcon />
              </IconButton>
            )}
          >
            {() => (
              <div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!tagInput.trim()) return;
                    const id = createTag(tagInput);
                    if (!note.tagIds.includes(id)) toggleNoteTag(note.id, id);
                    setTagInput("");
                  }}
                  className="px-1 pb-1.5"
                >
                  <div className="flex items-center gap-1.5 rounded-xl bg-ink/[0.05] px-2.5 py-1.5">
                    <Plus className="size-4 text-ink-faint" />
                    <input
                      autoFocus
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      placeholder="Add a tag…"
                      className="w-full bg-transparent text-sm outline-none placeholder:text-ink-faint"
                    />
                  </div>
                </form>
                <div className="max-h-56 overflow-y-auto">
                  {tags.length === 0 && (
                    <p className="px-2 py-2 text-center text-xs text-ink-faint">
                      No tags yet
                    </p>
                  )}
                  {tags.map((t) => {
                    const on = note.tagIds.includes(t.id);
                    return (
                      <MenuRow
                        key={t.id}
                        active={on}
                        onClick={() => toggleNoteTag(note.id, t.id)}
                      >
                        <TagPill tag={t} size="sm" />
                        {on && <Check className="ml-auto size-4 text-accent" />}
                      </MenuRow>
                    );
                  })}
                </div>
              </div>
            )}
          </Popover>

          <IconButton
            tooltip={focusMode ? "Exit focus" : "Focus mode"}
            shortcut="⌘."
            active={focusMode}
            onClick={toggleFocusMode}
          >
            <Maximize2 />
          </IconButton>

          <Popover
            align="end"
            width={200}
            trigger={({ toggle, ref }) => (
              <IconButton ref={ref} tooltip="More" onClick={toggle}>
                <MoreHorizontal />
              </IconButton>
            )}
          >
            {(close) => (
              <MenuRow
                danger
                onClick={() => {
                  close();
                  setConfirmDelete(true);
                }}
              >
                <Trash2 className="size-4" /> Move to Trash
              </MenuRow>
            )}
          </Popover>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto">
        <div
          className={cn(
            "mx-auto w-full px-5 lg:px-10",
            focusMode ? "max-w-2xl pt-10" : "max-w-2xl pt-2",
          )}
        >
          {(folder || noteTags.length > 0) && !focusMode && (
            <div className="mb-3 flex flex-wrap items-center gap-1.5">
              {folder && (
                <span className="inline-flex items-center gap-1 rounded-full bg-ink/[0.05] px-2.5 py-1 text-xs font-medium text-ink-muted">
                  <span>{folder.emoji}</span> {folder.name}
                </span>
              )}
              {noteTags.map((t) => (
                <TagPill
                  key={t.id}
                  tag={t}
                  size="sm"
                  onRemove={() => toggleNoteTag(note.id, t.id)}
                />
              ))}
            </div>
          )}

          <RichTextEditor
            noteId={note.id}
            initialContent={note.content}
            onChange={(html) => updateNoteContent(note.id, html)}
          />
        </div>
      </div>

      {/* Footer / counts */}
      {showWordCount && !focusMode && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-none items-center justify-center gap-3 border-t border-border-soft px-4 py-2 text-xs text-ink-faint"
        >
          <span>{words} words</span>
          <span className="size-1 rounded-full bg-ink-faint/40" />
          <span>{chars} characters</span>
          <span className="size-1 rounded-full bg-ink-faint/40" />
          <span>{readingTime(words)}</span>
        </motion.div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Move to Trash?"
        description="You can restore this note from Recently Deleted within 30 days."
        confirmLabel="Move to Trash"
        destructive
        onConfirm={() => {
          trashNote(note.id);
          setActiveNote(null);
          setMobilePane("list");
        }}
        onClose={() => setConfirmDelete(false)}
      />
    </div>
  );
}

function MenuRow({
  children,
  onClick,
  active,
  danger,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  active?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition-colors hover:bg-ink/[0.06]",
        active && "bg-accent-soft text-accent hover:bg-accent-soft",
        danger && "text-[#ff453a] hover:bg-[#ff453a]/10",
      )}
    >
      {children}
    </button>
  );
}
