import { useCallback, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { projectTheme, type Project } from '../data/content';

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// a messy pile: each card sits at its own small angle
const TILT = [-3, 5, -7, 4, -5, 6, -2, 3];

/** A pile of project cards. Throw the top card away (drag, swipe, arrows or keys) and it goes to the back. */
export default function CardDeck({ projects, prefix }: { projects: Project[]; prefix: string }) {
  const [order, setOrder] = useState(() => projects.map((_, i) => i));
  const cards = useRef<(HTMLAnchorElement | null)[]>([]);
  const busy = useRef(false);
  const dragged = useRef(false);
  const top = order[0];

  const layout = useCallback((ord: number[], animate = true) => {
    ord.forEach((pi, depth) => {
      const el = cards.current[pi];
      if (!el) return;
      const vars = {
        x: depth * 6, y: depth * 10, rotate: depth === 0 ? -1.5 : TILT[(pi + depth) % TILT.length],
        scale: 1 - Math.min(depth, 4) * 0.035, zIndex: 50 - depth,
        opacity: depth > 4 ? 0 : 1, duration: animate && !reduce() ? 0.7 : 0, ease: 'expo.out'
      };
      gsap.to(el, vars);
    });
  }, []);

  useEffect(() => { layout(order, false); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const throwTop = useCallback((dir: number, fromX = 0, fromY = 0) => {
    if (busy.current) return;
    busy.current = true;
    const el = cards.current[order[0]]!;
    const next = [...order.slice(1), order[0]];
    const finish = () => { setOrder(next); layout(next); busy.current = false; };
    if (reduce()) { finish(); return; }
    gsap.fromTo(el, { x: fromX, y: fromY }, {
      x: dir * (window.innerWidth * 0.7), y: fromY - 80, rotate: dir * 28, duration: 0.45, ease: 'power2.in',
      onComplete: () => { gsap.set(el, { zIndex: 0 }); finish(); }
    });
  }, [order, layout]);

  const back = useCallback(() => {
    if (busy.current) return;
    const last = order[order.length - 1];
    const next = [last, ...order.slice(0, -1)];
    const el = cards.current[last]!;
    if (!reduce()) gsap.set(el, { x: -window.innerWidth * 0.6, rotate: -25, zIndex: 60 });
    setOrder(next); layout(next);
  }, [order, layout]);

  // drag the top card
  useEffect(() => {
    const el = cards.current[top];
    if (!el) return;
    let sx = 0, sy = 0, lx = 0, lt = 0, v = 0, down = false, id = -1;
    const onDown = (e: PointerEvent) => {
      if (busy.current || e.button !== 0) return;
      down = true; dragged.current = false; id = e.pointerId;
      sx = lx = e.clientX; sy = e.clientY; lt = performance.now(); v = 0;
    };
    const onMove = (e: PointerEvent) => {
      if (!down || e.pointerId !== id) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (!dragged.current && Math.hypot(dx, dy) > 6) { dragged.current = true; el.setPointerCapture(id); el.classList.add('is-dragging'); }
      if (!dragged.current) return;
      const now = performance.now();
      v = (e.clientX - lx) / Math.max(1, now - lt); lx = e.clientX; lt = now;
      gsap.set(el, { x: dx, y: dy, rotate: dx / 14 });
    };
    const onUp = (e: PointerEvent) => {
      if (!down || e.pointerId !== id) return;
      down = false; el.classList.remove('is-dragging');
      if (!dragged.current) return;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 110 || Math.abs(v) > 0.6) throwTop(Math.sign(dx || v), dx, dy);
      else gsap.to(el, { x: 0, y: 0, rotate: -1.5, duration: 0.8, ease: 'elastic.out(1, 0.5)' });
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }, [top, throwTop]);

  const onCardClick = (pi: number) => (e: React.MouseEvent) => {
    if (dragged.current || pi !== top) { e.preventDefault(); e.stopPropagation(); dragged.current = false; }
  };

  const p = projects[top];
  const n = projects.length;
  const pos = (projects.indexOf(p) + 1);

  return (
    <div className="deck-wrap" onKeyDown={e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); throwTop(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); back(); }
    }}>
      <div className="deck-info" key={p.slug}>
        <p className="deck-count mono" aria-live="polite">{String(pos).padStart(2, '0')} / {String(n).padStart(2, '0')}</p>
        <h3 className="deck-name">{p.name}</h3>
        <p className="deck-kind">{p.kind} · {p.year}</p>
        <p className="deck-metric"><b>{p.metric.value}</b> {p.metric.label}</p>
        <p className="deck-summary">{p.summary}</p>
        <div className="deck-actions">
          <a className="btn ink" href={`${prefix}${p.slug}`}>Read the case study</a>
          {p.live && <a className="btn line" href={p.live} target="_blank" rel="noreferrer">Live site ↗</a>}
        </div>
        <div className="deck-nav">
          <button className="round" onClick={back} aria-label="Previous project">←</button>
          <button className="round lime" onClick={() => throwTop(1)} aria-label="Next project">→</button>
          <span className="deck-hint">or throw the card</span>
        </div>
      </div>

      <div className="deck" role="region" aria-roledescription="card stack" aria-label="Selected work">
        {projects.map((proj, i) => {
          const t = projectTheme[proj.slug];
          return (
            <a
              key={proj.slug}
              ref={el => { cards.current[i] = el; }}
              href={`${prefix}${proj.slug}`}
              className="deck-card"
              style={{ background: t.bg, color: t.fg }}
              onClick={onCardClick(i)}
              tabIndex={i === top ? 0 : -1}
              aria-hidden={i !== top}
              aria-label={`${proj.name}: read the case study`}
              draggable={false}
            >
              <span className="deck-top"><span>{proj.kind}</span><span>{proj.year}</span></span>
              <span className="deck-img">{proj.cover && <img src={proj.cover.src} alt="" draggable={false} decoding="async" />}</span>
              <span className="deck-bottom">
                <b>{proj.name}</b>
                <span className="deck-arrow" aria-hidden>↗</span>
              </span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
