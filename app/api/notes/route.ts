import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getSession } from '@/lib/auth';
import { createNote, getNotesByUser } from '@/lib/notes';

export async function GET() {
  const session = await getSession(await headers());
  if (!session)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const notes = getNotesByUser(session.user.id);
  return NextResponse.json(notes);
}

export async function POST(request: NextRequest) {
  const session = await getSession(await headers());
  if (!session)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await request.json().catch(() => ({}));

  let note;
  try {
    note = createNote(session.user.id, {
      title: body.title,
      contentJson: body.contentJson,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to create note.';
    return NextResponse.json({ error: message }, { status: 422 });
  }

  return NextResponse.json(note, { status: 201 });
}
