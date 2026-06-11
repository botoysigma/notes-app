"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Monitor, Moon, Sun, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { useUI } from "@/lib/ui-store";
import type { AccentColor, ThemeMode } from "@/lib/types";
import { ACCENT_HEX, cn } from "@/lib/utils";
import { Modal } from "./ui/Modal";
import { ConfirmDialog } from "./ui/ConfirmDialog";

const ACCENTS: AccentColor[] = [
  "amber",
  "blue",
  "purple",
  "pink",
  "green",
  "red",
];

const THEMES: { value: ThemeMode; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
];

export function SettingsModal() {
  const open = useUI((s) => s.settingsOpen);
  const setOpen = useUI((s) => s.setSettingsOpen);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);
  const resetAll = useStore((s) => s.resetAll);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Modal open={open} onClose={() => setOpen(false)} className="max-w-lg">
      <div className="flex items-center justify-between border-b border-border-soft px-6 py-4">
        <h2 className="text-lg font-bold tracking-tight">Settings</h2>
        <button
          onClick={() => setOpen(false)}
          className="rounded-lg p-1.5 text-ink-faint transition-colors hover:bg-ink/[0.06] hover:text-ink"
        >
          <X className="size-5" />
        </button>
      </div>

      <div className="max-h-[70vh] space-y-7 overflow-y-auto px-6 py-6">
        {/* Appearance */}
        <Section title="Appearance">
          <Field label="Theme">
            <div className="grid grid-cols-3 gap-2">
              {THEMES.map((t) => {
                const active = settings.theme === t.value;
                return (
                  <button
                    key={t.value}
                    onClick={() => setSettings({ theme: t.value })}
                    className={cn(
                      "relative flex flex-col items-center gap-1.5 rounded-2xl border px-3 py-3 text-xs font-medium transition-all",
                      active
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-border-soft text-ink-muted hover:bg-ink/[0.04]",
                    )}
                  >
                    <t.icon className="size-5" />
                    {t.label}
                  </button>
                );
              })}
            </div>
          </Field>

          <Field label="Accent color">
            <div className="flex gap-2.5">
              {ACCENTS.map((a) => (
                <button
                  key={a}
                  onClick={() => setSettings({ accent: a })}
                  className="relative flex size-9 items-center justify-center rounded-full transition-transform hover:scale-110"
                  style={{ background: ACCENT_HEX[a] }}
                  aria-label={a}
                >
                  {settings.accent === a && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-white"
                    >
                      <Check className="size-4" strokeWidth={3} />
                    </motion.span>
                  )}
                </button>
              ))}
            </div>
          </Field>

          <Field label={`Editor text size · ${Math.round(settings.fontScale * 100)}%`}>
            <input
              type="range"
              min={0.85}
              max={1.3}
              step={0.05}
              value={settings.fontScale}
              onChange={(e) =>
                setSettings({ fontScale: Number(e.target.value) })
              }
              className="w-full accent-[var(--accent)]"
            />
          </Field>
        </Section>

        {/* Editor */}
        <Section title="Editor">
          <Toggle
            label="Show word & character count"
            checked={settings.showWordCount}
            onChange={(v) => setSettings({ showWordCount: v })}
          />
        </Section>

        {/* Data */}
        <Section title="Data">
          <p className="text-sm text-ink-muted">
            Your notes are stored locally in this browser. Resetting restores the
            sample workspace and removes your notes.
          </p>
          <button
            onClick={() => setConfirmReset(true)}
            className="mt-1 rounded-xl border border-[#ff453a]/30 px-4 py-2 text-sm font-medium text-[#ff453a] transition-colors hover:bg-[#ff453a]/10"
          >
            Reset workspace
          </button>
        </Section>

        <p className="border-t border-border-soft pt-5 text-center text-xs text-ink-faint">
          Notes · Crafted with care · v1.0
        </p>
      </div>

      <ConfirmDialog
        open={confirmReset}
        title="Reset workspace?"
        description="This permanently deletes your notes, folders, and tags, then restores the sample content. This cannot be undone."
        confirmLabel="Reset"
        destructive
        onConfirm={() => {
          resetAll();
          setOpen(false);
        }}
        onClose={() => setConfirmReset(false)}
      />
    </Modal>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-3">
      <h3 className="text-[11px] font-semibold uppercase tracking-wider text-ink-faint">
        {title}
      </h3>
      {children}
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium text-ink">{label}</label>
      {children}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between"
    >
      <span className="text-sm font-medium text-ink">{label}</span>
      <span
        className={cn(
          "relative h-6 w-10 flex-none rounded-full transition-colors",
          checked ? "bg-accent" : "bg-ink/15",
        )}
      >
        <motion.span
          layout
          transition={{ type: "spring", stiffness: 500, damping: 35 }}
          className="absolute top-0.5 size-5 rounded-full bg-white shadow-sm"
          style={{ left: checked ? 18 : 2 }}
        />
      </span>
    </button>
  );
}
