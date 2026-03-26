import { notFound } from 'next/navigation';
import { getNoteByPublicSlug } from '@/lib/notes';
import PublicNoteViewer from '@/components/PublicNoteViewer';

export default async function PublicNotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = getNoteByPublicSlug(slug);

  if (!note) notFound();

  return (
    <main className="max-w-2xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">{note.title}</h1>
      <PublicNoteViewer content={JSON.parse(note.content_json)} />
    </main>
  );
}
