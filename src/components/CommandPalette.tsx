"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  CornerDownLeft,
  FileStack,
  FileText,
  Moon,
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
import type { ViewKind } from "@/lib/types";
import { cn, previewText } from "@/lib/utils";
import { Modal } from "./ui/Modal";

interface Command {
  id: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  keywords?: string;
  run: () => void;
}

export function CommandPalette() {
  const open = useUI((s) => s.commandOpen);
  const setOpen = useUI((s) => s.setCommandOpen);
  const setMobilePane = useUI((s) => s.setMobilePane);
  const setSettingsOpen = useUI((s) => s.setSettingsOpen);
  const toggleFocusMode = useUI((s) => s.toggleFocusMode);

  const notes = useStore((s) => s.notes);
  const setView = useStore((s) => s.setView);
  const setActiveNote = useStore((s) => s.setActiveNote);
  const createNote = useStore((s) => s.createNote);
  const setSettings = useStore((s) => s.setSettings);
  const theme = useStore((s) => s.settings.theme);

  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
    }
  }, [open]);

  const close = () => setOpen(false);

  const goView = (v: ViewKind) => {
    setView(v);
    setMobilePane("list");
    close();
  };

  const commands: Command[] = useMemo(() => {
    const isDark = theme === "dark";
    return [
      {
        id: "new",
        label: "Create new note",
        hint: "⌘N",
        icon: <Plus className="size-[18px]" />,
        keywords: "add create compose write",
        run: () => {
          const id = createNote();
          setActiveNote(id);
          setMobilePane("editor");
          close();
        },
      },
      {
        id: "all",
        label: "Go to All Notes",
        icon: <FileStack className="size-[18px]" />,
        run: () => goView({ type: "all" }),
      },
      {
        id: "recent",
        label: "Go to Recently Edited",
        icon: <Clock className="size-[18px]" />,
        run: () => goView({ type: "recent" }),
      },
      {
        id: "fav",
        label: "Go to Favorites",
        icon: <Star className="size-[18px]" />,
        run: () => goView({ type: "favorites" }),
      },
      {
        id: "pin",
        label: "Go to Pinned",
        icon: <Pin className="size-[18px]" />,
        run: () => goView({ type: "pinned" }),
      },
      {
        id: "trash",
        label: "Go to Recently Deleted",
        icon: <Trash2 className="size-[18px]" />,
        run: () => goView({ type: "trash" }),
      },
      {
        id: "theme",
        label: isDark ? "Switch to Light mode" : "Switch to Dark mode",
        icon: isDark ? (
          <Sun className="size-[18px]" />
        ) : (
          <Moon className="size-[18px]" />
        ),
        keywords: "theme dark light appearance",
        run: () => {
          setSettings({ theme: isDark ? "light" : "dark" });
          close();
        },
      },
      {
        id: "focus",
        label: "Toggle Focus mode",
        hint: "⌘.",
        icon: <FileText className="size-[18px]" />,
        run: () => {
          toggleFocusMode();
          close();
        },
      },
      {
        id: "settings",
        label: "Open Settings",
        icon: <Settings className="size-[18px]" />,
        run: () => {
          setSettingsOpen(true);
          close();
        },
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme]);

  const q = query.trim().toLowerCase();

  const filteredCommands = useMemo(
    () =>
      q
        ? commands.filter((c) =>
            `${c.label} ${c.keywords ?? ""}`.toLowerCase().includes(q),
          )
        : commands,
    [commands, q],
  );

  const noteResults = useMemo(() => {
    if (!q) return [];
    return notes
      .filter(
        (n) =>
          !n.trashed &&
          (n.title.toLowerCase().includes(q) ||
            n.plainText.toLowerCase().includes(q)),
      )
      .slice(0, 6);
  }, [notes, q]);

  type Row =
    | { kind: "command"; cmd: Command }
    | { kind: "note"; id: string };

  const rows: Row[] = useMemo(
    () => [
      ...filteredCommands.map((cmd) => ({ kind: "command" as const, cmd })),
      ...noteResults.map((n) => ({ kind: "note" as const, id: n.id })),
    ],
    [filteredCommands, noteResults],
  );

  useEffect(() => {
    setIndex(0);
  }, [query]);

  const runRow = (row: Row) => {
    if (row.kind === "command") row.cmd.run();
    else {
      setActiveNote(row.id);
      setMobilePane("editor");
      close();
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, rows.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const row = rows[index];
      if (row) runRow(row);
    }
  };

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${index}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [index]);

  return (
    <Modal open={open} onClose={close} align="top" className="max-w-xl">
      <div className="flex items-center gap-3 border-b border-border-soft px-4 py-3.5">
        <Search className="size-5 flex-none text-ink-faint" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search notes or type a command…"
          className="w-full bg-transparent text-[15px] outline-none placeholder:text-ink-faint"
        />
        <kbd className="flex-none rounded-md bg-ink/[0.06] px-1.5 py-0.5 text-[11px] text-ink-faint">
          ESC
        </kbd>
      </div>

      <div ref={listRef} className="max-h-[52vh] overflow-y-auto p-2">
        {rows.length === 0 && (
          <div className="px-3 py-10 text-center text-sm text-ink-faint">
            No results for “{query}”
          </div>
        )}

        {filteredCommands.length > 0 && (
          <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
            Actions
          </p>
        )}
        {filteredCommands.map((cmd, i) => (
          <Row
            key={cmd.id}
            idx={i}
            active={index === i}
            onHover={() => setIndex(i)}
            onClick={() => runRow({ kind: "command", cmd })}
            icon={cmd.icon}
            label={cmd.label}
            hint={cmd.hint}
          />
        ))}

        {noteResults.length > 0 && (
          <p className="px-3 pb-1 pt-3 text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
            Notes
          </p>
        )}
        {noteResults.map((n, i) => {
          const idx = filteredCommands.length + i;
          return (
            <Row
              key={n.id}
              idx={idx}
              active={index === idx}
              onHover={() => setIndex(idx)}
              onClick={() => runRow({ kind: "note", id: n.id })}
              icon={<FileText className="size-[18px]" />}
              label={n.title || "New Note"}
              sub={previewText(n.plainText, n.title)}
            />
          );
        })}
      </div>

      <div className="flex items-center gap-4 border-t border-border-soft px-4 py-2.5 text-[11px] text-ink-faint">
        <span className="flex items-center gap-1">
          <CornerDownLeft className="size-3" /> to select
        </span>
        <span className="flex items-center gap-1">
          <ArrowRight className="size-3 rotate-90" /> to navigate
        </span>
      </div>
    </Modal>
  );
}

