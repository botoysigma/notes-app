"use client";

import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  RemoveFormatting,
} from "lucide-react";
import { motion } from "framer-motion";
import type { Block, FormatState } from "@/lib/editor-commands";
import { cn } from "@/lib/utils";
import { Tooltip } from "@/components/ui/Tooltip";

interface ToolbarProps {
  state: FormatState;
  onInline: (cmd: "bold" | "italic" | "underline" | "strike") => void;
  onBlock: (block: Block) => void;
  onList: (kind: "ul" | "ol") => void;
  onChecklist: () => void;
  onClear: () => void;
}

function Btn({
  active,
  label,
  shortcut,
  onClick,
  children,
}: {
  active?: boolean;
  label: string;
  shortcut?: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip label={label} shortcut={shortcut} side="bottom">
      <motion.button
        type="button"
        whileTap={{ scale: 0.88 }}
        // Preserve the editor selection when clicking toolbar buttons
        onMouseDown={(e) => e.preventDefault()}
        onClick={onClick}
        className={cn(
          "inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted transition-colors hover:bg-ink/[0.07] hover:text-ink [&_svg]:size-[17px]",
          active && "bg-accent-soft text-accent hover:bg-accent-soft",
        )}
      >
        {children}
      </motion.button>
    </Tooltip>
  );
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-border-soft" />;
}

export function Toolbar({
  state,
  onInline,
  onBlock,
  onList,
  onChecklist,
  onClear,
}: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-0.5">
      <Btn
        label="Heading 1"
        active={state.block === "h1"}
        onClick={() => onBlock("h1")}
      >
        <Heading1 />
      </Btn>
      <Btn
        label="Heading 2"
        active={state.block === "h2"}
        onClick={() => onBlock("h2")}
      >
        <Heading2 />
      </Btn>
      <Btn
        label="Heading 3"
        active={state.block === "h3"}
        onClick={() => onBlock("h3")}
      >
        <Heading3 />
      </Btn>
      <Divider />
      <Btn
        label="Bold"
        shortcut="⌘B"
        active={state.bold}
        onClick={() => onInline("bold")}
      >
        <Bold />
      </Btn>
      <Btn
        label="Italic"
        shortcut="⌘I"
        active={state.italic}
        onClick={() => onInline("italic")}
      >
        <Italic />
      </Btn>
      <Btn
        label="Underline"
        shortcut="⌘U"
        active={state.underline}
        onClick={() => onInline("underline")}
      >
        <Underline />
      </Btn>
      <Btn
        label="Strikethrough"
        active={state.strike}
        onClick={() => onInline("strike")}
      >
        <Strikethrough />
      </Btn>
      <Divider />
      <Btn label="Bullet list" active={state.ul} onClick={() => onList("ul")}>
        <List />
      </Btn>
      <Btn
        label="Numbered list"
        active={state.ol}
        onClick={() => onList("ol")}
      >
        <ListOrdered />
      </Btn>
      <Btn label="Checklist" onClick={onChecklist}>
        <ListChecks />
      </Btn>
      <Btn
        label="Quote"
        active={state.block === "blockquote"}
        onClick={() => onBlock("blockquote")}
      >
        <Quote />
      </Btn>
      <Divider />
      <Btn label="Clear formatting" onClick={onClear}>
        <RemoveFormatting />
      </Btn>
    </div>
  );
}
