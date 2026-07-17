# React vs. Angular — Side-by-Side Concepts Lab

The same **Book Tracker** app implemented twice — once in React 18, once in Angular 18 — plus an
interactive **Concept Translator** that maps every major React concept to its Angular equivalent
(or explains honestly why no equivalent exists).

Both trackers have identical features (list, debounced search, add/edit/delete, favorites, stats
dashboard), identical visual design (byte-identical CSS), and share one mock API — so **every
difference you find between the two codebases is a framework difference**, never an app difference.

```
RvsA/
├── mock-api/            # shared json-server backend (:3001) — both apps hit the same data
├── react-app/           # Book Tracker in React 18 + Vite + TS   (:5173)
├── angular-app/         # Book Tracker in Angular 18 standalone  (:4200)
├── concept-translator/  # ⭐ interactive React⇄Angular reference (:5175)
├── README.md            # you are here — includes the printable concept table
└── MIGRATION_NOTES.md   # "I know React, teach me Angular" (and the reverse)
```

## Quick start

Four terminals (or run them one at a time — each project is fully independent):

```bash
# 1 · Shared mock API — start this first
cd mock-api && npm install && npm start          # http://localhost:3001/books

# 2 · React Book Tracker
cd react-app && npm install && npm run dev       # http://localhost:5173

# 3 · Angular Book Tracker
cd angular-app && npm install && npm run dev     # http://localhost:4200

# 4 · Concept Translator (the star deliverable)
cd concept-translator && npm install && npm run dev   # http://localhost:5175
```

Open the two trackers side by side, use them identically, then open the translator and read the
code that produced what you just clicked.

### Tests

```bash
cd react-app && npm test         # Vitest + React Testing Library (12 tests)
cd angular-app && npm test       # Jasmine + Karma + TestBed (9 tests)
# headless CI/containers: CHROME_BIN=/path/to/chromium npm test
cd mock-api && npm run reset     # restore seed data (json-server mutates db.json)
```

## The Concept Map (printable reference)

Legend: ✅ direct equivalent · 🟡 partial (same job, different shape) · ❌ no direct equivalent

| # | React concept | Angular equivalent | Eq. | The one-line translation |
|---|---|---|---|---|
| 1 | Function component returning JSX | Class + `@Component` decorator + template | ✅ | Props-in/UI-out function vs. class with compiler-analyzed template DSL |
| 2 | Props (data + callbacks down) | `input()` / `output()` (`@Input`/`@Output`) | ✅ | One primitive (functions) vs. typed, direction-aware channels; callbacks down vs. events up |
| 3 | JSX conditionals / `.map()` + `key` | `@if` / `@for` + `track` (legacy `*ngIf`/`*ngFor`) | ✅ | "It's just JavaScript" vs. compiled control flow; `key` is a warning, `track` is a compile error |
| 4 | Controlled components / React Hook Form | Reactive Forms (built in) | 🟡 | Hand-rolled state + validation vs. `FormGroup` model with declarative `Validators` |
| 5 | `useState` | component property + `signal()` / `computed()` | ✅ | Re-render-the-function vs. notify-exactly-the-readers |
| 6 | `useEffect` (+ cleanup) | `ngOnInit`/`ngOnDestroy` + `effect()` | 🟡 | One dependency-driven primitive vs. named lifecycle moments; `effect()` is the true twin — auto-tracked, no dep array |
| 7 | `useContext` + Provider | DI: `@Injectable` + `inject()` | 🟡 | Context transports a value you built; DI constructs, scopes, and delivers it |
| 8 | Custom hooks | Injectable services + RxJS operators | 🟡 | **The analogy breaks**: hooks are per-caller state wired into the host's lifecycle; services are shared instances that can't tap a component's lifecycle from outside |
| 9 | Virtual DOM + reconciliation | Zone.js dirty checking → Signals fine-grained reactivity | 🟡 | Recompute-and-diff (pull) vs. assume-and-check (pull) vs. subscribe-and-notify (push) |
| 10 | `React.memo` / `useMemo` / `useCallback` | `OnPush` + pure pipes + `computed()` | ✅ | Manual memoization of re-execution vs. pruning of re-checking; Angular never needs `useCallback` — class methods are created once |
| 11 | `useTransition` / `useDeferredValue` | — | ❌ | Concurrency solves a problem only React's re-render model has; Angular answers with OnPush/signals, RxJS stream shaping, and `@defer` |
| 12 | Context / Zustand (prop-drilling escape) | Hierarchical injectors (root vs. component providers) | 🟡 | Ecosystem stores outside the tree vs. one mechanism (the injector tree) at chosen scopes |
| 13 | Flux / Redux | NgRx (and SignalStore) | ✅ | The same pattern, ported; RxJS Effects replace thunks/middleware |
| 14 | `fetch`/Axios/React Query | `HttpClient` + RxJS observables | 🟡 | Eager single-value promises vs. lazy, cancellable, composable streams; React Query rebuilds the missing power |
| 15 | `AbortController` + effect cleanup | `switchMap` / `takeUntilDestroyed` / `async` pipe | ✅ | Manual abort-and-filter vs. cancellation-by-unsubscription — `switchMap` gives it "for free" |
| 16 | Error Boundaries | Global `ErrorHandler` + HTTP interceptors | 🟡 | Subtree-scoped render-error fallback vs. app-wide funnel that also sees async errors |
| 17 | Next.js SSR / Server Components | Angular SSR + hydration (ex-Universal) | 🟡 | RSC changes the component model (server-only components); Angular keeps one isomorphic model and optimizes delivery |
| 18 | React Router (a choice) | Angular Router (built in) | ✅ | Nearly 1:1 concepts; the difference is who decides — the ecosystem or the framework |
| 19 | Vitest + React Testing Library | TestBed + Jasmine/Karma (legacy) or Jest | ✅ | Render-and-query-like-a-user vs. configure-a-DI-container-and-swap-providers |

