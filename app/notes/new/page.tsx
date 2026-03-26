import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import NewNoteForm from './NewNoteForm';

export default async function NewNotePage() {
  const session = await getSession(await headers());
  if (!session) redirect('/authenticate');

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-xl font-semibold text-gray-900 mb-6">New Note</h1>
      <NewNoteForm />
    </main>
  );
}
