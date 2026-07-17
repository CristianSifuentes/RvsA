// Controlled form, hand-rolled.
//
// FLAGSHIP COMPARISON: the Angular twin (book-form.component.ts) uses Reactive
// Forms — a built-in, class-based form model with declarative validators
// (Validators.required, Validators.min) and observable value changes. React
// ships nothing: you hold values in state, write validation yourself, or adopt
// a library (React Hook Form, Formik). Freedom vs. batteries, in one file.

import { FormEvent, useEffect, useState } from 'react';
import { Book, BookDraft } from '../domain/book';
import { ValidationError } from '../domain/errors';

interface Props {
  /** When set, the form edits this book; otherwise it creates a new one. */
  editing: Book | null;
  onSubmit: (draft: BookDraft, id?: number) => Promise<void>;
  onCancelEdit: () => void;
}

const CURRENT_YEAR = new Date().getFullYear();

const emptyDraft: BookDraft = {
  title: '',
  author: '',
  year: CURRENT_YEAR,
  genre: '',
  rating: 3,
  favorite: false,
};

// Plain function = testable without rendering anything. Angular expresses the
// same rules as declarative Validators attached to FormControls.
export function validateDraft(draft: BookDraft): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!draft.title.trim()) errors.title = 'Title is required.';
  if (!draft.author.trim()) errors.author = 'Author is required.';
  if (!draft.genre.trim()) errors.genre = 'Genre is required.';
  if (draft.year < 1000 || draft.year > CURRENT_YEAR + 1) {
    errors.year = `Year must be between 1000 and ${CURRENT_YEAR + 1}.`;
  }
  if (draft.rating < 1 || draft.rating > 5) errors.rating = 'Rating must be 1–5.';
  return errors;
}

export function BookForm({ editing, onSubmit, onCancelEdit }: Props) {
  const [draft, setDraft] = useState<BookDraft>(emptyDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Sync external prop -> local state when the user picks a book to edit.
  useEffect(() => {
    if (editing) {
      const { id: _id, ...rest } = editing;
      setDraft(rest);
    } else {
      setDraft(emptyDraft);
    }
    setErrors({});
  }, [editing]);

  const set = <K extends keyof BookDraft>(key: K, value: BookDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const fieldErrors = validateDraft(draft);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(draft, editing?.id);
      setDraft(emptyDraft);
      setErrors({});
    } catch (err) {
      if (err instanceof ValidationError) setErrors(err.fieldErrors);
      // Other errors are already reflected in global state by the context.
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="book-form" onSubmit={handleSubmit} noValidate>
      <h2>{editing ? `Edit “${editing.title}”` : 'Add a book'}</h2>

      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          value={draft.title}
          onChange={(e) => set('title', e.target.value)}
          aria-invalid={!!errors.title}
        />
        {errors.title && <p className="field-error">{errors.title}</p>}
      </div>

      <div className="field">
        <label htmlFor="author">Author</label>
        <input
          id="author"
          value={draft.author}
          onChange={(e) => set('author', e.target.value)}
          aria-invalid={!!errors.author}
        />
        {errors.author && <p className="field-error">{errors.author}</p>}
      </div>

      <div className="field-row">
        <div className="field">
          <label htmlFor="year">Year</label>
          <input
            id="year"
            type="number"
            value={draft.year}
            onChange={(e) => set('year', Number(e.target.value))}
            aria-invalid={!!errors.year}
          />
          {errors.year && <p className="field-error">{errors.year}</p>}
        </div>

        <div className="field">
          <label htmlFor="genre">Genre</label>
          <input
            id="genre"
            value={draft.genre}
            onChange={(e) => set('genre', e.target.value)}
            aria-invalid={!!errors.genre}
          />
          {errors.genre && <p className="field-error">{errors.genre}</p>}
        </div>

        <div className="field">
          <label htmlFor="rating">Rating</label>
          <select
            id="rating"
            value={draft.rating}
            onChange={(e) => set('rating', Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-actions">
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : editing ? 'Save changes' : 'Add book'}
        </button>
        {editing && (
          <button className="btn btn-ghost" type="button" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
