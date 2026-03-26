'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Code from '@tiptap/extension-code';
import CodeBlock from '@tiptap/extension-code-block';
import type { JSONContent } from '@tiptap/react';

export default function PublicNoteViewer({
  content,
}: {
  content: JSONContent;
}) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        code: false,
        codeBlock: false,
      }),
      Code,
      CodeBlock,
    ],
    content,
    editable: false,
    immediatelyRender: false,
  });

  return (
    <EditorContent editor={editor} className="prose prose-sm max-w-none" />
  );
}