Each row in the **Concept Translator app** carries both code snippets, the WHY behind each design
choice, and links to the real files in the two apps where the concept is used in context.

## Where each concept lives in this repo

| Concept | React file | Angular file |
|---|---|---|
| Debounced search + cancellation | `react-app/src/hooks/useBookSearch.ts` + `useDebouncedValue.ts` | `angular-app/src/app/services/book-search.service.ts` |
| Shared state (favorites, books) | `react-app/src/state/BooksContext.tsx` + `booksReducer.ts` | `angular-app/src/app/services/books-store.service.ts` |
| Data access layer | `react-app/src/api/booksApi.ts` | `angular-app/src/app/services/books-api.service.ts` + `core/api-error.interceptor.ts` |
| Form + validation | `react-app/src/components/BookForm.tsx` | `angular-app/src/app/components/book-form.component.ts` |
| Error handling | `react-app/src/components/ErrorBoundary.tsx` + `domain/errors.ts` | `angular-app/src/app/core/global-error-handler.ts` + `core/errors.ts` |
| Memoized child | `react-app/src/components/BookCard.tsx` (React.memo) | `angular-app/src/app/components/book-card.component.ts` (OnPush) |
| List/conditional rendering | `react-app/src/components/BookList.tsx` | `angular-app/src/app/components/book-list.component.ts` |
| Composition root | `react-app/src/main.tsx` (JSX nesting) | `angular-app/src/main.ts` (providers array) |
| Tests | `react-app/src/**/*.test.ts(x)` | `angular-app/src/**/*.spec.ts` |

## Self-check questions

Try these out loud; full senior-interview-depth answers are in the translator's **✅ Self-Check**
tab (`concept-translator/src/data/selfCheck.ts`).

1. How does RxJS `switchMap` replace AbortController logic?
2. Why doesn't Angular need `React.memo` (or `useCallback`)?
3. What is the Angular equivalent of a custom hook — and where exactly does the analogy break?
4. Why is "`ngOnInit` is Angular's `useEffect`" wrong, and what is the correct mapping?
5. Why is "React Context is like an Angular service" a dangerous simplification?
6. Name the two moments a search request must be cancelled, and each framework's mechanism for both.
7. `React.memo` and `OnPush` both "skip work" — what work, exactly, does each skip?
8. Your dashboard has five widgets and one crashes: compare what each framework gives you out of the box.
9. Angular, Vue, and Solid all converged on signals — why did React explicitly reject them?
10. Steelman both "batteries included" and "choose your tools" for a 40-developer, 6-year product.

## Design notes

- **Same CSS, same API, same domain model** in both trackers — deliberate, so diffs are pure framework.
  (The design system is plain CSS rather than Tailwind to keep visual parity byte-identical and
  installs light; swap in Tailwind on both if you prefer utility classes.)
- **Comments are the curriculum**: every mapped file explains not just WHAT the equivalent is but
  WHY the framework made that design choice. Read `useBookSearch.ts` and
  `book-search.service.ts` back to back first — it's the best single pair in the repo.
- **Both trackers are deliberately client-only** (no router, no SSR) to keep the comparison
  focused; the routing/SSR rows in the translator show canonical snippets instead.
- Next step when you're ready: add a `/vue-app` and extend the translator's data files — the
  `ConceptRow` type in `concept-translator/src/data/types.ts` is framework-count-agnostic by design.
