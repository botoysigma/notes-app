"use client";

export function NoteListSkeleton() {
  return (
    <div className="space-y-1 px-2 py-2">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="rounded-2xl px-3.5 py-3">
          <div className="skeleton h-3.5 w-2/3 rounded-md" />
          <div className="skeleton mt-2 h-3 w-full rounded-md" />
          <div className="skeleton mt-1.5 h-3 w-4/5 rounded-md" />
          <div className="skeleton mt-2.5 h-2.5 w-16 rounded-md" />
        </div>
      ))}
    </div>
  );
}

export function SidebarSkeleton() {
  return (
    <div className="space-y-2 p-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="skeleton h-9 w-full rounded-xl" />
      ))}
      <div className="h-3" />
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="skeleton h-8 w-full rounded-xl" />
      ))}
    </div>
  );
}

export function EditorSkeleton() {
  return (
    <div className="mx-auto w-full max-w-2xl px-10 pt-10">
      <div className="skeleton h-8 w-1/2 rounded-lg" />
      <div className="mt-6 space-y-3">
        <div className="skeleton h-4 w-full rounded-md" />
        <div className="skeleton h-4 w-11/12 rounded-md" />
        <div className="skeleton h-4 w-full rounded-md" />
        <div className="skeleton h-4 w-3/4 rounded-md" />
      </div>
    </div>
  );
}
