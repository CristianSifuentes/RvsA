// Reactive Forms — the Angular twin of BookForm.tsx, and the clearest
// "batteries included" moment in this whole comparison.
//
// React: field values in useState, a hand-written validate function, manual
// error plumbing (or you adopt React Hook Form). Angular: a FormGroup class
// holds value + validity + touched/dirty state, validators are declarative
// (Validators.required, Validators.min), and the template just binds with
// [formGroup]/formControlName. The framework version is longer to LEARN but
// shorter to EXTEND — cross-field validators, async validators, and dynamic
// form arrays are all built in.

import { ChangeDetectionStrategy, Component, effect, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Book, BookDraft } from '../models/book';

const CURRENT_YEAR = new Date().getFullYear();

@Component({
  selector: 'app-book-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="book-form" [formGroup]="form" (ngSubmit)="handleSubmit()" novalidate>
      <h2>{{ editing() ? 'Edit “' + editing()!.title + '”' : 'Add a book' }}</h2>

      <div class="field">
        <label for="title">Title</label>
        <input id="title" formControlName="title" [attr.aria-invalid]="invalid('title')" />
        @if (invalid('title')) {
          <p class="field-error">Title is required.</p>
        }
      </div>

      <div class="field">
        <label for="author">Author</label>
        <input id="author" formControlName="author" [attr.aria-invalid]="invalid('author')" />
        @if (invalid('author')) {
          <p class="field-error">Author is required.</p>
        }
      </div>

      <div class="field-row">
        <div class="field">
          <label for="year">Year</label>
          <input id="year" type="number" formControlName="year" [attr.aria-invalid]="invalid('year')" />
          @if (invalid('year')) {
            <p class="field-error">Year must be between 1000 and {{ maxYear }}.</p>
          }
        </div>

        <div class="field">
          <label for="genre">Genre</label>
          <input id="genre" formControlName="genre" [attr.aria-invalid]="invalid('genre')" />
          @if (invalid('genre')) {
            <p class="field-error">Genre is required.</p>
          }
        </div>

        <div class="field">
          <label for="rating">Rating</label>
          <select id="rating" formControlName="rating">
            @for (n of [1, 2, 3, 4, 5]; track n) {
              <option [value]="n">{{ n }}</option>
            }
          </select>
        </div>
      </div>

      <div class="form-actions">
        <button class="btn btn-primary" type="submit">
          {{ editing() ? 'Save changes' : 'Add book' }}
        </button>
        @if (editing()) {
          <button class="btn btn-ghost" type="button" (click)="cancelEdit.emit()">Cancel</button>
        }
      </div>
    </form>
  `,
})
export class BookFormComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly maxYear = CURRENT_YEAR + 1;

  /** When set, the form edits this book; otherwise it creates a new one. */
  readonly editing = input<Book | null>(null);
  readonly submitted = output<{ draft: BookDraft; id?: number }>();
  readonly cancelEdit = output<void>();

  // Declarative validation: the rules live WITH the model, not in a function
  // called on submit. Validity is recomputed on every value change.
  protected readonly form = this.fb.group({
    title: ['', Validators.required],
    author: ['', Validators.required],
    year: [CURRENT_YEAR, [Validators.required, Validators.min(1000), Validators.max(CURRENT_YEAR + 1)]],
    genre: ['', Validators.required],
    rating: [3, [Validators.min(1), Validators.max(5)]],
  });

  constructor() {
    // effect() reacts to the `editing` input signal — the moral equivalent of
    // the React version's useEffect(..., [editing]) that syncs prop -> form,
    // minus the dependency array (the effect tracks what it reads).
    effect(() => {
      const book = this.editing();
      if (book) {
        // setValue is STRICT: every key must match a control (favorite has no
        // field, so we map explicitly). patchValue is the lenient sibling.
        this.form.setValue({
          title: book.title,
          author: book.author,
          year: book.year,
          genre: book.genre,
          rating: book.rating,
        });
      } else {
        this.form.reset();
      }
    });
  }

  protected invalid(name: 'title' | 'author' | 'year' | 'genre'): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || this.wasSubmitted);
  }

  private wasSubmitted = false;

  protected handleSubmit(): void {
    this.wasSubmitted = true;
    if (this.form.invalid) return;
    const raw = this.form.getRawValue();
    // <select> serializes values as strings; normalize back to numbers.
    const draft: BookDraft = {
      ...raw,
      year: Number(raw.year),
      rating: Number(raw.rating),
      favorite: this.editing()?.favorite ?? false,
    };
    this.submitted.emit({ draft, id: this.editing()?.id });
    if (!this.editing()) {
      this.form.reset();
      this.wasSubmitted = false;
    }
  }
}
