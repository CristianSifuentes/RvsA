// Conditional rendering in React is plain JavaScript: ternaries and && inside
// JSX. There is no framework syntax to learn — which is both the pitch and the
// trap (deep nesting gets unreadable fast). Angular 17's @if/@else blocks are
// the template-DSL rendering of exactly this logic.

import { Book } from '../domain/book';
import { useBooks } from '../state/BooksContext';
import { BookCard } from './BookCard';

interface Props {
  onEdit: (book: Book) => void;
}

export function BookList({ onEdit }: Props) {
  const { books, status, error, toggleFavorite, removeBook } = useBooks();

  if (status === 'loading' && books.length === 0) {
    return <p className="hint">Loading books…</p>;
  }
  if (status === 'error') {
    return (
      <div className="error-panel" role="alert">
        <h2>Could not load books</h2>
        <p>{error}</p>
      </div>
    );
  }
  if (books.length === 0) {
    return <p className="hint">No books match. Try a different search, or add one below.</p>;
  }

  return (
    <div className="book-list">
      {books.map((book) => (
        // `key` lets the reconciler match items between renders — the same job
        // as Angular's mandatory `track` in @for.
        <BookCard
          key={book.id}
          book={book}
          onToggleFavorite={toggleFavorite}
          onEdit={onEdit}
          onDelete={removeBook}
        />
      ))}
    </div>
  );
}
