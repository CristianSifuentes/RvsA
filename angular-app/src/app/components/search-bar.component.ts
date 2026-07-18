// Presentational component — the Angular twin of SearchBar.tsx.
//
// React props are function arguments; Angular inputs/outputs are class fields
// with framework metadata. The event-flow difference is the point: React
// passes a callback DOWN (`onChange`), Angular emits an event UP (`output()`),
// and the parent binds it with (search)="...". Same one-way data flow, two
// grammars for the return path.

import { ChangeDetectionStrategy, Component, output } from '@angular/core';

@Component({
  selector: 'app-search-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <input
      class="search"
      type="search"
      placeholder="Search books… (debounced 300ms)"
      aria-label="Search books"
      (input)="search.emit($any($event.target).value)"
    />
  `,
})
export class SearchBarComponent {
  // output() is the signal-era EventEmitter. The parent listens with
  // (search)="onSearch($event)" — template syntax instead of a prop.
  readonly search = output<string>();
}
