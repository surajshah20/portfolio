import { useState } from 'react';
import { Link } from 'react-router-dom';
import { projects } from '../data/projects';

// The row is drawn twice so it can loop; the copy is hidden from keyboards and screen readers.
const Cards = ({ copy = false }: { copy?: boolean }) => (
  <div className="row__set" aria-hidden={copy || undefined}>
    {projects.map(p => (
      <Link key={p.slug} to={`/work/${p.slug}/`} className="card" tabIndex={copy ? -1 : undefined}>
        <span className="card__pic">
          <img src={p.image.src} alt="" width={p.image.w} height={p.image.h} style={{ objectPosition: p.image.focus }} />
        </span>
        <span className="card__name">{p.name}</span>
        <span className="card__proof">{p.proof}</span>
      </Link>
    ))}
  </div>
);

export default function WorkRow() {
  const [paused, setPaused] = useState(false);
  return (
    <section id="work" className="work">
      <div className="wrap work__head">
        <h2>Selected work</h2>
        <button type="button" className="work__pause" onClick={() => setPaused(v => !v)}>{paused ? 'Play' : 'Pause'}</button>
      </div>
      <div className="row" data-paused={paused || undefined}>
        <div className="row__track">
          <Cards />
          <Cards copy />
        </div>
      </div>
    </section>
  );
}
