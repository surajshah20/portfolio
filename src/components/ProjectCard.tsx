import { Link } from 'react-router-dom';
import type { CardOnlyProject, Project } from '../data/projects';

// The picture opens the case study, or the live site when there is no case study.
export default function ProjectCard({ project: p, study = true }: { project: Project | CardOnlyProject; study?: boolean }) {
  const picture = <img src={p.image.src} alt="" width={p.image.w} height={p.image.h} loading="lazy" style={{ objectPosition: p.image.focus }} />;
  return (
    <li className="card">
      {study
        ? <Link className="card__pic" to={`/work/${p.slug}/`} aria-label={`${p.name} case study`}>{picture}</Link>
        : <a className="card__pic" href={p.live.href} aria-label={`${p.name} live site`}>{picture}</a>}
      <h3>{p.name}</h3>
      <p className="card__proof">{p.proof}</p>
      <p className="card__text">{p.summary}</p>
      <div className="card__acts">
        <a className="btn btn--ink btn--small" href={p.live.href} aria-label={`${p.name} live site`}>Live site</a>
        {study && <Link className="btn btn--line btn--small" to={`/work/${p.slug}/`} aria-label={`${p.name} case study`}>Case study</Link>}
        {p.source && <a className="btn btn--line btn--small" href={p.source} aria-label={`${p.name} code on GitHub`}>Code</a>}
      </div>
    </li>
  );
}
