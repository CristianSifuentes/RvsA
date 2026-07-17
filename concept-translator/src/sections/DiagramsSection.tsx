// Mental-model diagrams as inline SVG. Deliberately schematic: the goal is a
// picture you can redraw on a whiteboard, not a spec.

const C = {
  react: '#61dafb',
  angular: '#f97583',
  box: '#20242f',
  border: '#2c3140',
  text: '#e8eaf0',
  dim: '#9aa1b3',
  accent: '#7c8cf8',
  warn: '#f8cb00',
};

function Box({
  x, y, w, h, label, sub, stroke = C.border,
}: { x: number; y: number; w: number; h: number; label: string; sub?: string; stroke?: string }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={8} fill={C.box} stroke={stroke} strokeWidth={1.5} />
      <text x={x + w / 2} y={y + (sub ? h / 2 - 4 : h / 2 + 4)} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={600}>
        {label}
      </text>
      {sub && (
        <text x={x + w / 2} y={y + h / 2 + 12} textAnchor="middle" fill={C.dim} fontSize={9.5}>
          {sub}
        </text>
      )}
    </g>
  );
}

function Arrow({ x1, y1, x2, y2, color = C.dim, dash, label, lx, ly }: {
  x1: number; y1: number; x2: number; y2: number; color?: string; dash?: boolean; label?: string; lx?: number; ly?: number;
}) {
  return (
    <g>
      <defs>
        <marker id={`ah-${color.replace('#', '')}`} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 z" fill={color} />
        </marker>
      </defs>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={1.5}
        strokeDasharray={dash ? '4 3' : undefined} markerEnd={`url(#ah-${color.replace('#', '')})`} />
      {label && (
        <text x={lx ?? (x1 + x2) / 2} y={ly ?? (y1 + y2) / 2 - 5} textAnchor="middle" fill={color} fontSize={9.5}>
          {label}
        </text>
      )}
    </g>
  );
}

function DataFlowDiagram() {
  return (
    <svg viewBox="0 0 860 300" role="img" aria-label="Data flow: React props and callbacks vs Angular inputs, outputs and DI tree">
      <text x={215} y={22} textAnchor="middle" fill={C.react} fontSize={14} fontWeight={700}>React: one tree, one mechanism</text>
      <Box x={130} y={40} w={170} h={44} label="<App />" sub="owns state via useState/reducer" stroke={C.react} />
      <Box x={40} y={150} w={150} h={40} label="<SearchBar />" />
      <Box x={240} y={150} w={150} h={40} label="<BookList />" />
      <Arrow x1={175} y1={84} x2={110} y2={148} color={C.react} label="props (data)" lx={95} ly={115} />
      <Arrow x1={120} y1={150} x2={195} y2={90} color={C.warn} dash label="callback up" lx={205} ly={125} />
      <Arrow x1={255} y1={84} x2={315} y2={148} color={C.react} label="props" lx={330} ly={115} />
      <text x={215} y={230} textAnchor="middle" fill={C.dim} fontSize={10.5}>
        Data down as props · behavior down as functions
      </text>
      <text x={215} y={246} textAnchor="middle" fill={C.dim} fontSize={10.5}>
        Context = skip levels for the same one-way flow
      </text>

      <line x1={430} y1={15} x2={430} y2={285} stroke={C.border} />

      <text x={645} y={22} textAnchor="middle" fill={C.angular} fontSize={14} fontWeight={700}>Angular: component tree + injector tree</text>
      <Box x={560} y={40} w={170} h={44} label="AppComponent" sub="template binds children" stroke={C.angular} />
      <Box x={470} y={150} w={150} h={40} label="SearchBar" />
      <Box x={670} y={150} w={150} h={40} label="BookList" />
      <Arrow x1={605} y1={84} x2={540} y2={148} color={C.angular} label="[input]" lx={525} ly={115} />
      <Arrow x1={550} y1={150} x2={625} y2={90} color={C.warn} dash label="(output) event" lx={640} ly={128} />
      <Arrow x1={685} y1={84} x2={745} y2={148} color={C.angular} label="[input]" lx={760} ly={115} />
      <Box x={560} y={215} w={170} h={44} label="BooksStore (DI)" sub="root injector singleton" stroke={C.accent} />
      <Arrow x1={585} y1={215} x2={535} y2={192} color={C.accent} dash label="inject()" lx={520} ly={210} />
      <Arrow x1={705} y1={215} x2={752} y2={192} color={C.accent} dash label="inject()" lx={770} ly={210} />
    </svg>
  );
}

