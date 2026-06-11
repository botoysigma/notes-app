export type ID = string;

export type ThemeMode = "light" | "dark" | "system";

export type SortBy = "updated" | "created" | "title" | "manual";

export type AccentColor =
  | "amber"
  | "blue"
  | "purple"
  | "pink"
  | "green"
  | "red";

export interface Note {
  id: ID;
  title: string;
  /** Rich text HTML produced by the editor */
  content: string;
  /** Derived plain text used for search, previews and counts */
  plainText: string;
  folderId: ID | null;
  tagIds: ID[];
  pinned: boolean;
  favorite: boolean;
  trashed: boolean;
  trashedAt: number | null;
  order: number;
  createdAt: number;
  updatedAt: number;
}

export interface Folder {
  id: ID;
  name: string;
  emoji: string;
  order: number;
  createdAt: number;
}

export interface Tag {
  id: ID;
  name: string;
  color: AccentColor;
  createdAt: number;
}

export type ViewKind =
  | { type: "all" }
  | { type: "recent" }
  | { type: "favorites" }
  | { type: "pinned" }
  | { type: "trash" }
  | { type: "folder"; id: ID }
  | { type: "tag"; id: ID };

export interface Settings {
  theme: ThemeMode;
  accent: AccentColor;
  sortBy: SortBy;
  sidebarCollapsed: boolean;
  fontScale: number;
  onboarded: boolean;
  showWordCount: boolean;
  trashRetentionDays: number;
}