function Row({
  idx,
  active,
  icon,
  label,
  sub,
  hint,
  onHover,
  onClick,
}: {
  idx: number;
  active: boolean;
  icon: React.ReactNode;
  label: string;
  sub?: string;
  hint?: string;
  onHover: () => void;
  onClick: () => void;
}) {
  return (
    <button
      data-idx={idx}
      onMouseMove={onHover}
      onClick={onClick}
      className={cn(
        "relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors",
        active ? "text-ink" : "text-ink-muted",
      )}
    >
      {active && (
        <motion.span
          layoutId="cmd-active"
          className="absolute inset-0 -z-0 rounded-xl bg-ink/[0.06]"
          transition={{ type: "spring", stiffness: 600, damping: 40 }}
        />
      )}
      <span className="relative z-10 flex-none text-ink-muted">{icon}</span>
      <span className="relative z-10 flex-1 truncate">
        <span className="block truncate text-sm font-medium text-ink">
          {label}
        </span>
        {sub && (
          <span className="block truncate text-xs text-ink-faint">{sub}</span>
        )}
      </span>
      {hint && (
        <kbd className="relative z-10 flex-none rounded-md bg-ink/[0.06] px-1.5 py-0.5 text-[11px] text-ink-faint">
          {hint}
        </kbd>
      )}
    </button>
  );
}
