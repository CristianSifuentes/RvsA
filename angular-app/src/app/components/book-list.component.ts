// List + conditional rendering — the Angular twin of BookList.tsx.
//
// Where React writes plain JavaScript (early returns, ternaries, .map),
// Angular 17 writes @if / @else if / @for — a compiled template DSL. The
// trade: less freedom, but the compiler can statically analyze the template,
// generate optimal instructions, and enforce `track`.

import { ChangeDetectionStrategy, Component, inject, output } from '@angular/core';
import { Book } from '../models/book';
import { BooksStore } from '../services/books-store.service';
import { BookCardComponent } from './book-card.component';

@Component({
  selector: 'app-book-list',
  standalone: true,
  imports: [BookCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (store.status() === 'loading' && store.books().length === 0) {
      <p class="hint">Loading books…</p>
    } @else if (store.status() === 'error') {
      <div class="error-panel" role="alert">
        <h2>Could not load books</h2>
        <p>{{ store.error() }}</p>
      </div>
    } @else if (store.books().length === 0) {
      <p class="hint">No books match. Try a different search, or add one below.</p>
    } @else {
      <div class="book-list">
        <!-- track book.id = React's key, but mandatory and compiler-checked -->
        @for (book of store.books(); track book.id) {
          <app-book-card
            [book]="book"
            (toggleFavorite)="store.toggleFavorite($event)"
            (edit)="edit.emit($event)"
            (delete)="store.removeBook($event)"
          />
        }
      </div>
    }
  `,
})
export class BookListComponent {
  protected readonly store = inject(BooksStore);
  readonly edit = output<Book>();
}
