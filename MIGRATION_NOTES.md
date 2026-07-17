# Migration Notes

Two guides in one file. Each is written as "you already think in framework A — here is how to
re-aim your instincts at framework B", using the code in this repo as the worked example.

---

## Part 1 — "I know React and I'm learning Angular"

### Re-aim these instincts

| Your React instinct | The Angular reflex to build |
|---|---|
| "I'll make a component" → write a function | Write a class with `@Component`; the template is a separate language with its own (compiler-checked) syntax |
| "Share logic" → extract a custom hook | Extract an `@Injectable` service; if the logic is stream-shaped (debounce, retry, polling), it's RxJS operators |
| "Share state" → Context + reducer, or Zustand | A `providedIn: 'root'` service holding signals; scoped state = provide the service at component level |
| "Derived data" → `useMemo(fn, [deps])` | `computed(fn)` — no dependency array, it tracks what it reads |
| "Side effect" → `useEffect` | Ask WHICH effect: run-once setup → `ngOnInit`; teardown → `ngOnDestroy`; react-to-signal-changes → `effect()`; react-to-input-changes → `effect()` reading a signal input |
| "Fetch data" → `fetch` in an effect + AbortController | Inject `HttpClient`, return an Observable, let `switchMap`/`async` pipe handle cancellation |
| "Stabilize identity" → `useCallback`/`useMemo` | Delete this instinct. Class methods and service instances are created once — identity is stable by construction |
| "Performance" → `React.memo` | `ChangeDetectionStrategy.OnPush` on presentational components + signals everywhere |
| "Catch errors" → wrap in an Error Boundary | Register one global `ErrorHandler` + an HTTP interceptor; per-widget fallback is state you design |

### The four walls you will hit (in order)

1. **RxJS.** The steepest hill, and the one worth climbing first. Anchor it to something you
   already do: `switchMap` **is** your AbortController-in-cleanup pattern, `debounceTime` **is**
   your `useDebouncedValue` hook, `takeUntilDestroyed` **is** your unmount cleanup. Read
   `react-app/src/hooks/useBookSearch.ts` then `angular-app/src/app/services/book-search.service.ts`
   — 70 lines of manual choreography becoming 5 operators is the whole sales pitch.
2. **Dependency injection.** Not just "how I get a service" — WHERE you provide it decides its
   lifetime. `providedIn: 'root'` = app singleton (survives route changes — watch for stale
   state). `providers: [X]` on a component = fresh instance per component, destroyed with it
   (this is the Context-scoping you're missing).
3. **Decorators and classes.** State lives on `this`, not in closures. There are no stale
   captures — but also no "just close over it"; everything shared must be injected or passed.
4. **The template DSL.** You can't `console.log` mid-template or inline arbitrary JS. The payoff:
   `strictTemplates` type-checks every binding at compile time — a whole bug class React catches
   at runtime (or never).

### What will delight you

- `switchMap` making request races unrepresentable.
- Reactive Forms: cross-field/async validation without picking a library.
- `ng update`: framework upgrades with codemods instead of migration weekends.
- Signals: if you've used Preact signals or Solid, Angular's `signal()`/`computed()`/`effect()`
  will feel instantly familiar — Angular converged on the same model.

### False friends to memorize (details in the translator's ⚠️ tab)

`ngOnInit` ≠ `useEffect` (once vs. every-dep-change) · services ≠ Context (singleton store vs.
transported value) · `[(ngModel)]` ≠ controlled component (sugar vs. explicit loop) ·
`OnPush` ≠ `React.memo` (skips checking vs. skips re-executing) · `track` ≠ `key` (compile error
vs. console warning).

---

## Part 2 — "I know Angular and I'm learning React"

### Re-aim these instincts

| Your Angular instinct | The React reflex to build |
|---|---|
| "I'll make a component" → class + decorator + template | Write a function returning JSX; there is no template language — conditionals are ternaries, loops are `.map()` |
| "Share logic" → create a service | Write a custom hook. Key mental shift: every CALLER gets its own state and lifecycle wiring — it's a per-instance service you never register |
| "Share state" → root service | Choose (yes, choose): Context + reducer for low-churn state, Zustand/Jotai for a real store, React Query for server state. "Which library?" is a genuine architectural decision in React |
| "Inject a dependency" → constructor/`inject()` | Import the module, call the hook, or receive it as a prop. Testing swaps modules/mocks, not providers |
| "Derived data" → `computed()` | `useMemo(fn, [deps])` — and YOU maintain the dependency array (lint helps; the React Compiler is making this automatic) |
| "Side effect on init" → `ngOnInit` | `useEffect(fn, [])` — and expect it to run twice in dev under StrictMode; write cleanup from day one |
| "HTTP" → inject HttpClient | Write a small service layer over `fetch` (see `react-app/src/api/booksApi.ts`) or adopt React Query; there is no interceptor — build a `request()` chokepoint yourself |
| "Debounced stream" → RxJS operators | Compose hooks: a debounce hook + an effect with AbortController (see `useBookSearch.ts`). No streams unless you bring RxJS yourself |
| "Global error funnel" → ErrorHandler | There is none. Error Boundaries catch render errors per subtree; async errors are yours to route into state + `window.onunhandledrejection` for reporting |

### The four walls you will hit (in order)

1. **Freedom without guardrails.** No injector, no template compiler, no blessed project layout —
   architecture is whatever your team enforces. The discipline Angular imposed, you now impose.
2. **Hook rules and closures.** Hooks must be called unconditionally at the top level; effects
   capture stale values if the dependency array lies. Debugging shifts from "what triggered change
   detection?" to "why did this re-render / which closure is stale?".
3. **Choosing libraries.** Router, forms, data fetching, state — each is a decision with real
   trade-offs. Budget actual time for it; resist recreating Angular by installing one of
   everything.
4. **Manual cleanup.** No `async` pipe, no `takeUntilDestroyed`. Every subscription-like thing you
   start in an effect, you tear down in its cleanup — StrictMode's double-invoke exists precisely
   to catch you forgetting.

### What will delight you

- The feedback loop: Vite + a function component is seconds from idea to pixels.
- JSX freedom: components are values — put them in arrays, pass them as props, no `TemplateRef`.
- The ecosystem: whatever you need exists, usually in three competing flavors.
- Testing without TestBed: `render(<Comp prop={x} />)` and you're done — compare
  `BookForm.test.tsx` with `book-form.component.spec.ts`.

### Reading order in this repo

1. `angular-app/src/app/services/book-search.service.ts` → `react-app/src/hooks/useBookSearch.ts`
   (your `switchMap` habits, hand-rolled)
2. `books-store.service.ts` → `BooksContext.tsx` + `booksReducer.ts` (your service, exploded into
   reducer + transport + memoization)
3. `book-form.component.ts` → `BookForm.tsx` (life without Reactive Forms)
4. `global-error-handler.ts` → `ErrorBoundary.tsx` (funnel vs. walls)

---

## Shared advice for both directions

- **Translate problems, not lines.** "How do I debounce a search against a cancellable request?"
  has a great answer in both frameworks; "what is the Angular `useCallback`?" does not (the honest
  answer is "delete the need for it").
- **Learn the reactivity model first** (translator → 🧠 Mental Models). Every confusing API in
  either framework becomes obvious once you know how the UI learns state changed.
- **Keep this repo open in two panes.** Same feature, same behavior, same CSS — only the idioms
  differ. That contrast is the fastest teacher available.
