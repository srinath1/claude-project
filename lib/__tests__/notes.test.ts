import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock db before importing notes
vi.mock('@/lib/db', () => ({
  query: vi.fn(),
  get: vi.fn(),
  run: vi.fn(),
}));

import * as db from '@/lib/db';
import {
  sanitizeTitle,
  sanitizeContent,
  createNote,
  getNotesByUser,
  getNoteById,
  updateNote,
  deleteNote,
  setNotePublic,
  getNoteByPublicSlug,
  type Note,
} from '@/lib/notes';

const mockGet = db.get as ReturnType<typeof vi.fn>;
const mockQuery = db.query as ReturnType<typeof vi.fn>;
const mockRun = db.run as ReturnType<typeof vi.fn>;

function makeNote(overrides: Partial<Note> = {}): Note {
  return {
    id: 'note1',
    user_id: 'user1',
    title: 'Test Note',
    content_json: JSON.stringify({ type: 'doc', content: [] }),
    is_public: 0,
    public_slug: null,
    created_at: '2026-01-01T00:00:00',
    updated_at: '2026-01-01T00:00:00',
    ...overrides,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

// ── sanitizeTitle ────────────────────────────────────────────────────────────
describe('sanitizeTitle', () => {
  it('returns "Untitled note" for empty string', () => {
    expect(sanitizeTitle('')).toBe('Untitled note');
  });

  it('returns "Untitled note" for undefined', () => {
    expect(sanitizeTitle(undefined)).toBe('Untitled note');
  });

  it('trims whitespace', () => {
    expect(sanitizeTitle('  hello  ')).toBe('hello');
  });

  it('truncates to 500 chars', () => {
    const long = 'a'.repeat(600);
    expect(sanitizeTitle(long)).toHaveLength(500);
  });

  it('returns title as-is when within limits', () => {
    expect(sanitizeTitle('My Note')).toBe('My Note');
  });
});

// ── sanitizeContent ──────────────────────────────────────────────────────────
describe('sanitizeContent', () => {
  it('passes through a valid TipTap doc', () => {
    const doc = { type: 'doc', content: [] };
    expect(JSON.parse(sanitizeContent(doc))).toEqual(doc);
  });

  it('wraps non-doc object in empty doc', () => {
    const result = JSON.parse(sanitizeContent({ foo: 'bar' }));
    expect(result).toEqual({ type: 'doc', content: [] });
  });

  it('wraps undefined in empty doc', () => {
    const result = JSON.parse(sanitizeContent(undefined));
    expect(result).toEqual({ type: 'doc', content: [] });
  });

  it('throws when content exceeds 512KB', () => {
    const bigContent = 'x'.repeat(512 * 1024 + 1);
    const doc = { type: 'doc', content: [{ text: bigContent }] };
    expect(() => sanitizeContent(doc)).toThrow('too large');
  });
});

// ── createNote ───────────────────────────────────────────────────────────────
describe('createNote', () => {
  it('calls run then get and returns the note', () => {
    const note = makeNote();
    mockGet.mockReturnValue(note);

    const result = createNote('user1', { title: 'Test Note' });

    expect(mockRun).toHaveBeenCalledOnce();
    expect(mockGet).toHaveBeenCalledOnce();
    expect(result).toEqual(note);
  });

  it('uses default title when none provided', () => {
    const note = makeNote({ title: 'Untitled note' });
    mockGet.mockReturnValue(note);

    createNote('user1', {});

    const [sql, params] = mockRun.mock.calls[0];
    expect(sql).toContain('INSERT INTO notes');
    expect(params[2]).toBe('Untitled note');
  });
});

// ── getNotesByUser ───────────────────────────────────────────────────────────
describe('getNotesByUser', () => {
  it('returns notes from query', () => {
    const notes = [makeNote(), makeNote({ id: 'note2' })];
    mockQuery.mockReturnValue(notes);

    const result = getNotesByUser('user1');

    expect(mockQuery).toHaveBeenCalledOnce();
    expect(result).toEqual(notes);
  });

  it('returns empty array when no notes', () => {
    mockQuery.mockReturnValue([]);
    expect(getNotesByUser('user1')).toEqual([]);
  });
});

// ── getNoteById ──────────────────────────────────────────────────────────────
describe('getNoteById', () => {
  it('returns note when found', () => {
    const note = makeNote();
    mockGet.mockReturnValue(note);

    expect(getNoteById('user1', 'note1')).toEqual(note);
  });

  it('returns undefined when not found', () => {
    mockGet.mockReturnValue(undefined);
    expect(getNoteById('user1', 'missing')).toBeUndefined();
  });
});

// ── updateNote ───────────────────────────────────────────────────────────────
describe('updateNote', () => {
  it('returns undefined when note does not exist', () => {
    mockGet.mockReturnValue(undefined);
    expect(updateNote('user1', 'missing', { title: 'New' })).toBeUndefined();
  });

  it('calls run and returns updated note', () => {
    const original = makeNote();
    const updated = makeNote({ title: 'Updated' });
    mockGet
      .mockReturnValueOnce(original) // getNoteById in updateNote
      .mockReturnValueOnce(updated); // getNoteById after update

    const result = updateNote('user1', 'note1', { title: 'Updated' });

    expect(mockRun).toHaveBeenCalledOnce();
    expect(result).toEqual(updated);
  });
});

// ── deleteNote ───────────────────────────────────────────────────────────────
describe('deleteNote', () => {
  it('returns false when note does not exist', () => {
    mockGet.mockReturnValue(undefined);
    expect(deleteNote('user1', 'missing')).toBe(false);
  });

  it('calls run and returns true when deleted', () => {
    mockGet.mockReturnValue(makeNote());

    expect(deleteNote('user1', 'note1')).toBe(true);
    expect(mockRun).toHaveBeenCalledOnce();
  });
});

// ── setNotePublic ────────────────────────────────────────────────────────────
describe('setNotePublic', () => {
  it('returns undefined when note not found', () => {
    mockGet.mockReturnValue(undefined);
    expect(setNotePublic('user1', 'missing', true)).toBeUndefined();
  });

  it('sets is_public=1 and generates slug when enabling', () => {
    const note = makeNote();
    const updated = makeNote({ is_public: 1, public_slug: 'abc123' });
    mockGet.mockReturnValueOnce(note).mockReturnValueOnce(updated);

    const result = setNotePublic('user1', 'note1', true);

    expect(mockRun).toHaveBeenCalledOnce();
    const [sql] = mockRun.mock.calls[0];
    expect(sql).toContain('is_public = 1');
    expect(result?.is_public).toBe(1);
  });

  it('reuses existing slug when already set', () => {
    const note = makeNote({ public_slug: 'existing-slug' });
    const updated = makeNote({ is_public: 1, public_slug: 'existing-slug' });
    mockGet.mockReturnValueOnce(note).mockReturnValueOnce(updated);

    setNotePublic('user1', 'note1', true);

    const [, params] = mockRun.mock.calls[0];
    expect(params[0]).toBe('existing-slug');
  });

  it('sets is_public=0 and clears slug when disabling', () => {
    const note = makeNote({ is_public: 1, public_slug: 'some-slug' });
    const updated = makeNote({ is_public: 0, public_slug: null });
    mockGet.mockReturnValueOnce(note).mockReturnValueOnce(updated);

    const result = setNotePublic('user1', 'note1', false);

    const [sql] = mockRun.mock.calls[0];
    expect(sql).toContain('is_public = 0');
    expect(result?.public_slug).toBeNull();
  });
});

// ── getNoteByPublicSlug ──────────────────────────────────────────────────────
describe('getNoteByPublicSlug', () => {
  it('returns public note by slug', () => {
    const note = makeNote({ is_public: 1, public_slug: 'abc123' });
    mockGet.mockReturnValue(note);

    expect(getNoteByPublicSlug('abc123')).toEqual(note);
  });

  it('returns undefined when slug not found', () => {
    mockGet.mockReturnValue(undefined);
    expect(getNoteByPublicSlug('nope')).toBeUndefined();
  });
});
