// A presentational component: pure props in, callbacks out.
// React.memo skips re-rendering when props are shallow-equal — the manual
// opt-in that mirrors Angular's ChangeDetectionStrategy.OnPush. Both say the
// same thing: "my output depends only on my inputs".

import { memo } from 'react';
import { Book } from '../domain/book';

interface Props {
  book: Book;
  onToggleFavorite: (book: Book) => void;
  onEdit: (book: Book) => void;
  onDelete: (id: number) => void;
}

export const BookCard = memo(function BookCard({
  book,
  onToggleFavorite,
  onEdit,
  onDelete,
}: Props) {
  return (
    <article className={`book-card${book.favorite ? ' favorite' : ''}`}>
      <button
        className="fav-btn"
        aria-label={book.favorite ? 'Remove from favorites' : 'Add to favorites'}
        aria-pressed={book.favorite}
        onClick={() => onToggleFavorite(book)}
      >
        {book.favorite ? '★' : '☆'}
      </button>
      <div className="book-body">
        <h3>{book.title}</h3>
        <p className="book-meta">
          {book.author} · {book.year} · {book.genre}
        </p>
        <p className="book-rating" aria-label={`Rating ${book.rating} of 5`}>
          {'★'.repeat(book.rating)}
          {'☆'.repeat(5 - book.rating)}
        </p>
      </div>
      <div className="book-actions">
        <button className="btn btn-ghost" onClick={() => onEdit(book)}>
          Edit
        </button>
        <button className="btn btn-danger" onClick={() => onDelete(book.id)}>
          Delete
        </button>
      </div>
    </article>
  );
});
