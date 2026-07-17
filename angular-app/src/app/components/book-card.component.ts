// Presentational card — the Angular twin of BookCard.tsx (which uses
// React.memo). Here the same intent is ChangeDetectionStrategy.OnPush +
// signal inputs: "only re-check me when my inputs change". OnPush is the
// framework-blessed version of React.memo's shallow-compare opt-in.

import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Book } from '../models/book';

@Component({
  selector: 'app-book-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="book-card" [class.favorite]="book().favorite">
      <button
        class="fav-btn"
        [attr.aria-label]="book().favorite ? 'Remove from favorites' : 'Add to favorites'"
        [attr.aria-pressed]="book().favorite"
        (click)="toggleFavorite.emit(book())"
      >
        {{ book().favorite ? '★' : '☆' }}
      </button>
      <div class="book-body">
        <h3>{{ book().title }}</h3>
        <p class="book-meta">{{ book().author }} · {{ book().year }} · {{ book().genre }}</p>
        <p class="book-rating" [attr.aria-label]="'Rating ' + book().rating + ' of 5'">
          {{ stars() }}
        </p>
      </div>
      <div class="book-actions">
        <button class="btn btn-ghost" (click)="edit.emit(book())">Edit</button>
        <button class="btn btn-danger" (click)="delete.emit(book().id)">Delete</button>
      </div>
    </article>
  `,
})
export class BookCardComponent {
  // input.required<T>() is the signal-era @Input({ required: true }) — the
  // compiler rejects <app-book-card> without [book]. React expresses the same
  // contract as a non-optional prop in the Props interface.
  readonly book = input.required<Book>();

  readonly toggleFavorite = output<Book>();
  readonly edit = output<Book>();
  readonly delete = output<number>();

  // Derived-per-component value: computed() instead of recomputing inline
  // (or useMemo in React).
  protected readonly stars = computed(
    () => '★'.repeat(this.book().rating) + '☆'.repeat(5 - this.book().rating),
  );
}
