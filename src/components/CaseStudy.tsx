import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { SplitText } from 'gsap/SplitText';
import { featured, type Project } from '../data/content';

/** Full-page case study, shown at #/work/<slug>. */
export default function CaseStudy({ project, onClose }: { project: Project; onClose: () => void }) {
  const root = useRef<HTMLElement>(null);
  const idx = featured.findIndex(p => p.slug === project.slug);
  const next = featured[(idx + 1) % featured.length];

  useEffect(() => {
    window.scrollTo(0, 0);
    (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis?.scrollTo(0, { immediate: true });
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = root.current!;
    const split = SplitText.create(el.querySelector('.cs-title')!, { type: 'lines', mask: 'lines' });
    const tl = gsap.timeline();
    tl.from(split.lines, { yPercent: 110, duration: 1, ease: 'expo.out' })
      .from(el.querySelectorAll('.cs-meta > *'), { opacity: 0, y: 10, duration: .6, stagger: .05, ease: 'power3.out' }, .2)
      .from(el.querySelector('.cs-cover'), { clipPath: 'inset(20% 10% 20% 10%)', duration: 1.3, ease: 'expo.out' }, .15)
      .from(el.querySelector('.cs-cover img'), { scale: 1.12, duration: 1.6, ease: 'expo.out' }, .15);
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
      <header className="cs-head">
        <button className="cs-back ulink" onClick={onClose}>← All work</button>
        <h1 className="cs-title">{p.name}</h1>
        <dl className="cs-meta">
          <div><dt>What it is</dt><dd>{p.kind}</dd></div>
          <div><dt>Role</dt><dd>{p.study.role}</dd></div>
          <div><dt>Year</dt><dd>{p.year}</dd></div>
          <div><dt>Links</dt><dd className="cs-links">
            {p.live && <a className="ulink" href={p.live} target="_blank" rel="noreferrer">Live site ↗</a>}
            {p.source && <a className="ulink" href={p.source} target="_blank" rel="noreferrer">Source ↗</a>}
          </dd></div>
        </dl>
      </header>

      {p.cover && (
        <figure className="cs-cover" style={{ aspectRatio: String(p.cover.ratio) }}>
          <img src={p.cover.src} alt={p.cover.alt} />
        </figure>
      )}

      <section className="cs-body">
        <h2 className="cs-h">The problem</h2>
        <p className="cs-problem">{p.study.problem}</p>

        <div className="cs-result">
          <strong>{p.metric.value}</strong>
          <span>{p.metric.label}</span>
        </div>

        <h2 className="cs-h">How I built it</h2>
        <ul className="cs-decisions">
          {p.study.decisions.map(d => (
            <li key={d.title}>
              <h3>{d.title}</h3>
              <p>{d.body}</p>
            </li>
          ))}
        </ul>

        <h2 className="cs-h">Stack</h2>
        <p className="cs-stack">{p.stack.join(', ')}</p>
      </section>

      <a className="cs-next" href={`#/work/${next.slug}`}>
        <span className="dim">Next project</span>
        <span className="cs-next-name">{next.name}</span>
      </a>
    </article>
  );
}
