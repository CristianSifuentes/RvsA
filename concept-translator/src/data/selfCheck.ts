import { SelfCheckQuestion } from './types';

// Interview-grade self-check. Try to answer OUT LOUD before revealing —
// each answer is the level of depth a senior interview expects.

export const selfCheckQuestions: SelfCheckQuestion[] = [
  {
    id: 'switchmap-abort',
    question: 'How does RxJS switchMap replace AbortController logic?',
    answer:
      'AbortController cancellation is manual: create a controller per request, call abort() in the effect cleanup when a newer request starts, and filter the resulting AbortError out of your catch path. switchMap encodes all three steps: when the source emits a new value, it UNSUBSCRIBES from the previous inner observable — and HttpClient tears down the request on unsubscribe. Because an unsubscribed observable never emits, stale responses cannot race fresh ones and no cancellation error ever reaches your code. The failure React guards against by hand becomes unrepresentable. See useBookSearch.ts vs book-search.service.ts in this repo.',
  },
  {
    id: 'why-no-memo',
    question: "Why doesn't Angular need React.memo (or useCallback)?",
    answer:
      'React re-EXECUTES component functions on every state change, recreating every closure and object — memo() exists to skip re-execution, and useCallback exists so unstable function identities don\'t defeat memo() downstream. Angular components are class instances created once: methods and services have stable identity by construction, so there is nothing to "stabilize". The analogous Angular concern is skipping change-detection CHECKS, addressed by OnPush and, with signals, made automatic — only bindings that read a changed signal update.',
  },
  {
    id: 'custom-hook-equivalent',
    question: 'What is the Angular equivalent of a custom hook, and where does the analogy break?',
    answer:
      'The working translation is an injectable service (state + methods, e.g. BookSearchService) plus RxJS operators for stream-shaped logic. The analogy breaks on two axes: (1) INSTANCING — every component calling useDebouncedValue() gets its own isolated state, while a root service is one shared instance (you must add component-level providers to mimic per-caller state); (2) LIFECYCLE COUPLING — a hook rides its host component\'s mount/unmount from the outside, which no external class can do in Angular. Hooks-as-a-primitive have no true twin.',
  },
  {
    id: 'ngoninit-useeffect',
    question: 'Why is "ngOnInit is Angular\'s useEffect" wrong, and what is the correct mapping?',
    answer:
      'ngOnInit runs exactly once after inputs are first set; useEffect re-runs whenever its dependencies change and runs its cleanup between runs. The honest mapping: useEffect(fn, []) ≈ ngOnInit + (cleanup ≈ ngOnDestroy); useEffect with deps ≈ effect() reading signals (which tracks dependencies automatically instead of via a hand-maintained array) or ngOnChanges for classic inputs. Bonus depth: React 18 StrictMode double-invokes effects in dev to expose missing cleanups — nothing similar exists in Angular because the framework owns teardown.',
  },
  {
    id: 'context-not-store',
    question: 'Why is "React Context is like an Angular service" a dangerous simplification?',
    answer:
      'Context is a TRANSPORT: it delivers a value created elsewhere (usually useState/useReducer in a provider component) to a subtree, and every consumer re-renders when the value changes. An @Injectable service is a CONSTRUCTED SINGLETON with its own lifetime, state, and dependencies, delivered by the injector. Consequences: contexts don\'t survive outside their provider; services outlive routes (stale-state bugs for the unwary); fine-grained subscription needs external stores in React but is native to signals in services.',
  },
  {
    id: 'cancellation-moments',
    question: 'Name the two moments a search request must be cancelled, and each framework\'s mechanism for both.',
    answer:
      'Moment 1: SUPERSESSION — a newer term makes the in-flight request stale. React: abort the previous AbortController in the useEffect cleanup that runs before the effect re-runs. Angular: switchMap unsubscribes the previous inner observable. Moment 2: DESTRUCTION — the component unmounts mid-flight. React: the same cleanup runs on unmount. Angular: takeUntilDestroyed() (or the async pipe) unsubscribes on destroy. The elegance of both designs is that one mechanism covers both moments — React\'s cleanup function, RxJS\'s unsubscription.',
  },
  {
    id: 'onpush-vs-memo',
    question: 'React.memo and OnPush both "skip work". What work, exactly, does each skip?',
    answer:
      'memo() skips re-EXECUTING the component function (and thus producing a new element tree to diff) when a shallow prop compare says nothing changed. OnPush skips CHECKING a component\'s template bindings until an @Input reference changes, an event originates inside it, an async pipe emits, or a signal it reads changes. Different pipelines: React skips render-then-diff; Angular skips the check phase of an already-materialized view. Both are defeated the same way — unstable references (inline lambdas defeat memo; in-place mutation hides changes from OnPush).',
  },
  {
    id: 'error-scoping',
    question: 'Your dashboard has five widgets; one crashes. Compare what each framework gives you out of the box.',
    answer:
      'React: wrap each widget in an ErrorBoundary and the other four keep working — subtree scoping is the primitive. But if the crash is in an async callback (fetch .then), NO boundary fires; you must catch it and setState the error into the render path. Angular: the global ErrorHandler is guaranteed to receive the error (template, lifecycle, or async), but there is no per-widget fallback primitive — "only widget 3 shows an error card" is state you design yourself. Production apps implement the missing half in both: React adds global onerror/unhandledrejection reporting; Angular adds per-feature error state.',
  },
  {
    id: 'signals-convergence',
    question: 'Angular signals, Vue refs, and Solid signals converged on the same idea. Why did React explicitly reject it?',
    answer:
      'Fine-grained reactivity builds a dependency graph at runtime: writes notify exactly the bindings that read the value — no diffing, minimal work. React\'s team argues re-render-and-diff keeps the programming model simpler (UI = f(state), no reactive graph to reason about, values are plain data) and bets on the React Compiler to erase the performance cost of re-execution by auto-memoizing. It is a genuine philosophical fork: push-based precision (signals) vs pull-based simplicity plus compiler optimization (React). Being able to argue BOTH sides is the interview flex.',
  },
  {
    id: 'batteries-tradeoff',
    question: 'Steelman both: "batteries included" vs "choose your tools" for a 40-developer, 6-year product.',
    answer:
      'Angular steelman: 40 devs across rotating teams need shared conventions more than per-team optimality; one router/DI/forms/HTTP story means every internal transfer is productive in days, upgrades arrive as one coordinated version (ng update), and "which state library?" is never re-litigated. React steelman: six years is long enough for requirements to outgrow any framework\'s bundled choices; a library core lets you replace the data layer (SWR → React Query → RSC) without replatforming, hire from the largest talent pool, and adopt ecosystem innovation (RSC, compiler) years before a monolithic framework ships equivalents. The honest conclusion: the constraint that dominates is your ORG — discipline available, hiring reality, and upgrade appetite — not the frameworks themselves.',
  },
];
