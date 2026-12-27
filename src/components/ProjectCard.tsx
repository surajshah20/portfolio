import { Link } from 'react-router-dom';
import type { Project } from '../data/projects';

export default function ProjectCard({ project: p }: { project: Project }) {
  const study = `/work/${p.slug}/`;
  return (
    <li className="card">
      <Link className="card__pic" to={study} aria-label={`${p.name} case study`}>
        <img src={p.image.src} alt="" width={p.image.w} height={p.image.h} loading="lazy" style={{ objectPosition: p.image.focus }} />
      </Link>
      <h3>{p.name}</h3>
      <p className="card__proof">{p.proof}</p>
      <p className="card__text">{p.summary}</p>
      <div className="card__acts">
        <a className="btn btn--ink btn--small" href={p.live.href} aria-label={`${p.name} live site`}>Live site</a>
        <Link className="btn btn--line btn--small" to={study} aria-label={`${p.name} case study`}>Case study</Link>
        {p.source && <a className="btn btn--line btn--small" href={p.source} aria-label={`${p.name} code on GitHub`}>Code</a>}
      </div>
    </li>
  );
}
