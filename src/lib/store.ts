"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { nanoid } from "nanoid";
import type {
  Folder,
  ID,
  Note,
  Settings,
  Tag,
  ViewKind,
} from "./types";
import { deriveTitle, htmlToText } from "./utils";

interface AppState {
  notes: Note[];
  folders: Folder[];
  tags: Tag[];
  settings: Settings;

  // ephemeral (not persisted in a meaningful way, but kept here for simplicity)
  activeNoteId: ID | null;
  view: ViewKind;
  search: string;

  // note actions
  createNote: (partial?: Partial<Note>) => ID;
  updateNoteContent: (id: ID, content: string) => void;
  patchNote: (id: ID, patch: Partial<Note>) => void;
  trashNote: (id: ID) => void;
  restoreNote: (id: ID) => void;
  deleteForever: (id: ID) => void;
  emptyTrash: () => void;
  togglePin: (id: ID) => void;
  toggleFavorite: (id: ID) => void;
  moveToFolder: (id: ID, folderId: ID | null) => void;
  toggleNoteTag: (id: ID, tagId: ID) => void;
  reorderNotes: (orderedIds: ID[]) => void;

  // folder actions
  createFolder: (name: string, emoji?: string) => ID;
  renameFolder: (id: ID, name: string, emoji?: string) => void;
  deleteFolder: (id: ID) => void;
  reorderFolders: (orderedIds: ID[]) => void;

  // tag actions
  createTag: (name: string, color?: Tag["color"]) => ID;
  deleteTag: (id: ID) => void;

  // settings / ui
  setSettings: (patch: Partial<Settings>) => void;
  setActiveNote: (id: ID | null) => void;
  setView: (view: ViewKind) => void;
  setSearch: (q: string) => void;

  resetAll: () => void;
}

const now = () => Date.now();

function makeNote(partial?: Partial<Note>): Note {
  const ts = now();
  return {
    id: nanoid(8),
    title: "",
    content: "",
    plainText: "",
    folderId: null,
    tagIds: [],
    pinned: false,
    favorite: false,
    trashed: false,
    trashedAt: null,
    order: ts,
    createdAt: ts,
    updatedAt: ts,
    ...partial,
  };
}

const defaultSettings: Settings = {
  theme: "system",
  accent: "amber",
  sortBy: "updated",
  sidebarCollapsed: false,
  fontScale: 1,
  onboarded: false,
  showWordCount: true,
  trashRetentionDays: 30,
};