function ReactivityDiagram() {
  return (
    <svg viewBox="0 0 860 330" role="img" aria-label="Reactivity models: re-render and diff, zone-based checking, signal graph">
      <text x={150} y={22} textAnchor="middle" fill={C.react} fontSize={13} fontWeight={700}>React: re-render + diff</text>
      <Box x={55} y={40} w={190} h={38} label="setState(next)" stroke={C.react} />
      <Arrow x1={150} y1={78} x2={150} y2={104} color={C.react} />
      <Box x={55} y={106} w={190} h={38} label="re-run component fn" sub="new element tree" />
      <Arrow x1={150} y1={144} x2={150} y2={170} color={C.react} />
      <Box x={55} y={172} w={190} h={38} label="diff vs previous tree" sub="reconciliation" />
      <Arrow x1={150} y1={210} x2={150} y2={236} color={C.react} />
      <Box x={55} y={238} w={190} h={38} label="patch changed DOM" stroke={C.react} />
      <text x={150} y={305} textAnchor="middle" fill={C.dim} fontSize={10}>
        Pull: recompute, then compare
      </text>

      <line x1={297} y1={15} x2={297} y2={315} stroke={C.border} />

      <text x={430} y={22} textAnchor="middle" fill={C.warn} fontSize={13} fontWeight={700}>Angular + Zone.js: assume &amp; check</text>
      <Box x={335} y={40} w={190} h={38} label="any async event" sub="click / XHR / timer (patched)" stroke={C.warn} />
      <Arrow x1={430} y1={78} x2={430} y2={104} color={C.warn} />
      <Box x={335} y={106} w={190} h={38} label='zone: "something happened"' />
      <Arrow x1={430} y1={144} x2={430} y2={170} color={C.warn} />
      <Box x={335} y={172} w={190} h={38} label="check bindings top-down" sub="OnPush prunes subtrees" />
      <Arrow x1={430} y1={210} x2={430} y2={236} color={C.warn} />
      <Box x={335} y={238} w={190} h={38} label="update stale DOM" stroke={C.warn} />
      <text x={430} y={305} textAnchor="middle" fill={C.dim} fontSize={10}>
        Pull: coarse trigger, tree walk
      </text>

      <line x1={577} y1={15} x2={577} y2={315} stroke={C.border} />

      <text x={715} y={22} textAnchor="middle" fill={C.accent} fontSize={13} fontWeight={700}>Signals: dependency graph</text>
      <Box x={620} y={40} w={190} h={38} label="books.set(next)" stroke={C.accent} />
      <Arrow x1={680} y1={78} x2={655} y2={116} color={C.accent} label="notifies" lx={630} ly={100} />
      <Arrow x1={750} y1={78} x2={775} y2={116} color={C.accent} />
      <Box x={600} y={118} w={110} h={38} label="stats()" sub="computed" />
      <Box x={730} y={118} w={110} h={38} label="{{ books() }}" sub="template binding" />
      <Arrow x1={655} y1={156} x2={655} y2={194} color={C.accent} />
      <Arrow x1={785} y1={156} x2={785} y2={194} color={C.accent} />
      <Box x={620} y={196} w={190} h={38} label="update ONLY those views" stroke={C.accent} />
      <text x={715} y={305} textAnchor="middle" fill={C.dim} fontSize={10}>
        Push: the write knows its readers
      </text>
    </svg>
  );
}

function StateHomesDiagram() {
  return (
    <svg viewBox="0 0 860 340" role="img" aria-label="Where state can live in each ecosystem">
      <text x={215} y={22} textAnchor="middle" fill={C.react} fontSize={14} fontWeight={700}>Where state lives: React</text>
      <Box x={40} y={40} w={350} h={44} label="Component: useState / useReducer" sub="local, per-instance — dies with the component" stroke={C.react} />
      <Box x={40} y={98} w={350} h={44} label="Subtree: Context (+ reducer in a provider)" sub="transported down; consumers re-render together" stroke={C.react} />
      <Box x={40} y={156} w={350} h={44} label="Outside the tree: Zustand / Redux / Jotai" sub="ecosystem stores; subscribe to slices" stroke={C.react} />
      <Box x={40} y={214} w={350} h={44} label="Server cache: React Query / SWR / RSC" sub="async state as a separate category" stroke={C.react} />
      <text x={215} y={290} textAnchor="middle" fill={C.dim} fontSize={10.5}>
        Each layer is a LIBRARY CHOICE the team makes
      </text>

      <line x1={430} y1={15} x2={430} y2={325} stroke={C.border} />

      <text x={645} y={22} textAnchor="middle" fill={C.angular} fontSize={14} fontWeight={700}>Where state lives: Angular</text>
      <Box x={470} y={40} w={350} h={44} label="Component: properties + signal()" sub="local, per-instance — dies with the component" stroke={C.angular} />
      <Box x={470} y={98} w={350} h={44} label="Subtree: service in component providers" sub="new instance per subtree — the Context twin" stroke={C.angular} />
      <Box x={470} y={156} w={350} h={44} label="App: providedIn 'root' service + signals" sub="the default shared store — built in" stroke={C.angular} />
      <Box x={470} y={214} w={350} h={44} label="Formalized: NgRx / SignalStore" sub="Redux pattern when the team wants the rigor" stroke={C.angular} />
      <text x={645} y={290} textAnchor="middle" fill={C.dim} fontSize={10.5}>
        Each layer is the SAME mechanism (DI) at a different scope
      </text>
    </svg>
  );
}

export function DiagramsSection() {
  return (
    <section>
      <p className="section-intro">
        Three mental models to internalize. If you can redraw these from memory, you understand
        the frameworks — everything else is syntax.
      </p>
      <div className="diagram-card">
        <h2>1 · Data flow</h2>
        <DataFlowDiagram />
        <p className="diagram-note">
          Both frameworks are one-way. React uses a single primitive (functions as props) for the
          return path; Angular splits data ([input]) from events ((output)) and adds a second,
          parallel tree — the injector — for shared dependencies.
        </p>
      </div>
      <div className="diagram-card">
        <h2>2 · Reactivity: how the UI learns state changed</h2>
        <ReactivityDiagram />
        <p className="diagram-note">
          Left to right: recompute-and-compare, assume-and-check, subscribe-and-notify. Angular is
          migrating from the middle model to the right one; React deliberately stays left and bets
          on its compiler to make re-execution cheap.
        </p>
      </div>
      <div className="diagram-card">
        <h2>3 · Where state can live</h2>
        <StateHomesDiagram />
        <p className="diagram-note">
          The rows correspond one-to-one — that is the translation table for state placement. The
          philosophical difference is the left column is four different libraries; the right column
          is one mechanism (the injector tree) at four scopes.
        </p>
      </div>
    </section>
  );
}
