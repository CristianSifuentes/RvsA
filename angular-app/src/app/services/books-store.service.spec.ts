// Service test with TestBed — the Angular twin of booksReducer.test.ts.
//
// The React reducer test needed ZERO framework: a pure function called
// directly. Here even "plain state" lives in the DI container, so the test
// builds a miniature injector (TestBed), swaps HttpClient for a test double
// (provideHttpClientTesting), and flushes fake responses through
// HttpTestingController. More ceremony — but the double covers EVERY request
// the service makes, interceptor-style, instead of mocking one function.

import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Book } from '../models/book';
import { BooksStore } from './books-store.service';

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

describe('BooksStore', () => {
  let store: BooksStore;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    store = TestBed.inject(BooksStore);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify()); // no unexpected requests escaped

  it('setBooks stores results and computes stats via computed()', () => {
    store.setBooks([book(1, { favorite: true, rating: 5 }), book(2, { rating: 3 })]);

    expect(store.books().length).toBe(2);
    expect(store.status()).toBe('success');
    // stats is a computed() signal — reading it evaluates the derivation.
    expect(store.stats().favorites).toBe(1);
    expect(store.stats().averageRating).toBe(4);
  });

  it('addBook appends the created book returned by the API', () => {
    store.addBook({ title: 'New', author: 'A', year: 2024, genre: 'G', rating: 4, favorite: false });

    const req = http.expectOne('http://localhost:3001/books');
    expect(req.request.method).toBe('POST');
    req.flush(book(9, { title: 'New' }));

    expect(store.books().map((b) => b.id)).toEqual([9]);
  });

  it('toggleFavorite applies an optimistic update, then confirms', () => {
    store.setBooks([book(1)]);

    store.toggleFavorite(store.books()[0]);
    // BEFORE the server answers, the UI already shows the flip.
    expect(store.books()[0].favorite).toBeTrue();

    const req = http.expectOne('http://localhost:3001/books/1');
    expect(req.request.method).toBe('PATCH');
    req.flush(book(1, { favorite: true }));

    expect(store.books()[0].favorite).toBeTrue();
  });

  it('toggleFavorite rolls back when the server rejects', () => {
    store.setBooks([book(1)]);

    store.toggleFavorite(store.books()[0]);
    expect(store.books()[0].favorite).toBeTrue(); // optimistic

    http.expectOne('http://localhost:3001/books/1').flush('boom', {
      status: 500,
      statusText: 'Server Error',
    });

    expect(store.books()[0].favorite).toBeFalse(); // rolled back
    expect(store.status()).toBe('error');
  });

  it('removeBook drops the book after the DELETE succeeds', () => {
    store.setBooks([book(1), book(2)]);

    store.removeBook(1);
    http.expectOne('http://localhost:3001/books/1').flush(null);

    expect(store.books().map((b) => b.id)).toEqual([2]);
  });
});
