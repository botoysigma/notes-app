"use client";

import { X } from "lucide-react";
import type { Tag } from "@/lib/types";
import { ACCENT_HEX } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface TagPillProps {
  tag: Tag;
  onClick?: () => void;
  onRemove?: () => void;
  size?: "sm" | "md";
  interactive?: boolean;
}

export function TagPill({
  tag,
  onClick,
  onRemove,
  size = "md",
  interactive = false,
}: TagPillProps) {
  const color = ACCENT_HEX[tag.color];
  return (
    <span
      onClick={onClick}
      className={cn(
        "inline-flex select-none items-center gap-1 rounded-full font-medium transition-transform",
        size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
        (interactive || onClick) && "cursor-pointer hover:scale-[1.04]",
      )}
      style={{
        backgroundColor: `${color}1f`,
        color,
      }}
    >
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
      {tag.name}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          className="-mr-0.5 ml-0.5 rounded-full opacity-60 transition-opacity hover:opacity-100"
          aria-label={`Remove ${tag.name}`}
        >
          <X className="size-3" />
        </button>
      )}
    </span>
  );
}
