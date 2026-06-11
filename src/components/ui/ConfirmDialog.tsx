"use client";

import { motion } from "framer-motion";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} className="max-w-sm">
      <div className="p-6">
        <h3 className="text-lg font-semibold tracking-tight">{title}</h3>
        {description && (
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {description}
          </p>
        )}
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-ink/[0.06]"
          >
            {cancelLabel}
          </button>
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={
              destructive
                ? "rounded-xl bg-[#ff453a] px-4 py-2 text-sm font-semibold text-white shadow-soft transition-transform hover:brightness-105"
                : "rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-white shadow-soft transition-transform hover:brightness-105"
            }
          >
            {confirmLabel}
          </motion.button>
        </div>
      </div>
    </Modal>
  );
}
