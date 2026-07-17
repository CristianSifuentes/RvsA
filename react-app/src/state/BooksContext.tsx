// Context + useReducer: React's answer to "shared state without prop drilling".
//
// FALSE FRIEND WARNING: Context is NOT a store. It is a transport mechanism —
// a way to make a value visible to a subtree without threading props. The store
// here is the reducer; Context merely carries it. Every consumer re-renders
// when the context value changes, which is why we memoize the value object.
//
// The Angular twin is `BooksStore` (an @Injectable providedIn: 'root' service):
// there the DI container both *creates* the singleton and *delivers* it, and
// Signals give per-value subscription granularity that Context lacks.

import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import { booksApi } from '../api/booksApi';
import { Book, BookDraft, BookStats, computeStats } from '../domain/book';
import { AppError } from '../domain/errors';
import { BooksAction, booksReducer, BooksState, initialBooksState } from './booksReducer';

interface BooksContextValue extends BooksState {
  stats: BookStats;
  dispatch: React.Dispatch<BooksAction>;
  addBook: (draft: BookDraft) => Promise<void>;
  updateBook: (book: Book) => Promise<void>;
  removeBook: (id: number) => Promise<void>;
  toggleFavorite: (book: Book) => Promise<void>;
}

// `undefined` default + a throwing hook below = compile-time-ish guarantee that
// consumers sit under the provider. Angular gets this for free: injecting a
// missing provider is a framework error with a clear message.
const BooksContext = createContext<BooksContextValue | undefined>(undefined);

export function BooksProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(booksReducer, initialBooksState);

  const fail = (err: unknown) =>
    dispatch({
      type: 'FETCH_ERROR',
      message: err instanceof AppError ? err.message : 'Unexpected error',
    });

  // useCallback keeps these function identities stable so consumers that only
  // use `addBook` don't re-render because a *new* function was created.
  // Angular services never need this: class methods are created once.
  const addBook = useCallback(async (draft: BookDraft) => {
    try {
      const book = await booksApi.create(draft);
      dispatch({ type: 'BOOK_ADDED', book });
    } catch (err) {
      fail(err);
      throw err;
    }
  }, []);

  const updateBook = useCallback(async (book: Book) => {
    try {
      const updated = await booksApi.update(book);
      dispatch({ type: 'BOOK_UPDATED', book: updated });
    } catch (err) {
      fail(err);
      throw err;
    }
  }, []);

  const removeBook = useCallback(async (id: number) => {
    try {
      await booksApi.remove(id);
      dispatch({ type: 'BOOK_REMOVED', id });
    } catch (err) {
      fail(err);
      throw err;
    }
  }, []);

  const toggleFavorite = useCallback(async (book: Book) => {
    // Optimistic update: flip locally, roll back on failure.
    dispatch({ type: 'BOOK_UPDATED', book: { ...book, favorite: !book.favorite } });
    try {
      await booksApi.toggleFavorite(book.id, !book.favorite);
    } catch (err) {
      dispatch({ type: 'BOOK_UPDATED', book });
      fail(err);
    }
  }, []);

  // Derived state. useMemo re-computes only when `books` changes — the manual
  // version of Angular's computed(), which tracks its dependencies itself.
  const stats = useMemo(() => computeStats(state.books), [state.books]);

  const value = useMemo(
    () => ({ ...state, stats, dispatch, addBook, updateBook, removeBook, toggleFavorite }),
    [state, stats, addBook, updateBook, removeBook, toggleFavorite],
  );

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>;
}

export function useBooks(): BooksContextValue {
  const ctx = useContext(BooksContext);
  if (!ctx) throw new Error('useBooks must be used inside <BooksProvider>');
  return ctx;
}
