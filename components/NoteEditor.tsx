'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Code from '@tiptap/extension-code';
import CodeBlock from '@tiptap/extension-code-block';
import type { JSONContent } from '@tiptap/react';

type Props = {
  onChange: (json: JSONContent) => void;
  initialContent?: JSONContent;
};

export default function NoteEditor({ onChange, initialContent }: Props) {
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
    content: initialContent ?? { type: 'doc', content: [] },
    immediatelyRender: false,
    onUpdate({ editor }) {
      onChange(editor.getJSON());
    },
  });

  return (
    <div className="border border-green-500 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap gap-1 px-3 py-2 border-b border-green-500 bg-gray-50">
        {[
          {
            label: 'B',
            title: 'Bold',
            action: () => editor?.chain().focus().toggleBold().run(),
            active: editor?.isActive('bold'),
          },
          {
            label: 'I',
            title: 'Italic',
            action: () => editor?.chain().focus().toggleItalic().run(),
            active: editor?.isActive('italic'),
          },
          {
            label: 'H1',
            title: 'Heading 1',
            action: () =>
              editor?.chain().focus().toggleHeading({ level: 1 }).run(),
            active: editor?.isActive('heading', { level: 1 }),
          },
          {
            label: 'H2',
            title: 'Heading 2',
            action: () =>
              editor?.chain().focus().toggleHeading({ level: 2 }).run(),
            active: editor?.isActive('heading', { level: 2 }),
          },
          {
            label: 'H3',
            title: 'Heading 3',
            action: () =>
              editor?.chain().focus().toggleHeading({ level: 3 }).run(),
            active: editor?.isActive('heading', { level: 3 }),
          },
          {
            label: '¶',
            title: 'Paragraph',
            action: () => editor?.chain().focus().setParagraph().run(),
            active: editor?.isActive('paragraph'),
          },
          {
            label: '•',
            title: 'Bullet list',
            action: () => editor?.chain().focus().toggleBulletList().run(),
            active: editor?.isActive('bulletList'),
          },
          {
            label: '<>',
            title: 'Inline code',
            action: () => editor?.chain().focus().toggleCode().run(),
            active: editor?.isActive('code'),
          },
          {
            label: '```',
            title: 'Code block',
            action: () => editor?.chain().focus().toggleCodeBlock().run(),
            active: editor?.isActive('codeBlock'),
          },
          {
            label: '—',
            title: 'Horizontal rule',
            action: () => editor?.chain().focus().setHorizontalRule().run(),
            active: false,
          },
        ].map(({ label, title, action, active }) => (
          <button
            key={title}
            type="button"
            title={title}
            onClick={action}
            className={`px-2 py-1 text-xs rounded font-mono transition-colors ${
              active
                ? 'bg-gray-900 text-white'
                : 'text-gray-600 hover:bg-gray-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Editor area */}
      <EditorContent
        editor={editor}
        className="prose prose-sm max-w-none px-4 py-3 min-h-48 focus-within:outline-none [&_.tiptap]:outline-none"
      />
    </div>
  );
}