/** Seed content shown after onboarding so the app never feels empty. */
function seed(): Pick<AppState, "notes" | "folders" | "tags"> {
  const ts = now();
  const fPersonal: Folder = {
    id: nanoid(8),
    name: "Personal",
    emoji: "🏠",
    order: 0,
    createdAt: ts,
  };
  const fWork: Folder = {
    id: nanoid(8),
    name: "Work",
    emoji: "💼",
    order: 1,
    createdAt: ts,
  };
  const tIdea: Tag = {
    id: nanoid(8),
    name: "ideas",
    color: "purple",
    createdAt: ts,
  };
  const tTodo: Tag = {
    id: nanoid(8),
    name: "todo",
    color: "green",
    createdAt: ts,
  };

  const welcomeHtml = `<h1>Welcome to Notes ✨</h1><p>A calm, beautiful place to think. Here are a few things to try:</p><ul data-type="checklist"><li data-checked="true">Create a note with the <b>＋</b> button or <b>⌘N</b></li><li data-checked="false">Press <b>⌘K</b> to open the command palette</li><li data-checked="false">Pin, favorite, and organize with folders &amp; tags</li><li data-checked="false">Toggle dark mode and pick an accent color in Settings</li></ul><p>Everything you write is saved automatically to this device.</p>`;

  const ideasHtml = `<h2>Product ideas 💡</h2><p>A running list of things worth building.</p><ul><li>A focus timer that blends into the editor</li><li>Daily reflection prompts</li><li>Beautiful share cards for notes</li></ul><blockquote>Simplicity is the ultimate sophistication.</blockquote>`;

  const groceriesHtml = `<h2>Weekend plan</h2><ul data-type="checklist"><li data-checked="false">Morning run &amp; coffee</li><li data-checked="false">Finish reading current book</li><li data-checked="true">Call family</li><li data-checked="false">Plan next week</li></ul>`;

  const notes: Note[] = [
    makeNote({
      content: welcomeHtml,
      plainText: htmlToText(welcomeHtml),
      title: deriveTitle(htmlToText(welcomeHtml)),
      folderId: fPersonal.id,
      pinned: true,
      order: ts + 3,
      createdAt: ts + 3,
      updatedAt: ts + 3,
    }),
    makeNote({
      content: ideasHtml,
      plainText: htmlToText(ideasHtml),
      title: deriveTitle(htmlToText(ideasHtml)),
      folderId: fWork.id,
      favorite: true,
      tagIds: [tIdea.id],
      order: ts + 2,
      createdAt: ts + 2,
      updatedAt: ts + 2,
    }),
    makeNote({
      content: groceriesHtml,
      plainText: htmlToText(groceriesHtml),
      title: deriveTitle(htmlToText(groceriesHtml)),
      folderId: fPersonal.id,
      tagIds: [tTodo.id],
      order: ts + 1,
      createdAt: ts + 1,
      updatedAt: ts + 1,
    }),
  ];

  return { notes, folders: [fPersonal, fWork], tags: [tIdea, tTodo] };
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      notes: [],
      folders: [],
      tags: [],
      settings: defaultSettings,
      activeNoteId: null,
      view: { type: "all" },
      search: "",

      createNote: (partial) => {
        const view = get().view;
        const base: Partial<Note> = {};
        if (view.type === "folder") base.folderId = view.id;
        if (view.type === "tag") base.tagIds = [view.id];
        if (view.type === "favorites") base.favorite = true;
        const note = makeNote({ ...base, ...partial });
        set((s) => ({
          notes: [note, ...s.notes],
          activeNoteId: note.id,
        }));
        return note.id;
      },

      updateNoteContent: (id, content) => {
        const plainText = htmlToText(content);
        const title = deriveTitle(plainText);
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? { ...n, content, plainText, title, updatedAt: now() }
              : n,
          ),
        }));
      },

      patchNote: (id, patch) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, ...patch, updatedAt: now() } : n,
          ),
        })),

      trashNote: (id) => {
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? { ...n, trashed: true, trashedAt: now(), pinned: false }
              : n,
          ),
          activeNoteId: s.activeNoteId === id ? null : s.activeNoteId,
        }));
      },

      restoreNote: (id) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? { ...n, trashed: false, trashedAt: null, updatedAt: now() }
              : n,
          ),
        })),

      deleteForever: (id) =>
        set((s) => ({
          notes: s.notes.filter((n) => n.id !== id),
          activeNoteId: s.activeNoteId === id ? null : s.activeNoteId,
        })),

      emptyTrash: () =>
        set((s) => ({ notes: s.notes.filter((n) => !n.trashed) })),

      togglePin: (id) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, pinned: !n.pinned, updatedAt: now() } : n,
          ),
        })),

      toggleFavorite: (id) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? { ...n, favorite: !n.favorite, updatedAt: now() }
              : n,
          ),
        })),

      moveToFolder: (id, folderId) =>
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, folderId, updatedAt: now() } : n,
          ),
        })),

      toggleNoteTag: (id, tagId) =>
        set((s) => ({
          notes: s.notes.map((n) => {
            if (n.id !== id) return n;
            const has = n.tagIds.includes(tagId);
            return {
              ...n,
              tagIds: has
                ? n.tagIds.filter((t) => t !== tagId)
                : [...n.tagIds, tagId],
              updatedAt: now(),
            };
          }),
        })),

      reorderNotes: (orderedIds) =>
        set((s) => {
          const orderMap = new Map(orderedIds.map((id, i) => [id, i]));
          return {
            notes: s.notes.map((n) =>
              orderMap.has(n.id)
                ? { ...n, order: -(orderMap.get(n.id) ?? 0) }
                : n,
            ),
          };
        }),

      createFolder: (name, emoji = "📁") => {
        const folder: Folder = {
          id: nanoid(8),
          name: name.trim() || "New Folder",
          emoji,
          order: get().folders.length,
          createdAt: now(),
        };
        set((s) => ({ folders: [...s.folders, folder] }));
        return folder.id;
      },

      renameFolder: (id, name, emoji) =>
        set((s) => ({
          folders: s.folders.map((f) =>
            f.id === id
              ? { ...f, name: name.trim() || f.name, emoji: emoji ?? f.emoji }
              : f,
          ),
        })),

      deleteFolder: (id) =>
        set((s) => ({
          folders: s.folders.filter((f) => f.id !== id),
          notes: s.notes.map((n) =>
            n.folderId === id ? { ...n, folderId: null } : n,
          ),
          view: s.view.type === "folder" && s.view.id === id
            ? { type: "all" }
            : s.view,
        })),

      reorderFolders: (orderedIds) =>
        set((s) => {
          const orderMap = new Map(orderedIds.map((id, i) => [id, i]));
          return {
            folders: s.folders
              .map((f) => ({ ...f, order: orderMap.get(f.id) ?? f.order }))
              .sort((a, b) => a.order - b.order),
          };
        }),

      createTag: (name, color = "blue") => {
        const clean = name.trim().replace(/^#/, "").toLowerCase();
        const existing = get().tags.find((t) => t.name === clean);
        if (existing) return existing.id;
        const tag: Tag = {
          id: nanoid(8),
          name: clean || "tag",
          color,
          createdAt: now(),
        };
        set((s) => ({ tags: [...s.tags, tag] }));
        return tag.id;
      },

      deleteTag: (id) =>
        set((s) => ({
          tags: s.tags.filter((t) => t.id !== id),
          notes: s.notes.map((n) => ({
            ...n,
            tagIds: n.tagIds.filter((t) => t !== id),
          })),
          view: s.view.type === "tag" && s.view.id === id
            ? { type: "all" }
            : s.view,
        })),

      setSettings: (patch) =>
        set((s) => ({ settings: { ...s.settings, ...patch } })),

      setActiveNote: (id) => set({ activeNoteId: id }),
      setView: (view) => set({ view, activeNoteId: null }),
      setSearch: (q) => set({ search: q }),

      resetAll: () => {
        const s = seed();
        set({
          ...s,
          settings: { ...defaultSettings, onboarded: true },
          activeNoteId: null,
          view: { type: "all" },
          search: "",
        });
      },
    }),
    {
      name: "notes-app:v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        notes: s.notes,
        folders: s.folders,
        tags: s.tags,
        settings: s.settings,
      }),
    },
  ),
);

/** Seed first-run content. Called after onboarding completes. */
export function seedWorkspace() {
  const data = seed();
  useStore.setState({
    ...data,
    activeNoteId: null,
    view: { type: "all" },
  });
}
