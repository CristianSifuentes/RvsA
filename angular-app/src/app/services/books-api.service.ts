// Data-access service — the Angular twin of react-app/src/api/booksApi.ts.
//
// Three framework-mindset differences worth noticing:
// 1. HttpClient is BUILT IN. Nobody debates fetch vs. Axios vs. React Query;
//    the framework already chose.
// 2. Methods return cold Observables, not Promises. Nothing happens until
//    someone subscribes, and unsubscribing CANCELS the request — this is why
//    Angular needs no AbortController anywhere.
// 3. Error mapping lives in apiErrorInterceptor, applied globally — this file
//    contains zero try/catch.

import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Book, BookDraft } from '../models/book';

const BASE_URL = 'http://localhost:3001';

@Injectable({ providedIn: 'root' })
export class BooksApiService {
  private readonly http = inject(HttpClient);

  list(query: string): Observable<Book[]> {
    let params = new HttpParams();
    if (query.trim()) params = params.set('q', query.trim());
    return this.http.get<Book[]>(`${BASE_URL}/books`, { params });
  }

  create(draft: BookDraft): Observable<Book> {
    return this.http.post<Book>(`${BASE_URL}/books`, draft);
  }

  update(book: Book): Observable<Book> {
    return this.http.put<Book>(`${BASE_URL}/books/${book.id}`, book);
  }

  toggleFavorite(id: number, favorite: boolean): Observable<Book> {
    return this.http.patch<Book>(`${BASE_URL}/books/${id}`, { favorite });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${BASE_URL}/books/${id}`);
  }
}
