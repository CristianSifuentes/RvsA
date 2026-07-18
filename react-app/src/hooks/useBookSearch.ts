// Custom hook #2: debounced search with cancellation.
//
// FLAGSHIP COMPARISON — read this side by side with the Angular version
// (angular-app/src/app/services/book-search.service.ts). There the entire
// hook collapses into one RxJS pipeline:
//
//   term$.pipe(debounceTime(300), distinctUntilChanged(),
//              switchMap(term => api.search(term)))
//
// `switchMap` gives cancellation "for free": subscribing to the new inner
// observable unsubscribes the old one, which aborts the underlying XHR.
// In React we do that plumbing by hand with AbortController: create one per
// request, abort it in the effect cleanup when a newer term arrives.

import { useEffect } from 'react';
import { booksApi } from '../api/booksApi';
import { AppError, isAbortError } from '../domain/errors';
import { useBooks } from '../state/BooksContext';
import { useDebouncedValue } from './useDebouncedValue';

export function useBookSearch(term: string) {
  const { dispatch } = useBooks();
  const debouncedTerm = useDebouncedValue(term, 300);

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: 'FETCH_START' });

    booksApi
      .list(debouncedTerm, controller.signal)
      .then((books) => dispatch({ type: 'FETCH_SUCCESS', books }))
      .catch((err) => {
        // An aborted request is not a failure — a newer search replaced it.
        if (isAbortError(err)) return;
        dispatch({
          type: 'FETCH_ERROR',
          message: err instanceof AppError ? err.message : 'Unexpected error',
        });
      });

    // The cleanup is the cancellation. React calls it before re-running the
    // effect (term changed) and on unmount — the same two moments Angular
    // covers with switchMap (new emission) and ngOnDestroy (destruction).
    return () => controller.abort();
  }, [debouncedTerm, dispatch]);
}
