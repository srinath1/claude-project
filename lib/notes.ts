import { nanoid } from 'nanoid';
import { query, get, run } from './db';

export type Note = {
  id: string;
  user_id: string;
  title: string;
  content_json: string;
  is_public: number;
  public_slug: string | null;
  created_at: string;
  updated_at: string;
};

const TITLE_MAX = 500;
const CONTENT_MAX_BYTES = 512 * 1024; // 512 KB

export function sanitizeTitle(raw?: string): string {
  const trimmed = (raw ?? '').trim().slice(0, TITLE_MAX);
  return trimmed.length > 0 ? trimmed : 'Untitled note';
}

export function sanitizeContent(raw?: object): string {
  const doc =
    raw &&
    typeof raw === 'object' &&
    (raw as Record<string, unknown>).type === 'doc'
      ? raw
      : { type: 'doc', content: [] };
  const serialized = JSON.stringify(doc);
  if (Buffer.byteLength(serialized, 'utf8') > CONTENT_MAX_BYTES) {
    throw new Error('Note content is too large (max 512 KB).');
  }
  return serialized;
}

export function createNote(
  userId: string,
  data: { title?: string; contentJson?: object }
): Note {
  const id = nanoid();
  const title = sanitizeTitle(data.title);
  const contentJson = sanitizeContent(data.contentJson);

  run(
    `INSERT INTO notes (id, user_id, title, content_json)
     VALUES (?, ?, ?, ?)`,
    [id, userId, title, contentJson]
  );

  return get<Note>('SELECT * FROM notes WHERE id = ?', [id])!;
}

export function getNotesByUser(userId: string): Note[] {
  return query<Note>(
    `SELECT id, user_id, title, is_public, public_slug, created_at, updated_at
     FROM notes WHERE user_id = ? ORDER BY updated_at DESC`,
    [userId]
  );
}

export function getNoteById(userId: string, noteId: string): Note | undefined {
  return get<Note>('SELECT * FROM notes WHERE id = ? AND user_id = ?', [
    noteId,
    userId,
  ]);
}

export function updateNote(
  userId: string,
  noteId: string,
  data: { title?: string; contentJson?: object }
): Note | undefined {
  const existing = getNoteById(userId, noteId);
  if (!existing) return undefined;

  const title = sanitizeTitle(data.title ?? existing.title);
  const contentJson = sanitizeContent(
    data.contentJson ?? JSON.parse(existing.content_json)
  );

  run(
    `UPDATE notes SET title = ?, content_json = ?, updated_at = datetime('now')
     WHERE id = ? AND user_id = ?`,
    [title, contentJson, noteId, userId]
  );

  return getNoteById(userId, noteId);
}

export function deleteNote(userId: string, noteId: string): boolean {
  const existing = getNoteById(userId, noteId);
  if (!existing) return false;
  run('DELETE FROM notes WHERE id = ? AND user_id = ?', [noteId, userId]);
  return true;
}

export function setNotePublic(
  userId: string,
  noteId: string,
  isPublic: boolean
): Note | undefined {
  const existing = getNoteById(userId, noteId);
  if (!existing) return undefined;

  if (isPublic) {
    const slug = existing.public_slug ?? nanoid(16);
    run(
      `UPDATE notes SET is_public = 1, public_slug = ?, updated_at = datetime('now')
       WHERE id = ? AND user_id = ?`,
      [slug, noteId, userId]
    );
  } else {
    run(
      `UPDATE notes SET is_public = 0, public_slug = NULL, updated_at = datetime('now')
       WHERE id = ? AND user_id = ?`,
      [noteId, userId]
    );
  }

  return getNoteById(userId, noteId);
}

export function getNoteByPublicSlug(slug: string): Note | undefined {
  return get<Note>(
    'SELECT * FROM notes WHERE public_slug = ? AND is_public = 1',
    [slug]
  );
}
