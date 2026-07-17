// The honest, non-tribal decision guide. No winner is declared because the
// question is badly posed without a team and a project attached to it.

export interface DecisionRow {
  factor: string;
  react: string;
  angular: string;
}

export const decisionRows: DecisionRow[] = [
  {
    factor: 'Team size & rotation',
    react:
      'Small teams and startups thrive: few conventions to enforce, fast to prototype. Large orgs need self-imposed discipline (lint rules, ADRs) to stop five apps using five state libraries.',
    angular:
      'Shines in large orgs and rotating teams: every Angular app has the same router, DI, forms, HTTP, test harness. Onboarding cost is paid once per career, not once per project.',
  },
  {
    factor: 'Team background',
    react:
      'Frontend-native devs and designers-who-code pick up JSX quickly; it rewards deep JavaScript fluency.',
    angular:
      'Backend-heavy teams (Java/C#/Spring) feel at home instantly: classes, decorators, DI, and services are their native mental model.',
  },
  {
    factor: 'Project lifespan & size',
    react:
      'Excellent for products that must evolve fast and swap parts (the library boundary is your friend). Long-lived apps accumulate "our framework" — a bespoke stack someone must maintain.',
    angular:
      'Built for 5–10 year enterprise apps: framework upgrades are managed (ng update, codemods), and the batteries evolve together under one version number.',
  },
  {
    factor: 'Ecosystem needs',
    react:
      'The largest ecosystem in frontend: if it exists, there is a React version first (design systems, niche integrations, RSC frameworks, React Native).',
    angular:
      'Smaller but curated ecosystem; first-party answers reduce dependency risk. Angular Material + CDK cover most enterprise UI needs officially.',
  },
  {
    factor: 'Hiring & market',
    react:
      'Much larger hiring pool; also much higher variance — "knows React" says little about state management or architecture skills.',
    angular:
      'Smaller pool, more uniform skills: an experienced Angular dev is productive in any Angular codebase in days.',
  },
  {
    factor: 'Performance profile',
    react:
      'Great when tuned (memo/useMemo, virtualization, React Compiler); untuned apps re-render freely. Concurrent features keep interactions smooth under heavy rendering.',
    angular:
      'OnPush + signals give precise, low-overhead updates without a scheduler; Zone-less signal apps update exactly what changed. Larger initial framework payload than a minimal React page.',
  },
  {
    factor: 'SSR / content sites',
    react:
      'Next.js + Server Components lead the industry for content-heavy and edge-rendered sites — if you accept the framework-on-framework complexity.',
    angular:
      'Built-in SSR with hydration is solid and getting incremental hydration, but Angular targets apps more than content sites.',
  },
];

export const strugglePoints = {
  reactToAngular: [
    'RxJS: thinking in streams and operators instead of awaited promises — the single steepest hill. Start by mapping switchMap to "AbortController for free".',
    'DI and providers: WHERE a service is provided (root vs component) changes its lifetime and sharing — there is no visual <Provider> nesting to see it.',
    'Decorators and classes after years of closures: state lives on `this`, not in captured variables.',
    'The template DSL: bindings, pipes, and control-flow blocks replace "just JavaScript"; strictTemplates errors feel alien at first.',
    'Letting go of choosing: the framework already picked the router, HTTP client, and form library — fighting the defaults is the classic ex-React mistake.',
  ],
  angularToReact: [
    'JSX freedom: no template guardrails, so architecture is YOUR discipline — nothing stops logic from piling up inside components.',
    'Choosing libraries: router, data fetching, forms, state — each is a decision with trade-offs the framework used to make for you.',
    'Hook rules and closures: stale captures, dependency arrays, and "why did this re-render?" replace lifecycle hooks with a different debugging skill set.',
    'No DI: sharing logic means hooks + context + module imports; testing means mocking modules instead of swapping providers.',
    'Cleanup is manual: AbortController and effect-cleanup discipline replace switchMap/async-pipe habits where cancellation was automatic.',
  ],
};
