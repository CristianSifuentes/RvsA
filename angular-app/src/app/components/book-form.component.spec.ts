// Component test with TestBed — the Angular twin of BookForm.test.tsx.
//
// RTL's philosophy is "test like a user": query by role/label, fire real
// events. TestBed's philosophy is "test the component class + compiled
// template as a unit": you get a ComponentFixture, drive change detection
// with detectChanges(), and may assert on class state directly. Both styles
// can converge (Angular Testing Library exists), but these are the idiomatic
// defaults of each ecosystem.

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Book } from '../models/book';
import { BookFormComponent } from './book-form.component';

describe('BookFormComponent', () => {
  let fixture: ComponentFixture<BookFormComponent>;

  const editingBook: Book = {
    id: 7,
    title: 'Refactoring',
    author: 'Martin Fowler',
    year: 2018,
    genre: 'Software',
    rating: 5,
    favorite: false,
  };

  beforeEach(async () => {
    // TestBed builds a real DI injector + compiles the template. This is the
    // per-spec version of bootstrapApplication.
    await TestBed.configureTestingModule({
      imports: [BookFormComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BookFormComponent);
    fixture.detectChanges();
  });

  function submitForm(): void {
    (fixture.nativeElement as HTMLElement)
      .querySelector('form')!
      .dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  it('shows validation errors and emits nothing for an empty form', () => {
    const emitted: unknown[] = [];
    fixture.componentInstance.submitted.subscribe((e) => emitted.push(e));

    submitForm();

    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Title is required.');
    expect(text).toContain('Author is required.');
    expect(emitted.length).toBe(0);
  });

  it('emits a draft when the form is valid', () => {
    const emitted: Array<{ draft: unknown; id?: number }> = [];
    fixture.componentInstance.submitted.subscribe((e) => emitted.push(e));

    // Reactive Forms let tests set values through the SAME API the component
    // uses — no DOM typing required (that's a feature of the form model).
    fixture.componentInstance['form'].setValue({
      title: 'Dune',
      author: 'Frank Herbert',
      year: 1965,
      genre: 'Sci-Fi',
      rating: 4,
    });
    submitForm();

    expect(emitted.length).toBe(1);
    expect(emitted[0].id).toBeUndefined();
    expect(emitted[0].draft).toEqual(
      jasmine.objectContaining({ title: 'Dune', author: 'Frank Herbert', year: 1965 }),
    );
  });

  it('prefills the form from the `editing` input signal', () => {
    // Signal inputs are set through the component REF, not the instance —
    // the framework owns the input, the test just supplies it.
    fixture.componentRef.setInput('editing', editingBook);
    fixture.detectChanges();

    const title = (fixture.nativeElement as HTMLElement).querySelector<HTMLInputElement>('#title')!;
    expect(title.value).toBe('Refactoring');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Edit “Refactoring”');
  });

  it('emits cancelEdit when Cancel is clicked in edit mode', () => {
    fixture.componentRef.setInput('editing', editingBook);
    fixture.detectChanges();

    let cancelled = false;
    fixture.componentInstance.cancelEdit.subscribe(() => (cancelled = true));

    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('button'),
    );
    buttons.find((b) => b.textContent!.includes('Cancel'))!.click();

    expect(cancelled).toBeTrue();
  });
});
