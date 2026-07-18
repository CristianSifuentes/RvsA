import { useMemo, useState } from 'react';
import { CodeBlock } from '../components/CodeBlock';
import { EquivalenceBadge } from '../components/EquivalenceBadge';
import { FileLinks } from '../components/FileLinks';
import { concepts } from '../data/concepts';
import { ConceptRow } from '../data/types';

const categories = [
  'All',
  'Components & Templates',
  'State & Reactivity',
  'Reusable Logic',
  'Data & Effects',
  'Errors',
  'Ecosystem',
] as const;

export function ConceptMap() {
  const [category, setCategory] = useState<(typeof categories)[number]>('All');
  const [query, setQuery] = useState('');
  const [openId, setOpenId] = useState<string | null>(concepts[0].id);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return concepts.filter(
      (c) =>
        (category === 'All' || c.category === category) &&
        (!q ||
          c.title.toLowerCase().includes(q) ||
          c.react.label.toLowerCase().includes(q) ||
          c.angular.label.toLowerCase().includes(q)),
    );
  }, [category, query]);

  return (
    <section>
      <div className="filters">
        <input
          className="filter-search"
          type="search"
          placeholder="Filter concepts… (e.g. useEffect, DI, memo)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="chip-row">
          {categories.map((c) => (
            <button
              key={c}
              className={`chip${category === c ? ' chip-active' : ''}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {visible.length === 0 && <p className="hint">No concepts match that filter.</p>}

      {visible.map((concept) => (
        <ConceptCard
          key={concept.id}
          concept={concept}
          open={openId === concept.id}
          onToggle={() => setOpenId(openId === concept.id ? null : concept.id)}
        />
      ))}
    </section>
  );
}

function ConceptCard({
  concept,
  open,
  onToggle,
}: {
  concept: ConceptRow;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <article className="concept-card">
      <button className="concept-header" onClick={onToggle} aria-expanded={open}>
        <span className="concept-title">{concept.title}</span>
        <span className="concept-meta">
          <span className="category-tag">{concept.category}</span>
          <EquivalenceBadge level={concept.equivalence} />
          <span className="disclosure">{open ? '▾' : '▸'}</span>
        </span>
      </button>

      {open && (
        <div className="concept-body">
          <div className="two-col">
            <div className="col col-react">
              <h3>⚛️ React — {concept.react.label}</h3>
              <CodeBlock code={concept.react.code} framework="react" />
              <p className="explanation">{concept.react.explanation}</p>
              <FileLinks files={concept.react.files} />
            </div>
            <div className="col col-angular">
              <h3>🅰️ Angular — {concept.angular.label}</h3>
              {concept.equivalence === 'none' && concept.noEquivalentReason && (
                <div className="no-equivalent">
                  <EquivalenceBadge level="none" />
                  <p>{concept.noEquivalentReason}</p>
                </div>
              )}
              <CodeBlock code={concept.angular.code} framework="angular" />
              <p className="explanation">{concept.angular.explanation}</p>
              <FileLinks files={concept.angular.files} />
            </div>
          </div>
          <div className="why-note">
            <strong>Why the designs differ:</strong> {concept.why}
          </div>
        </div>
      )}
    </article>
  );
}
