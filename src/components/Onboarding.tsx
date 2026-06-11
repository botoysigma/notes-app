"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Command,
  FolderTree,
  PenLine,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { seedWorkspace, useStore } from "@/lib/store";

const slides = [
  {
    icon: Sparkles,
    title: "Welcome to Notes",
    body: "A calm, beautiful place to capture ideas, plans, and everything in between — designed to feel effortless.",
  },
  {
    icon: PenLine,
    title: "Write beautifully",
    body: "Rich formatting, headings, and checklists. Everything saves automatically as you type.",
  },
  {
    icon: FolderTree,
    title: "Stay organized",
    body: "Sort with folders and tags, pin what matters, and favorite the notes you love. Drag to organize.",
  },
  {
    icon: Command,
    title: "Move at the speed of thought",
    body: "Press ⌘K anywhere to search and run commands instantly. Your whole workspace, one keystroke away.",
  },
];

export function Onboarding() {
  const setSettings = useStore((s) => s.setSettings);
  const [step, setStep] = useState(0);
  const last = step === slides.length - 1;

  const finish = () => {
    seedWorkspace();
    setSettings({ onboarded: true });
  };

  const slide = slides[step];
  const Icon = slide.icon;

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center overflow-hidden bg-canvas px-6">
      {/* ambient glow */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute -top-1/3 left-1/2 size-[60vw] -translate-x-1/2 rounded-full opacity-40 blur-[120px]"
        style={{ background: "var(--accent)" }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.25, 0.4, 0.25] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 24 }}
        className="relative z-10 w-full max-w-md overflow-hidden rounded-[2rem] border border-border-soft bg-elevated/80 p-8 text-center shadow-pop backdrop-blur-xl"
      >
        <div className="flex min-h-[260px] flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center"
            >
              <motion.div
                initial={{ scale: 0.7, rotate: -8 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 240, damping: 18 }}
                className="mb-6 flex size-20 items-center justify-center rounded-3xl bg-accent text-white shadow-float"
              >
                <Icon className="size-9" strokeWidth={1.8} />
              </motion.div>
              <h1 className="text-2xl font-bold tracking-tight text-ink">
                {slide.title}
              </h1>
              <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-ink-muted">
                {slide.body}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* progress dots */}
        <div className="mt-6 flex justify-center gap-1.5">
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: i === step ? 24 : 8,
                background: i === step ? "var(--accent)" : "var(--border-soft)",
              }}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>

        <div className="mt-7 flex items-center justify-between">
          <button
            onClick={finish}
            className="text-sm font-medium text-ink-faint transition-colors hover:text-ink"
          >
            Skip
          </button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => (last ? finish() : setStep((s) => s + 1))}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-accent px-5 py-2.5 text-sm font-semibold text-white shadow-soft transition-transform hover:brightness-105"
          >
            {last ? "Get Started" : "Continue"}
            <ArrowRight className="size-4" />
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
