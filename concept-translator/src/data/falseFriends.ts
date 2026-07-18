import { FalseFriend } from './types';

// "False friends": pairs that LOOK equivalent and behave differently.
// These cause the most real-world bugs when developers switch frameworks.

export const falseFriends: FalseFriend[] = [
  {
    id: 'useeffect-ngoninit',
    pair: 'useEffect ⇄ ngOnInit',
    looksLike: 'Both run code "when the component starts", so they must be the same thing.',
    actually:
      'ngOnInit runs EXACTLY ONCE, after inputs are first set. useEffect re-runs on every change of its dependencies — useEffect(fn, []) is the closest to ngOnInit, but even that runs twice under React 18 StrictMode in development. The dependency-tracking twin of useEffect is Angular\'s effect(), not ngOnInit.',
    gotcha:
      'React devs write ngOnInit expecting it to re-run when an @Input changes (it won\'t — that\'s ngOnChanges or an effect() reading a signal input). Angular devs write useEffect(fn, []) assuming once-per-lifetime semantics and are surprised by StrictMode\'s double-invoke revealing their missing cleanup.',
  },
  {
    id: 'context-singleton',
    pair: 'React Context ⇄ Angular services',
    looksLike: 'Both are "the global state thing" you reach for to avoid prop drilling.',
    actually:
      'A providedIn:"root" service is a true singleton: one instance, created lazily, alive for the app\'s lifetime, holding state in itself. Context is NOT a store — it transports a value someone else owns (often useReducer/useState in a provider component), a new scope per <Provider>, and every consumer re-renders on any value change.',
    gotcha:
      'Angular devs treat Context like a service and put rapidly-changing values in one big context — then every consumer re-renders on every change (services + signals update only readers of the changed signal). React devs treat Angular services like Context and forget the instance SURVIVES route changes: stale state leaks between visits unless the service is provided at component level.',
  },
  {
    id: 'two-way-binding',
    pair: '[(ngModel)] ⇄ controlled components',
    looksLike: 'Both keep an input and a variable in sync — "two-way binding".',
    actually:
      '[(ngModel)] is compiler sugar for one-way-down plus event-up: [ngModel]="x" (change)="x = $event". React refuses the sugar: you write value={x} onChange={setX} yourself, every time. Same dataflow, different defaults — Angular optimizes the common case, React keeps the mechanism visible.',
    gotcha:
      'React devs coming to Angular overuse [(ngModel)] in big forms where Reactive Forms would give validation and testability. Angular devs coming to React look for the "binding" API, land on uncontrolled inputs with refs, and end up with forms whose state React doesn\'t know about.',
  },
  {
    id: 'memo-onpush',
    pair: 'React.memo ⇄ OnPush',
    looksLike: 'Both are "the performance checkbox" you flip on a component.',
    actually:
      'memo() compares props and skips RE-EXECUTING your function. OnPush skips CHECKING a component\'s bindings until an input reference changes, an event fires inside it, or a signal it reads changes. OnPush composes with an async pipe / signals into a coherent strategy; memo() is defeated by any unstable prop (inline lambdas, fresh objects) — which is why useCallback/useMemo exist at all.',
    gotcha:
      'React devs enable OnPush and mutate an array in place — the reference didn\'t change, so the view never updates. Angular devs wrap everything in memo() but pass inline arrow functions, making the shallow compare always fail — pure overhead.',
  },
  {
    id: 'key-track',
    pair: 'key ⇄ track',
    looksLike: 'Both label list items so the framework can tell them apart.',
    actually:
      'Same purpose, different enforcement: React\'s key is a runtime WARNING if missing (and index-as-key silently causes state bugs); Angular\'s track in @for is a COMPILE ERROR if missing. The legacy *ngFor trackBy was optional and almost nobody used it — the new syntax made the lesson mandatory.',
    gotcha:
      'Copy-pasting React habits, devs use the loop index as the track expression — legal in both, and wrong in both the moment the list reorders (favorites toggling on the wrong row is the classic symptom).',
  },
  {
    id: 'services-hooks',
    pair: 'Custom hooks ⇄ injectable services',
    looksLike: 'Both are "where reusable logic goes".',
    actually:
      'A hook creates PER-CALLER state wired into the calling component\'s lifecycle — five callers, five isolated instances, each auto-cleaned on its host\'s unmount. A root service is ONE shared instance detached from any component\'s lifecycle. They overlap only when a hook is stateless or when a service is provided per-component.',
    gotcha:
      'React devs port a useCounter hook to a CounterService and suddenly every widget shares one counter. The fix — providers: [CounterService] on the component — is the least-known DI feature among ex-React developers.',
  },
];
