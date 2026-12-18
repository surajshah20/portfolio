import { useEffect, useRef, type ReactNode } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);

/** Section heading whose lines rise out of a mask once, when it enters the viewport. */
export default function RevealHeading({ children, className = 'h2', as: Tag = 'h2' }: { children: ReactNode; className?: string; as?: 'h2' | 'h3' }) {
  const el = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let split: SplitText | null = null;
    let tween: gsap.core.Tween | null = null;
    const run = () => {
      split = SplitText.create(el.current!, { type: 'lines', mask: 'lines', linesClass: 'rh-line' });
      tween = gsap.from(split.lines, {
        yPercent: 105,
        duration: 1.1,
        ease: 'expo.out',
        stagger: 0.09,
        scrollTrigger: { trigger: el.current!, start: 'top 85%', once: true }
      });
    };
    document.fonts?.ready ? document.fonts.ready.then(run) : run();
    return () => { tween?.scrollTrigger?.kill(); tween?.kill(); split?.revert(); };
  }, []);
  return <Tag ref={el} className={className}>{children}</Tag>;
}
