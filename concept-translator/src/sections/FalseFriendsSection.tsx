import { falseFriends } from '../data/falseFriends';

export function FalseFriendsSection() {
  return (
    <section>
      <p className="section-intro">
        Concepts that LOOK like translations of each other and behave differently. These cause
        more production bugs than any syntax difference.
      </p>
      {falseFriends.map((ff) => (
        <article key={ff.id} className="false-friend">
          <h2>⚠️ {ff.pair}</h2>
          <p>
            <strong className="ff-label">Looks like:</strong> {ff.looksLike}
          </p>
          <p>
            <strong className="ff-label">Actually:</strong> {ff.actually}
          </p>
          <p className="ff-gotcha">
            <strong className="ff-label">The bug you will write:</strong> {ff.gotcha}
          </p>
        </article>
      ))}
    </section>
  );
}
