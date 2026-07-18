// Debounced search as an RxJS pipeline — the Angular twin of
// react-app/src/hooks/useBookSearch.ts + useDebouncedValue.ts.
//
// The entire React choreography (debounce timer + cleanup, AbortController
// per request, "is this an abort?" branch) collapses into three operators:
//
//   debounceTime(300)        <- useDebouncedValue, including its cleanup
//   distinctUntilChanged()   <- the re-render guard React gets implicitly
//   switchMap(...)           <- AbortController + the abort-error branch
//
// WHY switchMap cancels "for free": when a new term arrives, switchMap
// unsubscribes from the previous inner observable. HttpClient tears down the
// underlying request on unsubscribe, and an unsubscribed observable never
// emits — so stale responses can't race ahead of fresh ones, and no error
// callback ever fires for the cancelled request. The failure mode React
// guards against BY HAND simply cannot happen here.

import { Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subject, catchError, debounceTime, distinctUntilChanged, startWith, switchMap, tap } from 'rxjs';
import { BooksApiService } from './books-api.service';
import { BooksStore } from './books-store.service';

@Injectable({ providedIn: 'root' })
export class BookSearchService {
  private readonly api = inject(BooksApiService);
  private readonly store = inject(BooksStore);

  private readonly term$ = new Subject<string>();

  constructor() {
    this.term$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        startWith(''), // initial load, un-debounced
        tap(() => this.store.setLoading()),
        switchMap((term) =>
          this.api.list(term).pipe(
            // catchError sits on the INNER observable so one failed request
            // doesn't kill the whole pipeline — searching stays alive.
            catchError((err) => {
              this.store.setError(err);
              return EMPTY;
            }),
          ),
        ),
        // ngOnDestroy's streaming twin: auto-unsubscribe when the injector is
        // destroyed. For this root service that is app shutdown, but the same
        // line protects component-provided services from leaks.
        takeUntilDestroyed(),
      )
      .subscribe((books) => this.store.setBooks(books));
  }

  search(term: string): void {
    this.term$.next(term);
  }
}
