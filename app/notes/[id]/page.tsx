import { headers } from 'next/headers';
import { redirect, notFound } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getNoteById } from '@/lib/notes';
import NoteEditForm from './NoteEditForm';

type Props = { params: Promise<{ id: string }> };

export default async function NoteEditorPage({ params }: Props) {
  const session = await getSession(await headers());
  if (!session) redirect('/authenticate');

  const { id } = await params;
  const note = getNoteById(session.user.id, id);
  if (!note) notFound();

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <NoteEditForm note={note} />
    </main>
  );
}
