// HTTP interceptor — Angular's "middleware for every request".
//
// React has no equivalent layer: fetch has no interception point, so the React
// app centralizes this logic in a hand-written request() helper inside its
// service module (react-app/src/api/booksApi.ts). Same job, but here it is a
// FRAMEWORK feature: registered once in main.ts, applied to every HttpClient
// call in the app — including ones written by libraries that know nothing
// about our error classes. Interceptors also chain (auth, retry, logging...),
// which a local helper can't offer to third-party code.

import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { HttpFailureError, NetworkError, NotFoundError } from './errors';

export const apiErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse) {
        // status 0 = the request never reached the server (offline/CORS/DNS).
        if (err.status === 0) return throwError(() => new NetworkError(err));
        if (err.status === 404) return throwError(() => new NotFoundError('Book'));
        return throwError(() => new HttpFailureError(err.status));
      }
      return throwError(() => err);
    }),
  );
