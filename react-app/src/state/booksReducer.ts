// useReducer: React's built-in "Redux-lite".
//
// A pure function (state, action) => state. Testable with zero framework code —
// see booksReducer.test.ts. The Angular twin is BooksStore, an injectable
// service holding Signals: instead of dispatching actions through one funnel,
// the service exposes named methods that call `signal.update(...)`.
// Same immutability discipline, different entry points.

import { Book } from '../domain/book';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export interface BooksState {
  books: Book[];
  status: Status;
  error: string | null;
}

export const initialBooksState: BooksState = {
  books: [],
  status: 'idle',
  error: null,
};

export type BooksAction =
  | { type: 'FETCH_START' }
  | { type: 'FETCH_SUCCESS'; books: Book[] }
  | { type: 'FETCH_ERROR'; message: string }
  | { type: 'BOOK_ADDED'; book: Book }
  | { type: 'BOOK_UPDATED'; book: Book }
  | { type: 'BOOK_REMOVED'; id: number };

export function booksReducer(state: BooksState, action: BooksAction): BooksState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, status: 'loading', error: null };
    case 'FETCH_SUCCESS':
      return { books: action.books, status: 'success', error: null };
    case 'FETCH_ERROR':
      return { ...state, status: 'error', error: action.message };
    case 'BOOK_ADDED':
      return { ...state, books: [...state.books, action.book] };
    case 'BOOK_UPDATED':
      return {
        ...state,
        books: state.books.map((b) => (b.id === action.book.id ? action.book : b)),
      };
    case 'BOOK_REMOVED':
      return { ...state, books: state.books.filter((b) => b.id !== action.id) };
  }
}
