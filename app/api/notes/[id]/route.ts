import { NextRequest, NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { getSession } from '@/lib/auth';
import { getNoteById, updateNote, deleteNote } from '@/lib/notes';

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getSession(await headers());
  if (!session)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const note = getNoteById(session.user.id, id);
  if (!note)
    return NextResponse.json({ error: 'Note not found' }, { status: 404 });

  return NextResponse.json(note);
}

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await getSession(await headers());
  if (!session)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => ({}));

  let note;
  try {
    note = updateNote(session.user.id, id, {
      title: body.title,
      contentJson: body.contentJson,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Failed to update note.';
    return NextResponse.json({ error: message }, { status: 422 });
  }

  if (!note)
    return NextResponse.json({ error: 'Note not found' }, { status: 404 });
  return NextResponse.json(note);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession(await headers());
  if (!session)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const deleted = deleteNote(session.user.id, id);
  if (!deleted)
    return NextResponse.json({ error: 'Note not found' }, { status: 404 });

  return new NextResponse(null, { status: 204 });
}
