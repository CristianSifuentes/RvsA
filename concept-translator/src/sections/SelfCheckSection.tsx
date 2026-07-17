import { useState } from 'react';
import { selfCheckQuestions } from '../data/selfCheck';

export function SelfCheckSection() {
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const toggle = (id: string) =>
    setRevealed((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });

  return (
    <section>
      <p className="section-intro">
        Answer each question OUT LOUD before revealing — the answers are written at the depth a
        senior interview expects.
      </p>
      {selfCheckQuestions.map((q, i) => (
        <article key={q.id} className="self-check">
          <h2>
            {i + 1}. {q.question}
          </h2>
          <button className="chip" onClick={() => toggle(q.id)}>
            {revealed.has(q.id) ? 'Hide answer' : 'Reveal answer'}
          </button>
          {revealed.has(q.id) && <p className="answer">{q.answer}</p>}
        </article>
      ))}
    </section>
  );
}
