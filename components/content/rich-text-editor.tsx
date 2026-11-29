"use client";

import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useImperativeHandle, type Ref } from "react";
import { cn } from "@/lib/utils/cn";
import { EditorToolbar } from "./editor-toolbar";

export type RichTextHandle = { insertText: (text: string) => void };

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  onFocus?: () => void;
  ref?: Ref<RichTextHandle>;
  invalid?: boolean;
  /** Shows the content without the toolbar and without editing. */
  readOnly?: boolean;
  "aria-label": string;
  "aria-describedby"?: string;
};

/** Tiptap-based rich text field. Emits HTML; exposes `insertText` for merge chips. */
export function RichTextEditor({ value, onChange, onFocus, ref, invalid, readOnly = false, ...aria }: RichTextEditorProps) {
  const editor = useEditor({
    editable: !readOnly,
    extensions: [StarterKit.configure({ heading: false, codeBlock: false, code: false, link: false })],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: current }) => onChange(current.getHTML()),
    onFocus: () => onFocus?.(),
    editorProps: {
      attributes: {
        role: "textbox",
        "aria-multiline": "true",
        "aria-label": aria["aria-label"],
        ...(aria["aria-describedby"] ? { "aria-describedby": aria["aria-describedby"] } : {}),
        class:
          "min-h-56 px-3 py-2.5 text-sm leading-relaxed text-ink outline-none [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-2 [&_ul]:list-disc",
      },
    },
  });

  useImperativeHandle(ref, () => ({ insertText: (text) => editor?.chain().focus().insertContent(text).run() }), [editor]);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border bg-surface shadow-card transition-[border-color,box-shadow] duration-150 focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15",
        invalid ? "border-danger" : "border-border",
        readOnly && "bg-surface-muted",
      )}
    >
      {readOnly ? null : editor ? <EditorToolbar editor={editor} /> : <div className="h-9 border-b border-border" />}
      <EditorContent editor={editor} />
    </div>
  );
}
