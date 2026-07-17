// Root component — the Angular twin of App.tsx + main.tsx's JSX nesting.
//
// Notice what is NOT here compared to React: no <BooksProvider> wrapper (DI
// delivers the store), no <ErrorBoundary> wrapper (the ErrorHandler provider
// covers the app), no useBookSearch() call (the search pipeline lives in an
// injected service). Angular composition happens in the providers array and
// the template; React composition happens in JSX.

import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Book, BookDraft } from './models/book';
import { BookFormComponent } from './components/book-form.component';
import { BookListComponent } from './components/book-list.component';
import { SearchBarComponent } from './components/search-bar.component';
import { StatsDashboardComponent } from './components/stats-dashboard.component';
import { BookSearchService } from './services/book-search.service';
import { BooksStore } from './services/books-store.service';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [SearchBarComponent, StatsDashboardComponent, BookListComponent, BookFormComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="app">
      <header class="app-header">
        <h1>📚 Book Tracker <span class="badge badge-angular">Angular 18</span></h1>
        <p class="subtitle">Same app, two idioms — compare with the React version on :5173</p>
      </header>

      @if (notifications.message(); as message) {
        <div class="error-panel" role="alert">
          <h2>Something went wrong</h2>
          <p>{{ message }}</p>
          <button class="btn" (click)="notifications.dismiss()">Dismiss</button>
        </div>
      }

      <app-search-bar (search)="searchService.search($event)" />
      <app-stats-dashboard />
      <app-book-list (edit)="editing.set($event)" />
      <app-book-form
        [editing]="editing()"
        (submitted)="handleSubmit($event)"
        (cancelEdit)="editing.set(null)"
      />
    </div>
  `,
})
export class AppComponent {
  protected readonly store = inject(BooksStore);
  protected readonly searchService = inject(BookSearchService);
  protected readonly notifications = inject(NotificationService);

  // Local UI state as a signal — the Angular twin of useState<Book|null>.
  protected readonly editing = signal<Book | null>(null);

  protected handleSubmit(event: { draft: BookDraft; id?: number }): void {
    if (event.id != null) {
      this.store.updateBook({ ...event.draft, id: event.id });
      this.editing.set(null);
    } else {
      this.store.addBook(event.draft);
    }
  }
}
