"use client";

import { memo } from "react";
import { motion } from "framer-motion";
import { Pin, Star } from "lucide-react";
import type { Note, Tag } from "@/lib/types";
import {
  ACCENT_HEX,
  cn,
  daysUntil,
  formatRelativeTime,
  highlightMatch,
  previewText,
} from "@/lib/utils";
import { useUI } from "@/lib/ui-store";

interface NoteListItemProps {
  note: Note;
  tags: Tag[];
  active: boolean;
  search: string;
  isTrash?: boolean;
  retentionDays: number;
  onSelect: () => void;
  draggable?: boolean;
}

function NoteListItemBase({
  note,
  tags,
  active,
  search,
  isTrash,
  retentionDays,
  onSelect,
  draggable = true,
}: NoteListItemProps) {
  const setDraggingNote = useUI((s) => s.setDraggingNote);
  const title = note.title || "New Note";
  const preview = previewText(note.plainText, note.title);
  const noteTags = tags.filter((t) => note.tagIds.includes(t.id));

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 500, damping: 38 }}
    >
      <button
        onClick={onSelect}
        draggable={draggable && !isTrash}
        onDragStart={(e) => {
          e.dataTransfer.setData("text/note", note.id);
          e.dataTransfer.effectAllowed = "move";
          setDraggingNote(note.id);
        }}
        onDragEnd={() => setDraggingNote(null)}
        className={cn(
          "group relative w-full overflow-hidden rounded-2xl border border-transparent px-3.5 py-3 text-left transition-all duration-200 active:scale-[0.99]",
          active
            ? "border-border-soft bg-elevated shadow-soft"
            : "hover:bg-ink/[0.04]",
        )}
      >
        {active && (
          <motion.span
            layoutId="active-note-rail"
            className="absolute inset-y-2 left-0 w-[3px] rounded-full bg-accent"
            transition={{ type: "spring", stiffness: 500, damping: 40 }}
          />
        )}
        <div className="flex items-start justify-between gap-2">
          <h3
            className="line-clamp-1 text-[15px] font-semibold tracking-tight text-ink"
            dangerouslySetInnerHTML={{ __html: highlightMatch(title, search) }}
          />
          <div className="mt-0.5 flex flex-none items-center gap-1 text-ink-faint">
            {note.favorite && (
              <Star className="size-3.5 fill-current text-accent" />
            )}
            {note.pinned && (
              <Pin className="size-3.5 fill-current text-accent" />
            )}
          </div>
        </div>

        <p
          className="mt-0.5 line-clamp-2 text-[13px] leading-snug text-ink-muted"
          dangerouslySetInnerHTML={{ __html: highlightMatch(preview, search) }}
        />

        <div className="mt-2 flex items-center gap-2">
          <span className="text-[11px] font-medium text-ink-faint">
            {isTrash && note.trashedAt
              ? `${daysUntil(note.trashedAt, retentionDays)}d left`
              : formatRelativeTime(note.updatedAt)}
          </span>
          {noteTags.slice(0, 3).map((t) => (
            <span
              key={t.id}
              className="size-2 rounded-full"
              style={{ backgroundColor: ACCENT_HEX[t.color] }}
              title={t.name}
            />
          ))}
        </div>
      </button>
    </motion.div>
  );
}

export const NoteListItem = memo(NoteListItemBase);
