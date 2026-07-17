// React Testing Library philosophy: test what the USER sees and does — query
// by label/role, type and click, assert on rendered text. No TestBed, no DI:
// render() mounts the real component into jsdom and that's the whole harness.
// Compare with book-form.component.spec.ts, where TestBed builds a module,
// compiles the template, and you drive change detection manually.

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookForm, validateDraft } from './BookForm';

describe('validateDraft (pure logic)', () => {
  it('flags missing required fields', () => {
    const errors = validateDraft({
      title: '',
      author: '',
      year: 2020,
      genre: '',
      rating: 3,
      favorite: false,
    });
    expect(Object.keys(errors).sort()).toEqual(['author', 'genre', 'title']);
  });

  it('rejects out-of-range years', () => {
    const errors = validateDraft({
      title: 'T',
      author: 'A',
      year: 999,
      genre: 'G',
      rating: 3,
      favorite: false,
    });
    expect(errors.year).toMatch(/between/);
  });
});

describe('<BookForm />', () => {
  it('shows validation errors and does not submit an empty form', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<BookForm editing={null} onSubmit={onSubmit} onCancelEdit={() => {}} />);

    await user.click(screen.getByRole('button', { name: /add book/i }));

    expect(screen.getByText('Title is required.')).toBeInTheDocument();
    expect(screen.getByText('Author is required.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits a valid draft', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<BookForm editing={null} onSubmit={onSubmit} onCancelEdit={() => {}} />);

    await user.type(screen.getByLabelText('Title'), 'Dune');
    await user.type(screen.getByLabelText('Author'), 'Frank Herbert');
    await user.type(screen.getByLabelText('Genre'), 'Sci-Fi');
    await user.click(screen.getByRole('button', { name: /add book/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Dune', author: 'Frank Herbert', genre: 'Sci-Fi' }),
      undefined,
    );
  });

  it('prefills fields when editing and offers Cancel', async () => {
    const user = userEvent.setup();
    const onCancelEdit = vi.fn();
    render(
      <BookForm
        editing={{
          id: 7,
          title: 'Refactoring',
          author: 'Martin Fowler',
          year: 2018,
          genre: 'Software',
          rating: 5,
          favorite: false,
        }}
        onSubmit={vi.fn()}
        onCancelEdit={onCancelEdit}
      />,
    );

    expect(screen.getByLabelText('Title')).toHaveValue('Refactoring');
    await user.click(screen.getByRole('button', { name: /cancel/i }));
    expect(onCancelEdit).toHaveBeenCalled();
  });
});
