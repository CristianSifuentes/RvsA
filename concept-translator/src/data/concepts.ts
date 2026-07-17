import { ConceptRow } from './types';

// The full React ⇄ Angular concept map. Every row's `files` point at REAL
// code in this repo — the two Book Tracker apps implement each concept in
// context.

export const concepts: ConceptRow[] = [
  // ══════════════════ Components & Templates ══════════════════
  {
    id: 'component-model',
    title: 'Component model',
    category: 'Components & Templates',
    equivalence: 'direct',
    react: {
      label: 'Function returning JSX',
      code: `interface Props { value: string; onChange: (v: string) => void }

export function SearchBar({ value, onChange }: Props) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}`,
      explanation:
        'A component is literally a function: props in, UI description out. No registration, no metadata — export it and call it as JSX.',
      files: ['react-app/src/components/SearchBar.tsx'],
    },
    angular: {
      label: 'Class + @Component decorator + template',
      code: `@Component({
  selector: 'app-search-bar',
  standalone: true,
  template: \`
    <input (input)="search.emit($any($event.target).value)" />
  \`,
})
export class SearchBarComponent {
  readonly search = output<string>();
}`,
      explanation:
        'A component is a class with framework metadata. The template is a separate DSL the compiler statically analyzes and turns into optimal DOM instructions.',
      files: ['angular-app/src/app/components/search-bar.component.ts'],
    },
    why:
      'React bets on "it\'s just JavaScript": maximum expressiveness, minimum framework surface. Angular bets on a compilable template language: less freedom, but the compiler can verify bindings (strictTemplates), optimize rendering, and tooling can understand templates statically.',
  },
  {
    id: 'props-inputs-outputs',
    title: 'Props vs @Input/@Output',
    category: 'Components & Templates',
    equivalence: 'direct',
    react: {
      label: 'Props down, callbacks down (called up)',
      code: `<BookCard
  book={book}
  onToggleFavorite={toggleFavorite}  // parent passes a function
  onDelete={removeBook}
/>
// child simply calls props.onToggleFavorite(book)`,
      explanation:
        'Data and behavior travel the same way: as props. "Events" are just functions the parent handed down — there is no event system.',
      files: ['react-app/src/components/BookCard.tsx', 'react-app/src/components/BookList.tsx'],
    },
    angular: {
      label: 'input() down, output() events up',
      code: `<app-book-card
  [book]="book"
  (toggleFavorite)="store.toggleFavorite($event)"
  (delete)="store.removeBook($event)"
/>
// child: readonly book = input.required<Book>();
//        readonly delete = output<number>();`,
      explanation:
        'Inputs and outputs are declared, typed, compiler-checked channels. Outputs are real events the parent binds with (event)="handler($event)".',
      files: ['angular-app/src/app/components/book-card.component.ts'],
    },
    why:
      'Same one-way data flow, two grammars for the return path. React keeps a single primitive (the function) for everything. Angular splits data from events so the compiler knows the direction of every binding — that is what makes [(two-way)] sugar and template type-checking possible.',
  },
  {
    id: 'conditional-list-rendering',
    title: 'Conditional & list rendering',
    category: 'Components & Templates',
    equivalence: 'direct',
    react: {
      label: 'JSX expressions: ternary, &&, .map()',
      code: `if (status === 'loading') return <p>Loading…</p>;
return (
  <div>
    {books.map((book) => (
      <BookCard key={book.id} book={book} />
    ))}
  </div>
);`,
      explanation:
        'No template syntax to learn — conditionals are JavaScript control flow, lists are .map(). `key` helps reconciliation but forgetting it is only a console warning.',
      files: ['react-app/src/components/BookList.tsx'],
    },
    angular: {
      label: '@if/@for (v17+) — *ngIf/*ngFor (legacy)',
      code: `@if (store.status() === 'loading') {
  <p>Loading…</p>
} @else {
  @for (book of store.books(); track book.id) {
    <app-book-card [book]="book" />
  } @empty { <p>No books.</p> }
}
<!-- legacy: <div *ngFor="let b of books; trackBy: trackById"> -->`,
      explanation:
        'Built-in control flow blocks compiled by the framework. `track` is mandatory — the compiler refuses an untracked @for. @empty handles the zero-item case declaratively.',
      files: ['angular-app/src/app/components/book-list.component.ts'],
    },
    why:
      'Angular 17\'s @if/@for exist precisely because *ngIf/*ngFor (structural directives) were hard to teach and slow to check. The new syntax is Angular admitting JSX-style ergonomics were right — while keeping the compiled-template advantage of enforcing `track` for list performance.',
  },
  {
    id: 'forms',
    title: 'Forms & validation',
    category: 'Components & Templates',
    equivalence: 'partial',
    react: {
      label: 'Controlled components (or React Hook Form)',
      code: `const [draft, setDraft] = useState(emptyDraft);
const errors = validateDraft(draft); // hand-written

<input
  value={draft.title}
  onChange={(e) => set('title', e.target.value)}
/>
{errors.title && <p>{errors.title}</p>}`,
      explanation:
        'React ships nothing for forms. State in useState, validation hand-rolled, or you pick React Hook Form / Formik from the ecosystem.',
      files: ['react-app/src/components/BookForm.tsx'],
    },
    angular: {
      label: 'Reactive Forms (built in)',
      code: `form = this.fb.group({
  title: ['', Validators.required],
  year: [2024, [Validators.min(1000), Validators.max(2027)]],
});

<input formControlName="title" />
@if (form.controls.title.invalid) { <p>Title is required.</p> }`,
      explanation:
        'A full form model in the framework: FormGroup tracks value, validity, touched/dirty; validators are declarative; valueChanges is an observable stream.',
      files: ['angular-app/src/app/components/book-form.component.ts'],
    },
    why:
      'Forms are where "batteries included" pays off most visibly. Angular\'s version costs more to learn but scales to cross-field validators, async validators, and dynamic form arrays without new dependencies. React\'s hand-rolled version is transparent — every behavior is code you wrote — until complexity pushes you to a library anyway.',
  },

  // ══════════════════ State & Reactivity ══════════════════
  {
    id: 'usestate-signals',
    title: 'useState vs properties + Signals',
    category: 'State & Reactivity',
    equivalence: 'direct',
    react: {
      label: 'useState',
      code: `const [term, setTerm] = useState('');
const [editing, setEditing] = useState<Book | null>(null);

setTerm('dune');       // schedules a re-render of this component
setEditing(book);`,
      explanation:
        'State is a slot React associates with this component instance. Updating it schedules a re-render: the whole function runs again and the output is diffed.',
      files: ['react-app/src/App.tsx'],
    },
    angular: {
      label: 'signal() / computed()',
      code: `readonly editing = signal<Book | null>(null);
readonly stats = computed(() => computeStats(this.books()));

this.editing.set(book);      // marks ONLY dependent bindings dirty
this.books.update(bs => [...bs, book]);`,
      explanation:
        'A signal is a reactive value with subscribers. Setting it notifies exactly the templates and computeds that read it — no component-wide re-run.',
      files: ['angular-app/src/app/app.component.ts', 'angular-app/src/app/services/books-store.service.ts'],
    },
    why:
      'useState answers "when did state change?" with "re-run the component and diff". Signals answer with a dependency graph: the framework knows precisely which bindings read which value. That is why Angular can skip work React must diff to discover — and why Angular is migrating its whole reactivity story onto signals.',
  },
  {
    id: 'useeffect-lifecycle',
    title: 'useEffect vs lifecycle hooks + effect()',
    category: 'State & Reactivity',
    equivalence: 'partial',
    react: {
      label: 'useEffect (+ cleanup)',
      code: `useEffect(() => {
  const controller = new AbortController();
  booksApi.list(term, controller.signal).then(...);
  return () => controller.abort();   // cleanup
}, [term]);   // re-runs whenever term changes`,
      explanation:
        'One primitive for ALL side effects: mount, update, unmount are the same API. The dependency array decides when it re-runs; the returned function cleans up before each re-run and on unmount.',
      files: ['react-app/src/hooks/useBookSearch.ts', 'react-app/src/hooks/useDebouncedValue.ts'],
    },
    angular: {
      label: 'ngOnInit/ngOnDestroy + effect()',
      code: `ngOnInit()    { /* once, after inputs are set */ }
ngOnDestroy() { this.sub.unsubscribe(); }

// signal-era: reacts to whatever signals it READS — no dep array
effect(() => {
  const book = this.editing();
  book ? this.form.setValue(book) : this.form.reset();
});`,
      explanation:
        'Named lifecycle moments (init, destroy, changes) instead of one primitive. effect() adds signal-reactive behavior: it tracks its own dependencies automatically.',
      files: ['angular-app/src/app/components/book-form.component.ts', 'angular-app/src/app/services/book-search.service.ts'],
    },
    why:
      'FALSE FRIEND: ngOnInit is NOT useEffect(fn, []) plus re-runs — it runs exactly once. useEffect unifies the lifecycle around data dependencies ("sync with X"); Angular names the moments ("when created", "when destroyed"). Angular\'s effect() is the closer twin of useEffect — but with automatic dependency tracking instead of a hand-maintained array.',
  },
  {
    id: 'usecontext-di',
    title: 'useContext vs dependency injection',
    category: 'State & Reactivity',
    equivalence: 'partial',
    react: {
      label: 'createContext + Provider + useContext',
      code: `const BooksContext = createContext<Value | undefined>(undefined);

<BooksProvider>          {/* must wrap the subtree */}
  <App />
</BooksProvider>

const { books, addBook } = useBooks(); // useContext inside`,
      explanation:
        'Context TRANSPORTS a value down the tree — you still create the value yourself (here: useReducer in the provider). Every consumer re-renders when the context value changes.',
      files: ['react-app/src/state/BooksContext.tsx'],
    },
    angular: {
      label: '@Injectable + inject()',
      code: `@Injectable({ providedIn: 'root' })
export class BooksStore { /* signals + methods */ }

// any component, no wrapper needed:
private readonly store = inject(BooksStore);`,
      explanation:
        'The DI container both CREATES the instance (lazily, as a singleton by default) and delivers it anywhere. Hierarchical providers can scope instances to subtrees — which is exactly what nested Context providers do.',
      files: ['angular-app/src/app/services/books-store.service.ts', 'angular-app/src/app/components/stats-dashboard.component.ts'],
    },
    why:
      'Both solve prop drilling, but DI is a superset: it constructs, scopes, and can substitute implementations (mock services in tests, platform-specific providers). Context only transports what you already built. The React ecosystem fills the gap with external stores (Zustand, Jotai) that skip Context entirely for state.',
  },
  {
    id: 'rendering-model',
    title: 'Rendering: VDOM vs Zone.js vs Signals',
    category: 'State & Reactivity',
    equivalence: 'partial',
    react: {
      label: 'Virtual DOM + reconciliation',
      code: `// setState schedules a render
setBooks(next);
// React re-RUNS the component function,
// diffs the new element tree against the old one,
// and patches only the changed DOM nodes.`,
      explanation:
        'Change detection by re-execution: cheap to reason about (render is a pure function of state), with the diff as the price. React never knows WHAT changed — it recomputes and compares.',
      files: ['react-app/src/App.tsx'],
    },
    angular: {
      label: 'Zone.js dirty-checking → Signals fine-grained',
      code: `// Zone.js era: any async event (click, XHR, timer)
// triggers change detection over the component tree,
// re-evaluating template bindings (OnPush prunes subtrees).

// Signals era:
count.set(5); // marks ONLY bindings that read count() dirty`,
      explanation:
        'Zone.js patches browser APIs to learn "something MAY have changed", then checks bindings. Signals invert it: the write itself tells the framework exactly which views are stale — no zone, no tree walk.',
      files: ['angular-app/src/app/services/books-store.service.ts'],
    },
    why:
      'Three answers to "how do we know the UI is stale?": React re-renders and diffs (pull), Zone.js assumes-and-checks (pull, coarser), Signals subscribe (push, precise). Signals are the industry convergence point — Vue, Solid, Preact, and Angular all landed there; React remains deliberately re-render-based, betting the compiler (React Compiler) can optimize re-execution instead.',
  },
  {
    id: 'memoization',
    title: 'memo/useMemo/useCallback vs OnPush + pipes + computed',
    category: 'State & Reactivity',
    equivalence: 'direct',
    react: {
      label: 'Manual memoization',
      code: `export const BookCard = memo(function BookCard(props) {...});

const stats = useMemo(() => computeStats(books), [books]);

const addBook = useCallback(async (draft) => {...}, []);`,
      explanation:
        'Opt-out of re-render work by hand: memo() shallow-compares props, useMemo caches values, useCallback stabilizes function identity so memo() downstream isn\'t defeated.',
      files: ['react-app/src/components/BookCard.tsx', 'react-app/src/state/BooksContext.tsx'],
    },
    angular: {
      label: 'OnPush + pure pipes + computed()',
      code: `@Component({ changeDetection: ChangeDetectionStrategy.OnPush })

readonly stats = computed(() => computeStats(this.books()));

{{ byGenre | keyvalue }}  // pure pipe: memoized transform`,
      explanation:
        'OnPush skips a component until its inputs change (React.memo\'s twin). computed() caches until a read signal changes — no dependency array to maintain. Pure pipes memoize template transforms.',
      files: ['angular-app/src/app/components/book-card.component.ts', 'angular-app/src/app/services/books-store.service.ts'],
    },
    why:
      'Why doesn\'t Angular need useCallback? Class methods and service instances are created ONCE — identity is stable by construction, whereas React recreates every closure on every render. The interview answer: React memoizes because re-execution is its default; Angular\'s units of work persist, so only re-CHECKING needs pruning (OnPush), and signals make even that automatic.',
  },
  {
    id: 'concurrent-rendering',
    title: 'Concurrent rendering (useTransition/useDeferredValue)',
    category: 'State & Reactivity',
    equivalence: 'none',
    noEquivalentReason:
      'Concurrent rendering only makes sense in React\'s model, where rendering IS re-executing component functions — so React can pause, abandon, or replay that work at different priorities. Angular never re-runs components; it patches DOM from dirty bindings, work too small and direct to need scheduling tiers. Angular\'s answers to "keep the UI responsive" are different tools: OnPush/signals to shrink work, RxJS operators (debounce, audit) to shape event streams, @defer blocks for lazy template chunks, and afterNextRender for post-paint work.',
    react: {
      label: 'useTransition / useDeferredValue',
      code: `const [isPending, startTransition] = useTransition();

startTransition(() => {
  setFilter(input);   // low priority: interruptible render
});

const deferredTerm = useDeferredValue(term); // lag behind`,
      explanation:
        'Marks updates as non-urgent so React can interrupt their render if urgent input arrives — keeping typing smooth while a heavy list re-renders in the background.',
      files: ['react-app/src/hooks/useDebouncedValue.ts'],
    },
    angular: {
      label: 'NO DIRECT EQUIVALENT',
      code: `// Different problem decomposition:
@defer (on viewport) { <app-heavy-chart /> }  // lazy chunks
term$.pipe(debounceTime(300))                  // shape the stream
// + OnPush / signals keep per-change work tiny`,
      explanation:
        'Angular has no priority-based interruptible renderer — and doesn\'t need one, because it never re-executes whole component trees.',
      files: ['angular-app/src/app/services/book-search.service.ts'],
    },
    why:
      'The deepest philosophical row in the table: concurrency is React solving a problem its own rendering model created. When a framework updates DOM from a dependency graph (Angular signals, Solid), there is no large render to interrupt. Neither approach is "better" — they are different bets on where UI complexity should live: in a smart scheduler (React) or in a precise reactivity graph (Angular).',
  },
  {
    id: 'prop-drilling',
    title: 'Prop drilling solutions: Context/Zustand vs hierarchical DI',
    category: 'State & Reactivity',
    equivalence: 'partial',
    react: {
      label: 'Context (built in) or external stores',
      code: `// Context: transport through the tree
const value = useContext(BooksContext);

// Zustand: store OUTSIDE the tree, subscribe by selector
const books = useBookStore((s) => s.books);`,
      explanation:
        'Context re-renders every consumer on any value change, so ecosystem stores (Zustand, Jotai) bypass it: state lives outside React and components subscribe to slices.',
      files: ['react-app/src/state/BooksContext.tsx'],
    },
    angular: {
      label: 'Hierarchical injectors',
      code: `@Injectable({ providedIn: 'root' })  // app singleton
export class BooksStore {}

@Component({ providers: [BooksStore] })  // NEW instance,
export class WizardComponent {}          // scoped to this subtree`,
      explanation:
        'One mechanism covers both cases: root providers behave like a global store, component providers behave like a scoped Context — resolution walks UP the injector tree exactly like Context lookup.',
      files: ['angular-app/src/app/services/books-store.service.ts'],
    },
    why:
      'Angular\'s injector tree IS React\'s context tree, generalized: it also constructs instances, controls lifetimes (a component-provided service dies with the component), and swaps implementations by token. React keeps the primitive minimal and lets the ecosystem compete — which is why "which state library?" is a React interview question and not an Angular one.',
  },
  {
    id: 'redux-ngrx',
    title: 'Flux/Redux vs NgRx',
    category: 'State & Reactivity',
    equivalence: 'direct',
    react: {
      label: 'Redux (or useReducer for Redux-lite)',
      code: `// this repo uses the built-in Redux-lite:
dispatch({ type: 'BOOK_ADDED', book });

function booksReducer(state, action) {
  switch (action.type) {
    case 'BOOK_ADDED':
      return { ...state, books: [...state.books, action.book] };
  }
}`,
      explanation:
        'Actions through one funnel, pure reducer computes next state. Redux Toolkit adds createSlice; middleware/thunks handle async.',
      files: ['react-app/src/state/booksReducer.ts', 'react-app/src/state/BooksContext.tsx'],
    },
    angular: {
      label: 'NgRx (same pattern, RxJS ergonomics)',
      code: `const booksReducer = createReducer(initialState,
  on(BookActions.added, (state, { book }) =>
    ({ ...state, books: [...state.books, book] })),
);
// side effects as observable streams:
loadBooks$ = createEffect(() => this.actions$.pipe(
  ofType(BookActions.load),
  switchMap(() => this.api.list('')),
));`,
      explanation:
        'Literally the Redux pattern (actions, reducers, selectors) with RxJS Effects replacing thunks/sagas and DI delivering the store. NgRx SignalStore is the lighter, signals-first successor.',
      files: ['angular-app/src/app/services/books-store.service.ts'],
    },
    why:
      'The closest one-to-one row in the table — NgRx is an explicit port of Redux. The ergonomic difference is async: Redux bolts on middleware, NgRx models side effects as first-class observable streams (Effects), which composes beautifully if you know RxJS and is a wall if you don\'t. Both ecosystems now push lighter defaults (Zustand / SignalStore) for most apps.',
  },

  // ══════════════════ Reusable Logic ══════════════════
  {
    id: 'custom-hooks',
    title: 'Custom hooks vs services + RxJS operators',
    category: 'Reusable Logic',
    equivalence: 'partial',
    react: {
      label: 'Custom hooks',
      code: `export function useDebouncedValue<T>(value: T, ms = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return debounced;
}
// any component: const q = useDebouncedValue(term);`,
      explanation:
        'A function that composes React\'s own primitives. Each CALLER gets its own isolated state and lifecycle wiring — the hook rides its host component\'s lifecycle.',
      files: ['react-app/src/hooks/useDebouncedValue.ts', 'react-app/src/hooks/useBookSearch.ts'],
    },
    angular: {
      label: 'Injectable services + RxJS operators',
      code: `@Injectable({ providedIn: 'root' })
export class BookSearchService {
  private readonly term$ = new Subject<string>();
  constructor() {
    this.term$.pipe(
      debounceTime(300), distinctUntilChanged(),
      switchMap((t) => this.api.list(t)),
    ).subscribe((books) => this.store.setBooks(books));
  }
}`,
      explanation:
        'Reusable logic lives in classes (services) and composable stream operators. A custom RxJS operator is the closest thing to a "hook for streams".',
      files: ['angular-app/src/app/services/book-search.service.ts'],
    },
    why:
      'WHERE THE ANALOGY BREAKS: a hook is per-caller stateful AND lifecycle-coupled — calling useDebouncedValue in five components creates five independent debouncers, each auto-cleaned on its host\'s unmount. A root service is ONE instance, and it cannot tap into an arbitrary component\'s lifecycle from outside. Angular approximates per-caller behavior with component-level providers, and signal-based composition functions are narrowing the gap — but hooks as a primitive have no true Angular twin.',
  },

  // ══════════════════ Data & Effects ══════════════════
  {
    id: 'data-fetching',
    title: 'Data fetching: fetch/React Query vs HttpClient/RxJS',
    category: 'Data & Effects',
    equivalence: 'partial',
    react: {
      label: 'fetch + hand-rolled service layer (or React Query)',
      code: `// promises: eager, one value, no built-in cancel
async function list(query: string, signal?: AbortSignal) {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new HttpError(res.status);
  return res.json();
}
// React Query adds caching/retries/invalidation on top`,
      explanation:
        'React ships no HTTP story. Teams layer fetch/Axios into services, then usually adopt React Query/SWR for caching, deduping, and lifecycle-aware fetching.',
      files: ['react-app/src/api/booksApi.ts'],
    },
    angular: {
      label: 'HttpClient (built in) + observables',
      code: `list(query: string): Observable<Book[]> {
  return this.http.get<Book[]>(url, { params: { q: query } });
}
// cold: nothing happens until .subscribe()
// unsubscribe() CANCELS the request
// composes: .pipe(retry(2), map(...), catchError(...))`,
      explanation:
        'Observables are lazy, cancellable, multi-value streams. HTTP is just a one-emission stream, which lets requests compose with time operators (debounce, switchMap, retry).',
      files: ['angular-app/src/app/services/books-api.service.ts'],
    },
    why:
      'Promises vs observables is eager vs lazy, single-value vs stream, no-cancel vs cancel-by-unsubscribe. For one request, promises are simpler and RxJS is overkill. For requests INTERACTING WITH TIME (search-as-you-type, polling, retry/backoff), observables collapse whole custom hooks into operator chains. React Query is the ecosystem rebuilding that power on the promise side.',
  },
  {
    id: 'cleanup-cancellation',
    title: 'Cleanup: AbortController vs takeUntil/async pipe',
    category: 'Data & Effects',
    equivalence: 'direct',
    react: {
      label: 'useEffect cleanup + AbortController',
      code: `useEffect(() => {
  const controller = new AbortController();
  booksApi.list(term, controller.signal)
    .then(setBooks)
    .catch((e) => { if (!isAbortError(e)) setError(e); });
  return () => controller.abort();  // stale request dies here
}, [term]);`,
      explanation:
        'Manual: create a controller per request, abort in cleanup, and remember that aborts arrive as errors you must filter out.',
      files: ['react-app/src/hooks/useBookSearch.ts', 'react-app/src/domain/errors.ts'],
    },
    angular: {
      label: 'switchMap / takeUntilDestroyed / async pipe',
      code: `term$.pipe(
  switchMap((t) => api.list(t)),  // new term unsubscribes old req
  takeUntilDestroyed(),           // component death unsubscribes
)
// or in a template: {{ books$ | async }}
// async pipe subscribes AND unsubscribes for you`,
      explanation:
        'Cancellation is a property of unsubscription. switchMap handles supersession, takeUntilDestroyed handles destruction, the async pipe handles both for template streams.',
      files: ['angular-app/src/app/services/book-search.service.ts'],
    },
    why:
      'Same two cleanup moments in both frameworks — "a newer request replaced you" and "your owner was destroyed". React exposes them as one callback you fill in by hand; RxJS encodes them into operators so the failure mode (forgetting to abort → race condition, setState-after-unmount) is unrepresentable. This is the single best argument FOR RxJS\'s learning curve.',
  },

  // ══════════════════ Errors ══════════════════
  {
    id: 'error-handling',
    title: 'Error Boundaries vs ErrorHandler + interceptors',
    category: 'Errors',
    equivalence: 'partial',
    react: {
      label: 'Error Boundary (class component)',
      code: `class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    return this.state.error
      ? <Fallback error={this.state.error} />
      : this.props.children;
  }
}`,
      explanation:
        'Catches RENDER-phase errors in the subtree below it — not event handlers, not async code. Scoped: nest several boundaries to degrade sections independently.',
      files: ['react-app/src/components/ErrorBoundary.tsx'],
    },
    angular: {
      label: 'Global ErrorHandler + HTTP interceptor',
      code: `@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: unknown) { /* every unhandled error */ }
}
// + interceptor maps HTTP failures to typed errors app-wide:
next(req).pipe(catchError((e) => throwError(() => map(e))))`,
      explanation:
        'One funnel for ALL unhandled errors (templates, lifecycles, promises) + a dedicated HTTP layer. Global by design; per-section fallback UI is your own state.',
      files: ['angular-app/src/app/core/global-error-handler.ts', 'angular-app/src/app/core/api-error.interceptor.ts'],
    },
    why:
      'Component-tree scoping vs global funneling. React\'s boundaries make partial degradation trivial ("this widget crashed, the page lives") but silently miss async errors — the #1 boundary surprise. Angular guarantees nothing escapes the funnel but gives no per-subtree fallback primitive. Production apps in BOTH end up building the other half themselves.',
  },

  // ══════════════════ Ecosystem ══════════════════
  {
    id: 'routing',
    title: 'Routing: React Router vs Angular Router',
    category: 'Ecosystem',
    equivalence: 'direct',
    react: {
      label: 'React Router (a library you choose)',
      code: `const router = createBrowserRouter([
  { path: '/', element: <Home /> },
  { path: '/books/:id', element: <BookDetail />,
    loader: bookLoader },
]);
// or you pick TanStack Router, or Next.js file routing…`,
      explanation:
        'Routing is an ecosystem decision. React Router dominates, but Next/Remix file-based routing and TanStack Router are real alternatives with different data-loading stories.',
      files: ['react-app/src/App.tsx'],
    },
    angular: {
      label: 'Angular Router (built in)',
      code: `export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'books/:id',
    loadComponent: () => import('./book-detail.component'),
    canActivate: [authGuard], resolve: { book: bookResolver } },
];`,
      explanation:
        'One official router: guards, resolvers, lazy loading, nested outlets — standardized across every Angular app you will ever join.',
      files: ['angular-app/src/main.ts'],
    },
    why:
      'The purest library-vs-framework row. Concepts map almost 1:1 (routes, params, guards≈loader-redirects, outlets≈nested routes) — what differs is WHO decides. Every Angular app routes the same way; every React team re-makes the choice, which buys flexibility and costs consistency. (Neither Book Tracker needs routes — snippets here are canonical form.)',
  },
  {
    id: 'ssr',
    title: 'SSR: Next.js/Server Components vs Angular SSR',
    category: 'Ecosystem',
    equivalence: 'partial',
    react: {
      label: 'Next.js + React Server Components',
      code: `// app/books/page.tsx — runs ONLY on the server
export default async function BooksPage() {
  const books = await db.books.findAll(); // direct data access
  return <BookList books={books} />;       // zero client JS
}
'use client'; // opt a subtree back into the browser`,
      explanation:
        'SSR lives in frameworks built AROUND React (Next, Remix). Server Components go further than SSR: server-only components never ship their JS to the client.',
      files: ['react-app/src/main.tsx'],
    },
    angular: {
      label: 'Built-in SSR with hydration (ex-Universal)',
      code: `// ng add @angular/ssr
bootstrapApplication(AppComponent, {
  providers: [provideClientHydration()],
});
// same components render on server, hydrate in browser;
// incremental hydration: @defer (hydrate on viewport) { ... }`,
      explanation:
        'First-party SSR: the SAME app renders on the server and non-destructively hydrates. Incremental hydration defers chunks, but components still ship to the client.',
      files: ['angular-app/src/main.ts'],
    },
    why:
      'Both hydrate server HTML, but React Server Components change the programming MODEL — a component class of which the client knows nothing, with server/client boundaries in your architecture. Angular keeps one isomorphic model and optimizes delivery (event replay, incremental hydration). RSC is more radical; Angular SSR is more uniform. (Both Book Trackers are deliberately client-only — see the README.)',
  },
  {
    id: 'testing',
    title: 'Testing stacks',
    category: 'Ecosystem',
    equivalence: 'direct',
    react: {
      label: 'Vitest + React Testing Library',
      code: `render(<BookForm editing={null} onSubmit={onSubmit} />);
await user.click(screen.getByRole('button', { name: /add/i }));
expect(screen.getByText('Title is required.')).toBeInTheDocument();
// hooks: renderHook(() => useDebouncedValue('a', 300))`,
      explanation:
        'Test like a user: query by role/label, fire events, assert on the DOM. No DI container — render() in jsdom is the whole harness.',
      files: ['react-app/src/components/BookForm.test.tsx', 'react-app/src/hooks/useDebouncedValue.test.ts'],
    },
    angular: {
      label: 'Jasmine/Karma (legacy) → Jest/Web Test Runner + TestBed',
      code: `TestBed.configureTestingModule({ imports: [BookFormComponent] });
fixture = TestBed.createComponent(BookFormComponent);
fixture.componentRef.setInput('editing', book);
fixture.detectChanges();  // you drive change detection
http.expectOne('/books').flush(fakeBooks); // HttpTestingController`,
      explanation:
        'TestBed builds a real DI injector per spec, compiles templates, and lets you swap any provider for a double. HttpTestingController fakes the entire HTTP layer.',
      files: ['angular-app/src/app/components/book-form.component.spec.ts', 'angular-app/src/app/services/books-store.service.spec.ts'],
    },
    why:
      'The assertion styles are converging (Angular Testing Library exists; both use jsdom-ish runners as Karma retires). The real difference is the harness: React tests lean on function purity — render and look. Angular tests lean on DI — configure a container, substitute doubles by token. Compare booksReducer.test.ts (zero framework) with books-store.service.spec.ts (TestBed) in this repo for the sharpest contrast.',
  },
];
