# Notes

A premium, Apple-inspired notes app — clean, minimal, fast, and delightful. Built with Next.js 15, TypeScript, Tailwind CSS, Framer Motion, and local-first persistence.

## Features

- **Rich text editor** — headings, bold/italic/underline/strikethrough, lists, checklists, and quotes
- **Auto-save** — everything you type is saved automatically to your device
- **Instant search** — search across titles and content with live highlighting
- **Command palette** — press <kbd>⌘K</kbd> / <kbd>Ctrl K</kbd> for Spotlight-style search and actions
- **Organization** — folders, tags, pin, and favorite; drag notes onto folders/tags to organize
- **Smart views** — All Notes, Recently Edited, Favorites, Pinned, and Recently Deleted
- **Focus mode** — a distraction-free writing surface (<kbd>⌘.</kbd>)
- **Word & character count** with reading time
- **Light / dark / system themes** with six accent colors
- **Beautiful onboarding**, empty states, and skeleton loading states
- **Responsive** — three-pane on desktop, single-pane navigation on mobile
- **Keyboard-first** — shortcuts for nearly everything (<kbd>⌘/</kbd> to view them)

## Keyboard shortcuts

| Action | Shortcut |
| --- | --- |
| Command palette | <kbd>⌘K</kbd> |
| New note | <kbd>⌘N</kbd> |
| Search | <kbd>⌘F</kbd> |
| Focus mode | <kbd>⌘.</kbd> |
| Toggle sidebar | <kbd>⌘\\</kbd> |
| Keyboard shortcuts | <kbd>⌘/</kbd> |

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [Zustand](https://github.com/pmndrs/zustand) with `persist` (localStorage)
- [lucide-react](https://lucide.dev/) icons

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

```bash
npm run dev     # start the dev server
npm run build   # production build
npm run start   # serve the production build
npm run lint    # run eslint
```

## Architecture

```
src/
├── app/                 # Next.js app router (layout, page, global styles)
├── components/          # UI — AppShell, Sidebar, NoteList, Editor, modals…
│   ├── editor/          # Rich text editor + formatting toolbar
│   └── ui/              # Reusable primitives (Modal, Popover, Tooltip…)
├── hooks/               # useHydrated, useTheme, useShortcuts
└── lib/                 # store (zustand), selectors, types, utils
```

All data lives in `localStorage` under the `notes-app:v1` key — no backend required.
