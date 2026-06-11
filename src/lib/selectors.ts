import type { Note, Settings, SortBy, ViewKind } from "./types";

const RECENT_DAYS = 7;

export function matchesView(note: Note, view: ViewKind): boolean {
  if (view.type === "trash") return note.trashed;
  if (note.trashed) return false;
  switch (view.type) {
    case "all":
      return true;
    case "recent":
      return Date.now() - note.updatedAt < RECENT_DAYS * 86400000;
    case "favorites":
      return note.favorite;
    case "pinned":
      return note.pinned;
    case "folder":
      return note.folderId === view.id;
    case "tag":
      return note.tagIds.includes(view.id);
    default:
      return true;
  }
}

export function matchesSearch(note: Note, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    note.title.toLowerCase().includes(q) ||
    note.plainText.toLowerCase().includes(q)
  );
}

function sortNotes(notes: Note[], sortBy: SortBy): Note[] {
  const arr = [...notes];
  switch (sortBy) {
    case "created":
      return arr.sort((a, b) => b.createdAt - a.createdAt);
    case "title":
      return arr.sort((a, b) =>
        (a.title || "Untitled").localeCompare(b.title || "Untitled"),
      );
    case "manual":
      return arr.sort((a, b) => b.order - a.order);
    case "updated":
    default:
      return arr.sort((a, b) => b.updatedAt - a.updatedAt);
  }
}

/** Filtered + sorted notes for a view, with pinned notes floated to top. */
export function selectVisibleNotes(
  notes: Note[],
  view: ViewKind,
  search: string,
  settings: Settings,
): { pinned: Note[]; rest: Note[]; all: Note[] } {
  const filtered = notes.filter(
    (n) => matchesView(n, view) && matchesSearch(n, search),
  );

  if (view.type === "trash") {
    const sorted = [...filtered].sort(
      (a, b) => (b.trashedAt ?? 0) - (a.trashedAt ?? 0),
    );
    return { pinned: [], rest: sorted, all: sorted };
  }

  const sorted = sortNotes(filtered, settings.sortBy);
  const showPinnedSection = view.type !== "pinned" && settings.sortBy !== "manual";
  if (!showPinnedSection) {
    return { pinned: [], rest: sorted, all: sorted };
  }
  const pinned = sorted.filter((n) => n.pinned);
  const rest = sorted.filter((n) => !n.pinned);
  return { pinned, rest, all: [...pinned, ...rest] };
}

export function noteCountForView(notes: Note[], view: ViewKind): number {
  return notes.filter((n) => matchesView(n, view)).length;
}
