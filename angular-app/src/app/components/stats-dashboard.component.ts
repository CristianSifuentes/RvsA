// Stats dashboard — the Angular twin of StatsDashboard.tsx.
//
// The component injects the store DIRECTLY (no useContext + provider pair)
// and reads signals in the template. With OnPush + signals, Angular re-renders
// exactly the bindings that read a changed signal — finer-grained than
// React's "re-run the whole component function and diff".

import { KeyValuePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { BooksStore } from '../services/books-store.service';

@Component({
  selector: 'app-stats-dashboard',
  standalone: true,
  imports: [KeyValuePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="stats" aria-label="Statistics">
      <div class="stat-card">
        <span class="stat-value">{{ store.stats().total }}</span>
        <span class="stat-label">Books</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ store.stats().favorites }}</span>
        <span class="stat-label">Favorites</span>
      </div>
      <div class="stat-card">
        <span class="stat-value">{{ store.stats().averageRating || '—' }}</span>
        <span class="stat-label">Avg rating</span>
      </div>
      <div class="stat-card genres">
        <!-- @for is Angular 17's control flow: a template construct with a
             MANDATORY track expression (React's key is only a warning).
             The keyvalue pipe is a "pure pipe" - memoized transformation,
             cousin of useMemo. -->
        @for (entry of store.stats().byGenre | keyvalue; track entry.key) {
          <span class="genre-chip">{{ entry.key }} · {{ entry.value }}</span>
        } @empty {
          <span class="stat-label">No genres yet</span>
        }
      </div>
    </section>
  `,
})
export class StatsDashboardComponent {
  protected readonly store = inject(BooksStore);
}
