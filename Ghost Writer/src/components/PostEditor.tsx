"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect } from "react";

export function PostEditor({
  initialContent,
  onChange,
}: {
  initialContent: string;
  onChange: (text: string) => void;
}) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Placeholder.configure({ placeholder: "Start writing..." }),
    ],
    content: `<p>${initialContent.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>")}</p>`,
    onUpdate: ({ editor }) => {
      onChange(editor.getText());
    },
    editorProps: {
      attributes: {
        class:
          "prose max-w-none min-h-[500px] p-8 text-sm leading-relaxed text-ink focus:outline-none",
      },
    },
  });

  useEffect(() => {
    if (editor && initialContent) {
      const current = editor.getText();
      if (!current) {
        editor.commands.setContent(
          `<p>${initialContent.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>")}</p>`
        );
      }
    }
  }, [editor, initialContent]);

  return <EditorContent editor={editor} />;
}
