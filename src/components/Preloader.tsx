import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';

/**
 * Once per visit: three process plates (C, M, Y) slide into register to print "SKS",
 * a counter runs to 100, then the sheet lifts away.
 */
export default function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const [skip] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
      return sessionStorage.getItem('sks-loaded') === '1';
    } catch { return false; }
  });

  useEffect(() => {
    if (skip) { onDone(); return; }
    try { sessionStorage.setItem('sks-loaded', '1'); } catch { /* storage unavailable */ }
    const el = root.current!;
    const n = { v: 0 };
    const tl = gsap.timeline({ onComplete: onDone });
    tl.from(el.querySelectorAll('.pl-plate'), {
      x: (i: number) => [-46, 38, 6][i], y: (i: number) => [-20, -14, 34][i], opacity: 0,
      duration: 1.15, ease: 'expo.out', stagger: 0.06
    }, 0)
      .to(n, { v: 100, duration: 1.2, ease: 'power2.inOut', onUpdate: () => { if (count.current) count.current.textContent = String(Math.round(n.v)).padStart(3, '0'); } }, 0)
      .to(el.querySelector('.pl-reg'), { rotate: 90, duration: 1.2, ease: 'power2.inOut' }, 0)
      .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.9, ease: 'expo.inOut' }, '+=0.15');
    return () => { tl.kill(); };
  }, [skip, onDone]);

  if (skip) return null;
  return (
    <div ref={root} className="preloader band-ink" aria-hidden>
      <div className="pl-mark">
        <span className="pl-plate" style={{ color: 'var(--c)' }}>SKS</span>
        <span className="pl-plate" style={{ color: 'var(--m)' }}>SKS</span>
        <span className="pl-plate" style={{ color: 'var(--y)' }}>SKS</span>
      </div>
      <div className="pl-foot">
        <svg className="pl-reg" width="22" height="22" viewBox="0 0 28 28"><circle cx="14" cy="14" r="8" fill="none" stroke="currentColor" strokeWidth="1.4" /><circle cx="14" cy="14" r="3.2" fill="currentColor" /><line x1="14" y1="0" x2="14" y2="28" stroke="currentColor" strokeWidth="1.4" /><line x1="0" y1="14" x2="28" y2="14" stroke="currentColor" strokeWidth="1.4" /></svg>
        <span>Pulling the proof</span>
        <span className="mono" ref={count}>000</span>
      </div>
    </div>
  );
}
