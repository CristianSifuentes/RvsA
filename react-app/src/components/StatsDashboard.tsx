// Derived-state consumer. `stats` is computed in the provider with useMemo —
// the manual equivalent of the Angular version's `computed()` signal, which
// discovers its own dependencies and needs no dependency array.

import { useBooks } from '../state/BooksContext';

export function StatsDashboard() {
  const { stats } = useBooks();

  return (
    <section className="stats" aria-label="Statistics">
      <div className="stat-card">
        <span className="stat-value">{stats.total}</span>
        <span className="stat-label">Books</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{stats.favorites}</span>
        <span className="stat-label">Favorites</span>
      </div>
      <div className="stat-card">
        <span className="stat-value">{stats.averageRating || '—'}</span>
        <span className="stat-label">Avg rating</span>
      </div>
      <div className="stat-card genres">
        {/* List rendering is just JavaScript: an expression that maps to elements.
            Angular 17 writes this as @for (g of genres; track g.name) — a template
            construct with a mandatory track expression. React's `key` plays the
            same role but is only a warning if you forget it. */}
        {Object.entries(stats.byGenre).map(([genre, count]) => (
          <span key={genre} className="genre-chip">
            {genre} · {count}
          </span>
        ))}
        {stats.total === 0 && <span className="stat-label">No genres yet</span>}
      </div>
    </section>
  );
}
