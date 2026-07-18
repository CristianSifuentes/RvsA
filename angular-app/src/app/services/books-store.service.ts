// Signals store — the Angular twin of BooksContext + booksReducer.
//
// In React, shared state = a reducer (the store) + Context (the transport) +
// useMemo (derived values) + useCallback (stable actions). Here ALL FOUR
// collapse into one @Injectable({ providedIn: 'root' }) class:
//   - the DI container makes it a singleton and delivers it (no Provider JSX),
//   - signal() holds state with per-value subscription granularity,
//   - computed() derives stats and tracks its own dependencies (no dep array),
//   - class methods are created once, so "stable identity" is a non-issue.
//
// FALSE FRIEND: providedIn: 'root' means ONE instance for the whole app.
// React Context is not a store and not inherently a singleton — each
// <Provider> creates a new scope. Angular can mimic that scoping by providing
// the service at a component level instead of root.

import { Injectable, computed, inject, signal } from '@angular/core';
import { AppError } from '../core/errors';
import { Book, BookDraft, computeStats } from '../models/book';
import { BooksApiService } from './books-api.service';

export type Status = 'idle' | 'loading' | 'success' | 'error';

@Injectable({ providedIn: 'root' })
export class BooksStore {
  private readonly api = inject(BooksApiService);

  // Writable signals stay private; the template-facing surface is read-only.
  // Same discipline as "never mutate state outside the reducer".
  private readonly booksSig = signal<Book[]>([]);
  private readonly statusSig = signal<Status>('idle');
  private readonly errorSig = signal<string | null>(null);

  readonly books = this.booksSig.asReadonly();
  readonly status = this.statusSig.asReadonly();
  readonly error = this.errorSig.asReadonly();

  // computed() = useMemo without the dependency array: it records which
  // signals it read and recomputes only when one of THEM changes.
  readonly stats = computed(() => computeStats(this.booksSig()));

  // ---- called by BookSearchService (the RxJS pipeline) ------------------
  setLoading(): void {
    this.statusSig.set('loading');
    this.errorSig.set(null);
  }

  setBooks(books: Book[]): void {
    this.booksSig.set(books);
    this.statusSig.set('success');
    this.errorSig.set(null);
  }

  setError(err: unknown): void {
    this.statusSig.set('error');
    this.errorSig.set(err instanceof AppError ? err.message : 'Unexpected error');
  }

  // ---- mutations (compare with the reducer's action arms) ---------------
  addBook(draft: BookDraft): void {
    this.api.create(draft).subscribe({
      next: (book) => this.booksSig.update((books) => [...books, book]),
      error: (err) => this.setError(err),
    });
  }

  updateBook(book: Book): void {
    this.api.update(book).subscribe({
      next: (updated) =>
        this.booksSig.update((books) => books.map((b) => (b.id === updated.id ? updated : b))),
      error: (err) => this.setError(err),
    });
  }

  removeBook(id: number): void {
    this.api.remove(id).subscribe({
      next: () => this.booksSig.update((books) => books.filter((b) => b.id !== id)),
      error: (err) => this.setError(err),
    });
  }

  toggleFavorite(book: Book): void {
    // Optimistic update with rollback — logic identical to the React context.
    const flipped = { ...book, favorite: !book.favorite };
    this.booksSig.update((books) => books.map((b) => (b.id === book.id ? flipped : b)));
    this.api.toggleFavorite(book.id, flipped.favorite).subscribe({
      error: (err) => {
        this.booksSig.update((books) => books.map((b) => (b.id === book.id ? book : b)));
        this.setError(err);
      },
    });
  }
}
