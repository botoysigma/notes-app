"use client";

import { X } from "lucide-react";
import { useUI } from "@/lib/ui-store";
import { Modal } from "./ui/Modal";

const GROUPS: { title: string; items: [string, string][] }[] = [
  {
    title: "General",
    items: [
      ["Command palette", "⌘ K"],
      ["New note", "⌘ N"],
      ["Search notes", "⌘ F"],
      ["Keyboard shortcuts", "⌘ /"],
    ],
  },
  {
    title: "Editing",
    items: [
      ["Bold", "⌘ B"],
      ["Italic", "⌘ I"],
      ["Underline", "⌘ U"],
      ["Indent / Outdent", "Tab"],
    ],
  },
  {
    title: "Workspace",
    items: [
      ["Focus mode", "⌘ ."],
      ["Toggle sidebar", "⌘ \\"],
      ["Close / Exit", "Esc"],
    ],
  },
];

export function ShortcutsModal() {
  const open = useUI((s) => s.shortcutsOpen);
  const setOpen = useUI((s) => s.setShortcutsOpen);

  return (
    <Modal open={open} onClose={() => setOpen(false)} className="max-w-lg">
      <div className="flex items-center justify-between border-b border-border-soft px-6 py-4">
        <h2 className="text-lg font-bold tracking-tight">Keyboard Shortcuts</h2>
        <button
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-ink-faint transition-colors hover:bg-ink/[0.06] hover:text-ink"
        >
          <X className="size-5" />
        </button>
      </div>
      <div className="grid grid-cols-1 gap-6 px-6 py-6 sm:grid-cols-2">
        {GROUPS.map((g) => (
          <div key={g.title} className="space-y-2.5">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
              {g.title}
            </h3>
            {g.items.map(([label, keys]) => (
              <div
                key={label}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-ink-muted">{label}</span>
                <kbd className="rounded-lg border border-border-soft bg-surface-2 px-2 py-0.5 font-sans text-xs font-medium text-ink">
                  {keys}
                </kbd>
              </div>
            ))}
          </div>
        ))}
      </div>
    </Modal>
  );
}
