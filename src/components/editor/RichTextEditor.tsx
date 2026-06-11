"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  applyBlock,
  applyInline,
  applyList,
  clearFormatting,
  closestChecklistItem,
  emptyFormatState,
  readFormatState,
  toggleBlock,
  type Block,
  type FormatState,
} from "@/lib/editor-commands";
import { Toolbar } from "./Toolbar";

interface RichTextEditorProps {
  noteId: string;
  initialContent: string;
  onChange: (html: string) => void;
  placeholder?: string;
}

export function RichTextEditor({
  noteId,
  initialContent,
  onChange,
  placeholder = "Start writing…",
}: RichTextEditorProps) {
  const ref = useRef<HTMLDivElement>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [formatState, setFormatState] = useState<FormatState>(emptyFormatState);
  const [isEmpty, setIsEmpty] = useState(true);

  // Load the note's content when switching notes (uncontrolled thereafter)
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = initialContent || "";
    setIsEmpty((el.textContent ?? "").trim().length === 0 && !initialContent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteId]);

  const flush = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    onChange(el.innerHTML);
  }, [onChange]);

  const scheduleSave = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flush, 350);
  }, [flush]);

  const handleInput = useCallback(() => {
    const el = ref.current;
    if (el) setIsEmpty((el.textContent ?? "").trim().length === 0);
    setFormatState(readFormatState());
    scheduleSave();
  }, [scheduleSave]);

  // Save immediately on unmount / note switch
  useEffect(() => {
    return () => {
      if (saveTimer.current) {
        clearTimeout(saveTimer.current);
        flush();
      }
    };
  }, [flush, noteId]);

  // Track formatting state from selection changes within the editor
  useEffect(() => {
    const onSelectionChange = () => {
      const sel = window.getSelection();
      if (
        sel &&
        sel.anchorNode &&
        ref.current?.contains(sel.anchorNode)
      ) {
        setFormatState(readFormatState());
      }
    };
    document.addEventListener("selectionchange", onSelectionChange);
    return () =>
      document.removeEventListener("selectionchange", onSelectionChange);
  }, []);

  const focusEditor = () => ref.current?.focus();

  const runInline = (cmd: "bold" | "italic" | "underline" | "strike") => {
    applyInline(cmd);
    focusEditor();
    setFormatState(readFormatState());
    scheduleSave();
  };

  const runBlock = (block: Block) => {
    toggleBlock(block, formatState.block);
    focusEditor();
    setFormatState(readFormatState());
    scheduleSave();
  };

  const runList = (kind: "ul" | "ol") => {
    applyList(kind);
    focusEditor();
    setFormatState(readFormatState());
    scheduleSave();
  };

  const runClear = () => {
    clearFormatting();
    focusEditor();
    setFormatState(readFormatState());
    scheduleSave();
  };

  const insertChecklist = () => {
    focusEditor();
    const sel = window.getSelection();
    const existing = closestChecklistItem(sel?.anchorNode ?? null);
    if (existing) {
      // toggle out of checklist
      applyBlock("p");
    } else {
      document.execCommand(
        "insertHTML",
        false,
        '<ul data-type="checklist"><li data-checked="false"><br></li></ul>',
      );
    }
    setIsEmpty(false);
    scheduleSave();
  };

  // Click to toggle checklist items (hit area over the leading checkbox)
  const handleClick = (e: React.MouseEvent) => {
    const li = closestChecklistItem(e.target as Node);
    if (!li) return;
    const rect = li.getBoundingClientRect();
    if (e.clientX - rect.left <= 28) {
      const checked = li.getAttribute("data-checked") === "true";
      li.setAttribute("data-checked", checked ? "false" : "true");
      scheduleSave();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const sel = window.getSelection();
    const li = closestChecklistItem(sel?.anchorNode ?? null);

    if (e.key === "Enter" && li) {
      const text = (li.textContent ?? "").trim();
      if (text === "") {
        // exit checklist on empty item
        e.preventDefault();
        applyBlock("p");
        scheduleSave();
        return;
      }
      e.preventDefault();
      document.execCommand(
        "insertHTML",
        false,
        '<li data-checked="false"><br></li>',
      );
      scheduleSave();
      return;
    }

    if (e.key === "Tab") {
      if (formatState.ul || formatState.ol || li) {
        e.preventDefault();
        document.execCommand(e.shiftKey ? "outdent" : "indent");
        scheduleSave();
      }
    }
  };

  return (
    <div className="flex h-full flex-col">
      <div className="sticky top-0 z-10 mb-1 flex-none px-1">
        <div className="glass flex items-center rounded-2xl px-1.5 py-1 shadow-soft">
          <Toolbar
            state={formatState}
            onInline={runInline}
            onBlock={runBlock}
            onList={runList}
            onChecklist={insertChecklist}
            onClear={runClear}
          />
        </div>
      </div>

      <div className="relative flex-1">
        {isEmpty && (
          <p className="pointer-events-none absolute left-0 top-0 select-none text-[1.0625rem] text-ink-faint">
            {placeholder}
          </p>
        )}
        <div
          ref={ref}
          contentEditable
          suppressContentEditableWarning
          spellCheck
          role="textbox"
          aria-multiline="true"
          aria-label="Note content"
          className="prose-note min-h-full pb-32"
          onInput={handleInput}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          onBlur={flush}
        />
      </div>
    </div>
  );
}
