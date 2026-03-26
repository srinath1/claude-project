'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { JSONContent } from '@tiptap/react';
import type { Note } from '@/lib/notes';
import NoteEditor from '@/components/NoteEditor';
import ShareToggle from '@/components/ShareToggle';

export default function NoteEditForm({ note }: { note: Note }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [form, setForm] = useState({
    title: note.title,
    content: JSON.parse(note.content_json) as JSONContent,
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const res = await fetch(`/api/notes/${note.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.title.trim() || 'Untitled note',
        contentJson: form.content,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data.error ?? 'Could not save changes. Please try again.');
      setSaving(false);
      return;
    }

    setSaving(false);
    router.refresh();
  }

  async function handleDelete() {
    setDeleting(true);

    const res = await fetch(`/api/notes/${note.id}`, { method: 'DELETE' });

    if (!res.ok) {
      setDeleting(false);
      dialogRef.current?.close();
      setError('Could not delete note. Please try again.');
      return;
    }

    router.push('/dashboard');
  }

  return (
    <>
      <form onSubmit={handleSave} className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <input
            type="text"
            placeholder="Note title"
            value={form.title}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, title: e.target.value }))
            }
            className="flex-1 text-2xl font-semibold placeholder-gray-300 text-gray-900 border-none outline-none bg-transparent"
          />
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              disabled={saving}
              className="bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.showModal()}
              className="bg-red-50 text-red-600 text-sm font-medium px-4 py-2 rounded-lg hover:bg-red-100 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>

        <NoteEditor
          initialContent={form.content}
          onChange={(content) => setForm((prev) => ({ ...prev, content }))}
        />

        {error && <p className="text-red-500 text-sm">{error}</p>}
      </form>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <ShareToggle
          noteId={note.id}
          initialIsPublic={note.is_public === 1}
          initialSlug={note.public_slug}
        />
      </div>

      <dialog
        ref={dialogRef}
        className="rounded-xl shadow-xl p-6 w-full max-w-sm m-auto backdrop:bg-black/40"
      >
        <h2 className="text-base font-semibold text-gray-900 mb-2">
          Delete note?
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          &ldquo;{note.title}&rdquo; will be permanently deleted. This cannot be
          undone.
        </p>
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={deleting}
            className="text-sm px-4 py-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={deleting}
            className="text-sm px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </dialog>
    </>
  );
}
