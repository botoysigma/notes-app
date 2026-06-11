"use client";

export type Block = "p" | "h1" | "h2" | "h3" | "blockquote";

export interface FormatState {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  ul: boolean;
  ol: boolean;
  block: Block;
}

export const emptyFormatState: FormatState = {
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  ul: false,
  ol: false,
  block: "p",
};

function exec(command: string, value?: string) {
  document.execCommand(command, false, value);
}

export function applyInline(cmd: "bold" | "italic" | "underline" | "strike") {
  exec(cmd === "strike" ? "strikeThrough" : cmd);
}

export function applyBlock(block: Block) {
  // formatBlock toggles to a tag; passing P resets to paragraph
  exec("formatBlock", block === "p" ? "P" : block.toUpperCase());
}

export function toggleBlock(target: Block, current: Block) {
  applyBlock(current === target ? "p" : target);
}

export function applyList(kind: "ul" | "ol") {
  exec(kind === "ul" ? "insertUnorderedList" : "insertOrderedList");
}

export function clearFormatting() {
  exec("removeFormat");
  applyBlock("p");
}

export function readFormatState(): FormatState {
  try {
    let block: Block = "p";
    const value = document.queryCommandValue("formatBlock").toLowerCase();
    if (value === "h1" || value === "h2" || value === "h3") block = value;
    else if (value === "blockquote") block = "blockquote";

    return {
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
      strike: document.queryCommandState("strikeThrough"),
      ul: document.queryCommandState("insertUnorderedList"),
      ol: document.queryCommandState("insertOrderedList"),
      block,
    };
  } catch {
    return emptyFormatState;
  }
}

/** Find the nearest checklist <li> ancestor of a node, if any. */
export function closestChecklistItem(node: Node | null): HTMLLIElement | null {
  let el = node instanceof HTMLElement ? node : node?.parentElement ?? null;
  while (el) {
    if (
      el.tagName === "LI" &&
      el.parentElement?.getAttribute("data-type") === "checklist"
    ) {
      return el as HTMLLIElement;
    }
    el = el.parentElement;
  }
  return null;
}
