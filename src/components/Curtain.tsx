import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { featured, projectTheme } from '../data/content';

const PREFIX = '#/work/';

/** A dark panel wipes up with the project's name, the page changes underneath, then it wipes away.
 *  Catches every link to a case study, plus "back to all work". */
export default function Curtain() {
  const el = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState('');
  const busy = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const run = (to: string, name: string, slug = '') => {
      if (busy.current) return;
      busy.current = true;
      setLabel(name);
      const node = el.current!;
      const th = projectTheme[slug] ?? { bg: '#ff5b2e', fg: '#14110f' };
      node.style.background = th.bg; node.style.color = th.fg;
      gsap.timeline({ onComplete: () => { busy.current = false; } })
        .set(node, { display: 'flex', yPercent: 100 })
        .fromTo(node.querySelector('.curtain-label'), { yPercent: 120 }, { yPercent: 0, duration: 0.6, ease: 'expo.out' }, 0.25)
        .to(node, { yPercent: 0, duration: 0.6, ease: 'expo.inOut' }, 0)
        .add(() => { if (to) location.hash = to; else { history.pushState(null, '', location.pathname + location.search); window.dispatchEvent(new HashChangeEvent('hashchange')); } }, '+=0.15')
        .to(node, { yPercent: -100, duration: 0.7, ease: 'expo.inOut' }, '+=0.1')
        .set(node, { display: 'none' });
    };
    const onClick = (e: MouseEvent) => {
      if (reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as HTMLElement).closest('a');
      const href = a?.getAttribute('href') || '';
      if (!href.startsWith(PREFIX)) return;
      e.preventDefault();
      const slug = href.slice(PREFIX.length);
      run(href, featured.find(p => p.slug === slug)?.name ?? '', slug);
    };
    const onBack = () => { if (reduce) return false; run('', 'Selected work'); return true; };
    (window as unknown as { __curtainBack?: () => boolean }).__curtainBack = onBack;
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  return (
    <div className="curtain" ref={el} aria-hidden>
      <span className="curtain-label">{label}</span>
    </div>
  );
}
