"use client";

import type { Editor } from "@tiptap/react";
import { useEditorState } from "@tiptap/react";
import { Bold, Italic, List, ListOrdered, Redo2, Strikethrough, Undo2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type ToolbarAction = {
  label: string;
  icon: LucideIcon;
  run: (editor: Editor) => void;
  active?: (editor: Editor) => boolean;
};

const ACTIONS: ToolbarAction[] = [
  { label: "Bold", icon: Bold, run: (editor) => editor.chain().focus().toggleBold().run(), active: (editor) => editor.isActive("bold") },
  { label: "Italic", icon: Italic, run: (editor) => editor.chain().focus().toggleItalic().run(), active: (editor) => editor.isActive("italic") },
  { label: "Strikethrough", icon: Strikethrough, run: (editor) => editor.chain().focus().toggleStrike().run(), active: (editor) => editor.isActive("strike") },
  { label: "Bulleted list", icon: List, run: (editor) => editor.chain().focus().toggleBulletList().run(), active: (editor) => editor.isActive("bulletList") },
  { label: "Numbered list", icon: ListOrdered, run: (editor) => editor.chain().focus().toggleOrderedList().run(), active: (editor) => editor.isActive("orderedList") },
  { label: "Undo", icon: Undo2, run: (editor) => editor.chain().focus().undo().run() },
  { label: "Redo", icon: Redo2, run: (editor) => editor.chain().focus().redo().run() },
];

export function EditorToolbar({ editor }: { editor: Editor }) {
  const activeStates = useEditorState({
    editor,
    selector: ({ editor: current }) => ACTIONS.map((action) => action.active?.(current) ?? false),
  });

  return (
    <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 border-b border-border px-1.5 py-1">
      {ACTIONS.map((action, index) => {
        const Icon = action.icon;
        const pressed = activeStates[index];
        return (
          <button
            key={action.label}
            type="button"
            aria-label={action.label}
            aria-pressed={action.active ? pressed : undefined}
            title={action.label}
            onClick={() => action.run(editor)}
            className={cn(
              "grid size-7 place-items-center rounded-md text-ink-muted transition-colors duration-150 hover:bg-surface-sunken hover:text-ink",
              pressed && "bg-accent-soft text-accent",
              index === 5 && "ml-auto",
            )}
          >
            <Icon aria-hidden className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
