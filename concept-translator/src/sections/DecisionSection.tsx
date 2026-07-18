import { decisionRows, strugglePoints } from '../data/decisionFramework';

export function DecisionSection() {
  return (
    <section>
      <p className="section-intro">
        An honest, non-tribal guide. "Which is better?" is a broken question — "which fits THIS
        team and THIS project?" has real answers.
      </p>

      <div className="decision-table-wrap">
        <table className="decision-table">
          <thead>
            <tr>
              <th>Factor</th>
              <th className="th-react">⚛️ React fits when…</th>
              <th className="th-angular">🅰️ Angular fits when…</th>
            </tr>
          </thead>
          <tbody>
            {decisionRows.map((row) => (
              <tr key={row.factor}>
                <td className="factor-cell">{row.factor}</td>
                <td>{row.react}</td>
                <td>{row.angular}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="two-col struggles">
        <div className="col col-angular">
          <h3>React devs learning Angular struggle with…</h3>
          <ol>
            {strugglePoints.reactToAngular.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
        <div className="col col-react">
          <h3>Angular devs learning React struggle with…</h3>
          <ol>
            {strugglePoints.angularToReact.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </div>
      </div>

      <div className="why-note">
        <strong>The one-paragraph answer for architecture discussions:</strong> React is a
        rendering library with a colossal ecosystem — it maximizes flexibility and innovation
        speed, and charges for it in decisions and discipline. Angular is a complete platform —
        it maximizes consistency and long-term maintainability, and charges for it in upfront
        learning and framework buy-in. Match the tool to the team's background, the org's
        appetite for convention, and the product's lifespan — not to Twitter.
      </div>
    </section>
  );
}
