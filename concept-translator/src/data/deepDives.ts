import { DeepDive } from './types';

// Five flagship features of the Book Tracker, shown as the REAL code from both
// apps (comments stripped for side-by-side readability — the files in the repo
// carry the full pedagogical commentary). Line counts are for the actual
// source files including comments.

export const deepDives: DeepDive[] = [
  {
    id: 'debounced-search',
    title: '1 · Debounced search with cancellation',
    reactFile: 'react-app/src/hooks/useBookSearch.ts (+ useDebouncedValue.ts)',
    angularFile: 'angular-app/src/app/services/book-search.service.ts',
    reactLines: 46 + 25,
    angularLines: 59,
    reactCode: `// useDebouncedValue.ts — the timer half
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(timer);      // cancel stale timer
  }, [value, delayMs]);
  return debounced;
}

// useBookSearch.ts — the fetch half
export function useBookSearch(term: string) {
  const { dispatch } = useBooks();
  const debouncedTerm = useDebouncedValue(term, 300);

  useEffect(() => {
    const controller = new AbortController();
    dispatch({ type: 'FETCH_START' });

    booksApi.list(debouncedTerm, controller.signal)
      .then((books) => dispatch({ type: 'FETCH_SUCCESS', books }))
      .catch((err) => {
        if (isAbortError(err)) return;     // aborts are not failures
        dispatch({ type: 'FETCH_ERROR', message: toMessage(err) });
      });

    return () => controller.abort();       // cancel stale request
  }, [debouncedTerm, dispatch]);
}`,
    angularCode: `@Injectable({ providedIn: 'root' })
export class BookSearchService {
  private readonly api = inject(BooksApiService);
  private readonly store = inject(BooksStore);
  private readonly term$ = new Subject<string>();

  constructor() {
    this.term$
      .pipe(
        debounceTime(300),          // = the entire useDebouncedValue hook
        distinctUntilChanged(),
        startWith(''),              // initial load
        tap(() => this.store.setLoading()),
        switchMap((term) =>         // = AbortController + abort-error branch
          this.api.list(term).pipe(
            catchError((err) => {
              this.store.setError(err);
              return EMPTY;         // keep the pipeline alive
            }),
          ),
        ),
        takeUntilDestroyed(),       // = unmount cleanup
      )
      .subscribe((books) => this.store.setBooks(books));
  }

  search(term: string): void {
    this.term$.next(term);
  }
}`,
    philosophy:
      'The React version manages TWO cancellation channels by hand: a timer (clearTimeout in one effect) and a request (controller.abort() in another), plus an "is this an abort?" branch because cancelled fetches reject. In RxJS all three disappear into operators: debounceTime cancels stale timers, switchMap cancels stale requests by UNSUBSCRIBING (an unsubscribed observable never emits — no error to filter), takeUntilDestroyed covers teardown. This is the canonical argument for RxJS: race conditions become unrepresentable rather than carefully avoided.',
  },
  {
    id: 'favorites-state',
    title: '2 · Global favorites state',
    reactFile: 'react-app/src/state/BooksContext.tsx (+ booksReducer.ts)',
    angularFile: 'angular-app/src/app/services/books-store.service.ts',
    reactLines: 108 + 51,
    angularLines: 92,
    reactCode: `// booksReducer.ts — the store logic (pure function)
export function booksReducer(state: BooksState, action: BooksAction) {
  switch (action.type) {
    case 'BOOK_UPDATED':
      return { ...state,
        books: state.books.map((b) =>
          b.id === action.book.id ? action.book : b) };
    // ...other arms
  }
}

// BooksContext.tsx — the transport + actions
const BooksContext = createContext<Value | undefined>(undefined);

export function BooksProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(booksReducer, initialBooksState);

  const toggleFavorite = useCallback(async (book: Book) => {
    // optimistic flip, roll back on failure
    dispatch({ type: 'BOOK_UPDATED',
               book: { ...book, favorite: !book.favorite } });
    try {
      await booksApi.toggleFavorite(book.id, !book.favorite);
    } catch (err) {
      dispatch({ type: 'BOOK_UPDATED', book });  // rollback
    }
  }, []);

  const stats = useMemo(() => computeStats(state.books), [state.books]);
  const value = useMemo(() => ({ ...state, stats, toggleFavorite /*...*/ }),
    [state, stats, toggleFavorite]);

  return <BooksContext.Provider value={value}>{children}</BooksContext.Provider>;
}

export function useBooks() {
  const ctx = useContext(BooksContext);
  if (!ctx) throw new Error('useBooks must be used inside <BooksProvider>');
  return ctx;
}`,
    angularCode: `@Injectable({ providedIn: 'root' })   // singleton, delivered by DI
export class BooksStore {
  private readonly api = inject(BooksApiService);

  private readonly booksSig = signal<Book[]>([]);
  readonly books = this.booksSig.asReadonly();

  // computed() = useMemo without the dependency array
  readonly stats = computed(() => computeStats(this.booksSig()));

  toggleFavorite(book: Book): void {
    // optimistic flip, roll back on failure — identical logic
    const flipped = { ...book, favorite: !book.favorite };
    this.booksSig.update((books) =>
      books.map((b) => (b.id === book.id ? flipped : b)));

    this.api.toggleFavorite(book.id, flipped.favorite).subscribe({
      error: () => {
        this.booksSig.update((books) =>
          books.map((b) => (b.id === book.id ? book : b)));  // rollback
      },
    });
  }
}
// any component:  private readonly store = inject(BooksStore);`,
    philosophy:
      'Count the moving parts. React: a reducer (store logic), a Context (transport), a Provider component (wiring), useCallback ×4 (stable identities), useMemo ×2 (derived value + context value), and a guard hook. Angular: one class. The DI container replaces the Provider/useContext pair, class methods replace useCallback (they are created once), computed() replaces useMemo, and providedIn: "root" replaces "remember to wrap your tree". The trade: React\'s version is fully explicit — every mechanism is visible in userland code; Angular\'s brevity rests on framework machinery you must learn once (injectors, signals).',
  },
  {
    id: 'data-fetching-states',
    title: '3 · Data fetching with loading/error states',
    reactFile: 'react-app/src/api/booksApi.ts (+ BookList.tsx)',
    angularFile: 'angular-app/src/app/services/books-api.service.ts (+ interceptor + book-list)',
    reactLines: 55 + 47,
    angularLines: 44 + 26 + 46,
    reactCode: `// booksApi.ts — hand-rolled service layer
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(BASE_URL + path, { headers, ...init });
  } catch (err) {
    if (isAbortError(err)) throw err;   // keep aborts distinguishable
    throw new NetworkError(err);
  }
  if (res.status === 404) throw new NotFoundError('Book');
  if (!res.ok) throw new HttpError(res.status);
  return res.json();
}

export const booksApi = {
  list: (q: string, signal?: AbortSignal) =>
    request<Book[]>('/books' + toQuery(q), { signal }),
  // create / update / remove...
};

// BookList.tsx — the three states, as early returns
if (status === 'loading' && books.length === 0)
  return <p className="hint">Loading books…</p>;
if (status === 'error')
  return <div role="alert"><h2>Could not load books</h2><p>{error}</p></div>;
if (books.length === 0)
  return <p className="hint">No books match.</p>;
return <div>{books.map((b) => <BookCard key={b.id} book={b} />)}</div>;`,
    angularCode: `// books-api.service.ts — HttpClient, no try/catch anywhere
@Injectable({ providedIn: 'root' })
export class BooksApiService {
  private readonly http = inject(HttpClient);
  list(query: string): Observable<Book[]> {
    let params = new HttpParams();
    if (query.trim()) params = params.set('q', query.trim());
    return this.http.get<Book[]>(BASE_URL + '/books', { params });
  }
}

// api-error.interceptor.ts — error mapping for EVERY request, once
export const apiErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err) => {
      if (err instanceof HttpErrorResponse) {
        if (err.status === 0)   return throwError(() => new NetworkError(err));
        if (err.status === 404) return throwError(() => new NotFoundError('Book'));
        return throwError(() => new HttpFailureError(err.status));
      }
      return throwError(() => err);
    }),
  );

<!-- book-list.component.ts — the three states, as @if blocks -->
@if (store.status() === 'loading' && store.books().length === 0) {
  <p class="hint">Loading books…</p>
} @else if (store.status() === 'error') {
  <div class="error-panel" role="alert">
    <h2>Could not load books</h2><p>{{ store.error() }}</p>
  </div>
} @else { ... }`,
    philosophy:
      'The UI halves are near-identical — early returns vs @if blocks rendering the same three states. The data halves show the mindset gap: React centralizes error mapping in a local request() helper that only OUR code uses; Angular registers an interceptor that every HttpClient call in the app flows through, including third-party libraries\'. Framework thinking: build a chokepoint into the platform. Library thinking: build a convention into your code.',
  },
  {
    id: 'form-validation',
    title: '4 · Form with validation',
    reactFile: 'react-app/src/components/BookForm.tsx',
    angularFile: 'angular-app/src/app/components/book-form.component.ts',
    reactLines: 162,
    angularLines: 139,
    reactCode: `// state + hand-written rules
const [draft, setDraft] = useState<BookDraft>(emptyDraft);
const [errors, setErrors] = useState<Record<string, string>>({});

export function validateDraft(draft: BookDraft) {
  const errors: Record<string, string> = {};
  if (!draft.title.trim()) errors.title = 'Title is required.';
  if (draft.year < 1000 || draft.year > MAX_YEAR)
    errors.year = 'Year must be between 1000 and ' + MAX_YEAR + '.';
  return errors;
}

// sync "editing" prop into the form
useEffect(() => {
  setDraft(editing ? withoutId(editing) : emptyDraft);
  setErrors({});
}, [editing]);

// controlled input: value down, onChange up — every keystroke
<input
  value={draft.title}
  onChange={(e) => set('title', e.target.value)}
  aria-invalid={!!errors.title}
/>
{errors.title && <p className="field-error">{errors.title}</p>}

// validate on submit
const fieldErrors = validateDraft(draft);
if (Object.keys(fieldErrors).length > 0) return setErrors(fieldErrors);`,
    angularCode: `// declarative model: rules live WITH the fields
protected readonly form = this.fb.group({
  title:  ['', Validators.required],
  author: ['', Validators.required],
  year:   [YEAR, [Validators.required,
                  Validators.min(1000), Validators.max(YEAR + 1)]],
  genre:  ['', Validators.required],
  rating: [3, [Validators.min(1), Validators.max(5)]],
});

// sync the "editing" input signal into the form
constructor() {
  effect(() => {
    const book = this.editing();
    book ? this.form.setValue(toFormValue(book)) : this.form.reset();
  });
}

<!-- template: bind by name; validity is tracked for you -->
<input id="title" formControlName="title"
       [attr.aria-invalid]="invalid('title')" />
@if (invalid('title')) {
  <p class="field-error">Title is required.</p>
}

// submit: the group already knows
if (this.form.invalid) return;
const draft = this.form.getRawValue();`,
    philosophy:
      'React\'s form is assembled from primitives you already know — state, a pure validate function, JSX — so there is nothing form-specific to learn and nothing given to you. Angular\'s FormGroup is a genuine model object: value, validity, touched/dirty, and an observable of changes, with validators as declarative metadata. Line counts are close on a 5-field form; the curves diverge with complexity — cross-field validators, async validators, and FormArray are one import away in Angular, a library decision in React.',
  },
  {
    id: 'error-fallback',
    title: '5 · Error fallback UI',
    reactFile: 'react-app/src/components/ErrorBoundary.tsx',
    angularFile: 'angular-app/src/app/core/global-error-handler.ts (+ interceptor)',
    reactLines: 51,
    angularLines: 28 + 26,
    reactCode: `// scope: the subtree BELOW this component, render phase only
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };                 // swap subtree for fallback
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  reset = () => this.setState({ error: null });

  render() {
    if (this.state.error) {
      return (
        <div className="error-panel" role="alert">
          <h2>Something went wrong</h2>
          <p>{this.state.error.message}</p>
          <button onClick={this.reset}>Try again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

// usage: <ErrorBoundary><BooksProvider>…</BooksProvider></ErrorBoundary>`,
    angularCode: `// scope: EVERYTHING — templates, lifecycles, async
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private readonly notifications = inject(NotificationService);
  private readonly zone = inject(NgZone);

  handleError(error: unknown): void {
    console.error('[GlobalErrorHandler]', error);
    const message =
      error instanceof Error ? error.message : 'Unexpected error';
    // may run outside Angular's zone; re-enter so the UI updates
    this.zone.run(() => this.notifications.show(message));
  }
}

// registration (main.ts): configuration, not composition
bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(withInterceptors([apiErrorInterceptor])),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
  ],
});

<!-- app.component.ts renders the banner from the signal -->
@if (notifications.message(); as message) {
  <div class="error-panel" role="alert">
    <h2>Something went wrong</h2><p>{{ message }}</p>
  </div>
}`,
    philosophy:
      'Two different questions. React asks "WHERE should the UI degrade?" — boundaries are components, so you place them like walls and each subtree fails independently; but async errors walk straight past them. Angular asks "WHAT happens to unhandled errors?" — one funnel guaranteed to see everything, with the banner as app state; but "only this widget crashed" is something you build yourself. Mature apps in both frameworks implement the other half by hand.',
  },
];
