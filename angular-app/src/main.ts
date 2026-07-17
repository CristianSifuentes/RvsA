// Bootstrap — the Angular twin of react-app/src/main.tsx.
//
// React wires cross-cutting concerns by NESTING COMPONENTS
// (<ErrorBoundary><BooksProvider>...). Angular wires them by REGISTERING
// PROVIDERS with the DI container. Same architecture, expressed as
// configuration instead of composition.

import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ErrorHandler } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { apiErrorInterceptor } from './app/core/api-error.interceptor';
import { GlobalErrorHandler } from './app/core/global-error-handler';

bootstrapApplication(AppComponent, {
  providers: [
    // Every HttpClient request in the app flows through this interceptor —
    // the framework-level version of the React app's request() helper.
    provideHttpClient(withInterceptors([apiErrorInterceptor])),
    // One global funnel for unhandled errors — vs. React's per-subtree
    // Error Boundaries.
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
  ],
}).catch((err) => console.error(err));
