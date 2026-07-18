import { useState } from 'react';
import { CodeBlock } from '../components/CodeBlock';
import { deepDives } from '../data/deepDives';
import { REPO_BLOB_BASE } from '../data/types';

export function DeepDivesSection() {
  const [activeId, setActiveId] = useState(deepDives[0].id);
  const dive = deepDives.find((d) => d.id === activeId)!;
  const delta = dive.reactLines - dive.angularLines;

  return (
    <section>
      <p className="section-intro">
        Five flagship features of the Book Tracker, real code side by side. Line counts refer to
        the actual source files (including their pedagogical comments).
      </p>
      <div className="chip-row">
        {deepDives.map((d) => (
          <button
            key={d.id}
            className={`chip${d.id === activeId ? ' chip-active' : ''}`}
            onClick={() => setActiveId(d.id)}
          >
            {d.title.replace(/^\d+ · /, '')}
          </button>
        ))}
      </div>

      <article className="dive">
        <h2>{dive.title}</h2>
        <p className="line-compare">
          <span className="lc lc-react">React: {dive.reactLines} lines</span>
          <span className="lc lc-angular">Angular: {dive.angularLines} lines</span>
          <span className="lc lc-delta">
            {delta === 0
              ? 'even'
              : delta > 0
                ? `Angular is ${delta} lines shorter here`
                : `React is ${-delta} lines shorter here`}
          </span>
        </p>
        <div className="two-col">
          <div className="col col-react">
            <h3>
              ⚛️{' '}
              <a href={REPO_BLOB_BASE + dive.reactFile.split(' ')[0]} target="_blank" rel="noreferrer">
                {dive.reactFile}
              </a>
            </h3>
            <CodeBlock code={dive.reactCode} framework="react" />
          </div>
          <div className="col col-angular">
            <h3>
              🅰️{' '}
              <a href={REPO_BLOB_BASE + dive.angularFile.split(' ')[0]} target="_blank" rel="noreferrer">
                {dive.angularFile}
              </a>
            </h3>
            <CodeBlock code={dive.angularCode} framework="angular" />
          </div>
        </div>
        <div className="why-note">
          <strong>Philosophy:</strong> {dive.philosophy}
        </div>
      </article>
    </section>
  );
}
