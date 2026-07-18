// Composition root. In React, "architecture" is component composition:
// a provider for shared state, a boundary for errors, and plain components
// wired by props. Angular's composition root is bootstrapApplication() +
// the providers array — configuration handed to a DI container instead of
// JSX nesting.

import { useState } from 'react';
import { Book, BookDraft } from './domain/book';
import { useBookSearch } from './hooks/useBookSearch';
import { useBooks } from './state/BooksContext';
import { BookForm } from './components/BookForm';
import { BookList } from './components/BookList';
import { SearchBar } from './components/SearchBar';
import { StatsDashboard } from './components/StatsDashboard';

export function App() {
  const [term, setTerm] = useState('');
  const [editing, setEditing] = useState<Book | null>(null);
  const { addBook, updateBook } = useBooks();

  // The whole debounce/cancel/fetch pipeline is one hook call.
  useBookSearch(term);

  async function handleSubmit(draft: BookDraft, id?: number) {
    if (id != null) {
      await updateBook({ ...draft, id });
      setEditing(null);
    } else {
      await addBook(draft);
    }
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>
          📚 Book Tracker <span className="badge badge-react">React 18</span>
        </h1>
        <p className="subtitle">
          Same app, two idioms — compare with the Angular version on :4200
        </p>
      </header>

      <SearchBar value={term} onChange={setTerm} />
      <StatsDashboard />
      <BookList onEdit={setEditing} />
      <BookForm editing={editing} onSubmit={handleSubmit} onCancelEdit={() => setEditing(null)} />
    </div>
  );
}
