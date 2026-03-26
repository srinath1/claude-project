import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { setNotePublic } from '@/lib/notes';
import { headers } from 'next/headers';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session)
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await params;
  const body = await req.json().catch(() => ({}));
  const isPublic = Boolean(body.isPublic);

  const note = setNotePublic(session.user.id, id, isPublic);
  if (!note) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  return NextResponse.json({
    id: note.id,
    isPublic: note.is_public === 1,
    publicSlug: note.public_slug,
  });
}
