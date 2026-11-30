"use client";
import { useGenerationStore } from "@/lib/store/generation-store";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { FLOW_TITLE_ID } from "./flow-header";

export function Text() {
  const userInstruction = useGenerationStore((s) => s.userInstruction);
  const setUserInstruction = useGenerationStore((s) => s.setUserInstruction);
  const editor = useEditor({
    immediatelyRender: false,
    autofocus: "end",
    extensions: [StarterKit],
    content: useGenerationStore.getState().userInstruction,
    editorProps: {
      attributes: {
        "aria-labelledby": FLOW_TITLE_ID,
        class:
          "min-h-72 text-base leading-relaxed text-foreground focus:outline-none [&_p]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_h1]:text-xl [&_h2]:text-lg [&_h1]:font-semibold [&_h2]:font-semibold",
      },
    },
    onUpdate: ({ editor }) => {
      setUserInstruction(editor.getText());
    },
  });

  return (
    <div
      className="relative max-h-[28rem] cursor-text overflow-y-auto p-5"
      onClick={() => editor?.commands.focus()}
    >
      {!userInstruction.trim() && (
        <p className="pointer-events-none absolute top-6.5 left-5 text-base text-neutral-500">
          Notes, an outline or a full draft
        </p>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}
