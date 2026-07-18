// Testing a reducer needs NO framework at all — it's a pure function.
// This is the payoff of the Flux pattern. The Angular twin
// (books-store.service.spec.ts) needs TestBed to instantiate the service
// through DI, because in Angular even plain state lives in the container.

import { describe, expect, it } from 'vitest';
import { Book } from '../domain/book';
import { booksReducer, initialBooksState } from './booksReducer';

const book = (id: number, overrides: Partial<Book> = {}): Book => ({
  id,
  title: `Book ${id}`,
  author: 'Author',
  year: 2020,
  genre: 'Test',
  rating: 3,
  favorite: false,
  ...overrides,
});

describe('booksReducer', () => {
  it('stores fetched books and clears error on success', () => {
    const erroredState = { ...initialBooksState, status: 'error' as const, error: 'boom' };
    const state = booksReducer(erroredState, {
      type: 'FETCH_SUCCESS',
      books: [book(1), book(2)],
    });
    expect(state.books).toHaveLength(2);
    expect(state.status).toBe('success');
    expect(state.error).toBeNull();
  });

  it('adds a book without mutating the previous state', () => {
    const before = { ...initialBooksState, books: [book(1)] };
    const after = booksReducer(before, { type: 'BOOK_ADDED', book: book(2) });
    expect(after.books.map((b) => b.id)).toEqual([1, 2]);
    expect(before.books).toHaveLength(1); // immutability check
  });

  it('updates a book in place by id', () => {
    const before = { ...initialBooksState, books: [book(1), book(2)] };
    const after = booksReducer(before, {
      type: 'BOOK_UPDATED',
      book: book(2, { favorite: true }),
    });
    expect(after.books[1].favorite).toBe(true);
    expect(after.books[0]).toBe(before.books[0]); // untouched items keep identity
  });

  it('removes a book by id', () => {
    const before = { ...initialBooksState, books: [book(1), book(2)] };
    const after = booksReducer(before, { type: 'BOOK_REMOVED', id: 1 });
    expect(after.books.map((b) => b.id)).toEqual([2]);
  });
});
