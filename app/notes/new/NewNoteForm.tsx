'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { JSONContent } from '@tiptap/react';
import NoteEditor from '@/components/NoteEditor';

export default function NewNoteForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '',
    content: { type: 'doc', content: [] } as JSONContent,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError('');

    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: form.title.trim() || 'Untitled note',
        contentJson: form.content,
      }),
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      setError(data.error ?? 'Something went wrong. Please try again.');
      setSaving(false);
      return;
    }

    router.push(`/notes/${data.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        placeholder="Note title"
        value={form.title}
        onChange={(e) =>
          setForm((prev) => ({ ...prev, title: e.target.value }))
        }
        className="w-full text-2xl font-semibold placeholder-gray-300 text-gray-900 border-none outline-none bg-transparent"
      />

      <NoteEditor
        onChange={(content) => setForm((prev) => ({ ...prev, content }))}
      />

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="bg-gray-900 text-white text-sm font-medium px-5 py-2 rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Saving…' : 'Save Note'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className="text-sm text-gray-500 hover:text-gray-700 px-3 py-2 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
