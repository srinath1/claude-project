import Link from 'next/link';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth';
import { getNotesByUser } from '@/lib/notes';
import LogoutButton from '@/components/LogoutButton';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const session = await getSession(await headers());
  if (!session) redirect('/authenticate');

  const notes = getNotesByUser(session.user.id);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-gray-900">My Notes</h1>
        <div className="flex items-center gap-3">
          <Link
            href="/notes/new"
            className="bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Add New Note
          </Link>
          <LogoutButton />
        </div>
      </div>

      {notes.length === 0 ? (
        <p className="text-gray-500 text-sm">
          No notes yet. Create your first one!
        </p>
      ) : (
        <ul className="space-y-2">
          {notes.map((note) => (
            <li key={note.id}>
              <Link
                href={`/notes/${note.id}`}
                className="block border border-gray-200 rounded-lg px-4 py-3 hover:border-gray-400 transition-colors"
              >
                <p className="font-medium text-gray-900 text-sm">
                  {note.title}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  {new Date(note.updated_at).toLocaleDateString()}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
