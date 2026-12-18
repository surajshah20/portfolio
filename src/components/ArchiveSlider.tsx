import { useEffect, useRef, useState } from 'react';
import Core from 'smooothy';
import { gsap } from 'gsap';

export interface ArchiveItem {
  name: string;
  kind: string;
  detail: string;
  stack: string;
  year: string;
}

const PLATE = ['var(--c)', 'var(--m)', 'var(--y)', 'var(--paper)'];

/** "Earlier builds" as a draggable, infinite Smooothy slider with per-card parallax. */
export default function ArchiveSlider({ items }: { items: ArchiveItem[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const inner = useRef<(HTMLDivElement | null)[]>([]);
  const core = useRef<Core | null>(null);
  const [active, setActive] = useState(0);

  // the slider loops, so render the set twice to always fill wide screens
  const slides = [...items, ...items];

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slider = new Core(wrap.current!, {
      infinite: true,
      snap: true,
      lerpFactor: reduce ? 1 : 0.09,
      dragSensitivity: 0.004,
      speedDecay: 0.9,
      onSlideChange: cur => setActive(((cur % items.length) + items.length) % items.length),
      onUpdate: s => {
        if (bar.current) bar.current.style.transform = `scaleX(${0.08 + 0.92 * s.progress})`;
        s.parallaxValues?.forEach((v, i) => {
          const el = inner.current[i];
          if (el) el.style.transform = `translateX(${Math.max(-1, Math.min(1, v)) * -40}px) scale(${1 + Math.min(1, Math.abs(v)) * 0.25})`;
        });
      }
    });
    core.current = slider;
    const tick = () => slider.update();
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      slider.destroy();
      core.current = null;
    };
  }, [items.length]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); core.current?.goToNext(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); core.current?.goToPrev(); }
  };

  return (
    <div className="archive-slider" role="region" aria-roledescription="carousel" aria-label="Earlier builds" onKeyDown={onKey}>
      <div className="as-track" ref={wrap} tabIndex={0}>
        {slides.map((a, i) => (
          <article key={i} className="as-slide" aria-hidden={i >= items.length || undefined}>
            <div className="as-card" style={{ ['--pc' as string]: PLATE[i % PLATE.length] }}>
              <div className="as-inner">
                <p className="as-top"><span>{a.kind}</span><span className="mono">{a.year}</span></p>
                <h4 className="as-name">{a.name}</h4>
                <p className="as-detail">{a.detail}</p>
                <p className="as-stack muted">{a.stack}</p>
              </div>
              <span className="as-plate" aria-hidden ref={el => { inner.current[i] = el as unknown as HTMLDivElement; }} />
            </div>
          </article>
        ))}
      </div>
      <div className="as-controls">
        <span className="as-progress" aria-hidden><span ref={bar} /></span>
        <p className="as-count mono" aria-live="polite">{active + 1} / {items.length}</p>
        <button className="btn btn-ghost sm" onClick={() => core.current?.goToPrev()} aria-label="Previous build">Prev</button>
        <button className="btn btn-ghost sm" onClick={() => core.current?.goToNext()} aria-label="Next build">Next</button>
      </div>
    </div>
  );
}
