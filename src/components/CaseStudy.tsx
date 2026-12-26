import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { featured, projectTheme, type Project } from '../data/content';
import ProjectMedia from './ProjectMedia';

const TILE_COLOURS = ['t-lime', 't-pink', 't-cobalt', 't-orange'];

/** Full-page case study, shown at #/work/<slug>. */
export default function CaseStudy({ project, onClose }: { project: Project; onClose: () => void }) {
  const root = useRef<HTMLElement>(null);
  const idx = featured.findIndex(p => p.slug === project.slug);
  const next = featured[(idx + 1) % featured.length];
  // a paper-coloured project would vanish into the page here, so it gets white instead
  const lift = (t: { bg: string; fg: string }) => (t.bg === '#f3efe7' ? { ...t, bg: '#ffffff' } : t);
  const th = lift(projectTheme[project.slug]);
  const nth = lift(projectTheme[next.slug]);

  useEffect(() => {
    window.scrollTo(0, 0);
    (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis?.scrollTo(0, { immediate: true });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current!;
    const split = SplitText.create(el.querySelector('.cs-title')!, { type: 'lines', mask: 'lines' });
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from(split.lines, { yPercent: 110, duration: 1 })
      .from(el.querySelectorAll('.cs-meta > div'), { opacity: 0, y: 14, duration: 0.7, stagger: 0.05 }, 0.15)
      .from(el.querySelector('.cs-cover'), { y: 80, opacity: 0, duration: 1.2, clearProps: 'transform,opacity' }, 0.2);
    return () => { tl.kill(); split.revert(); };
  }, [project.slug]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const p = project;
  return (
    <article className="cs" ref={root} key={p.slug}>
      <header className="cs-head" style={{ background: th.bg, color: th.fg }}>
        <button className="btn cs-back" onClick={onClose}>← All work</button>
        <h1 className="cs-title">{p.name}</h1>
        <dl className="cs-meta">
          <div><dt>What it is</dt><dd>{p.kind}</dd></div>
          <div><dt>My role</dt><dd>{p.study.role}</dd></div>
          <div><dt>Year</dt><dd>{p.year}</dd></div>
          <div><dt>Links</dt><dd className="cs-links">
            {p.live && <a href={p.live} target="_blank" rel="noreferrer">Live site ↗</a>}
            {p.source && <a href={p.source} target="_blank" rel="noreferrer">Source ↗</a>}
          </dd></div>
        </dl>
        {p.cover && (
          <figure className="cs-cover" style={{ aspectRatio: String(p.cover.ratio) }}>
            <ProjectMedia src={p.cover.src} alt={p.cover.alt} ratio={p.cover.ratio} video={p.video} eager />
          </figure>
        )}
      </header>

      <section className="cs-body">
        <div className="tile t-white cs-problem">
          <h2 className="label">The problem</h2>
          <p>{p.study.problem}</p>
        </div>
        <div className="tile t-ink cs-result">
          <strong>{p.metric.value}</strong>
          <span>{p.metric.label}</span>
        </div>

        <h2 className="cs-h">How I built it</h2>
        <ul className="cs-decisions">
          {p.study.decisions.map((d, i) => (
            <li key={d.title} className={`tile ${TILE_COLOURS[i % TILE_COLOURS.length]}`}>
              <h3>{d.title}</h3>
              <p>{d.body}</p>
            </li>
          ))}
        </ul>

        <div className="tile t-cream cs-stack">
          <h2 className="label">Stack</h2>
          <ul>{p.stack.map(s => <li key={s}>{s}</li>)}</ul>
        </div>
      </section>

      <a className="cs-next" href={`#/work/${next.slug}`} style={{ background: nth.bg, color: nth.fg }}>
        <span className="label">Next project</span>
        <span className="cs-next-name">{next.name} <span aria-hidden>→</span></span>
      </a>
    </article>
  );
}
