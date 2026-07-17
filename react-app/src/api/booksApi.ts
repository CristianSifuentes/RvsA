// Service layer pattern.
//
// React does not ship an HTTP client, so teams invent this layer themselves:
// a plain module of functions that wrap fetch, map errors to the app's error
// hierarchy, and accept an AbortSignal for cancellation.
// The Angular twin of this file is `books-api.service.ts` — an @Injectable
// class returning Observables, with the base URL and error mapping handled by
// HTTP interceptors instead of a local helper.

import { Book, BookDraft } from '../domain/book';
import { HttpError, NetworkError, NotFoundError } from '../domain/errors';

const BASE_URL = 'http://localhost:3001';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...init,
    });
  } catch (err) {
    // Rethrow aborts untouched so callers can distinguish "cancelled" from "failed".
    if (err instanceof DOMException && err.name === 'AbortError') throw err;
    throw new NetworkError(err);
  }
  if (res.status === 404) throw new NotFoundError('Book');
  if (!res.ok) throw new HttpError(res.status);
  return res.json() as Promise<T>;
}

// Every read accepts an AbortSignal. The CALLER owns cancellation — this is
// the manual work that RxJS switchMap does automatically in the Angular app.
export const booksApi = {
  list(query: string, signal?: AbortSignal): Promise<Book[]> {
    const q = query.trim() ? `?q=${encodeURIComponent(query.trim())}` : '';
    return request<Book[]>(`/books${q}`, { signal });
  },

  create(draft: BookDraft): Promise<Book> {
    return request<Book>('/books', { method: 'POST', body: JSON.stringify(draft) });
  },

  update(book: Book): Promise<Book> {
    return request<Book>(`/books/${book.id}`, { method: 'PUT', body: JSON.stringify(book) });
  },

  toggleFavorite(id: number, favorite: boolean): Promise<Book> {
    return request<Book>(`/books/${id}`, { method: 'PATCH', body: JSON.stringify({ favorite }) });
  },

  remove(id: number): Promise<void> {
    return request<unknown>(`/books/${id}`, { method: 'DELETE' }).then(() => undefined);
  },
};
