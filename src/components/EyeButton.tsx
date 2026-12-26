import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';

const reduce = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A pill button with two eyes whose pupils follow the pointer and blink now and then.
 *  Rebuilt natively from the Framer "Eye Follow Button" (no Framer runtime needed). */
export default function EyeButton({ href, onClick, children, className = '' }: {
  href: string; onClick?: (e: MouseEvent<HTMLAnchorElement>) => void; children: ReactNode; className?: string;
}) {
  const root = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = root.current!;
    const eyes = Array.from(el.querySelectorAll<HTMLElement>('.eye'));
    const pupils = eyes.map(e => e.querySelector<HTMLElement>('.pupil')!);
    const target = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const cur = eyes.map(() => ({ x: 0, y: 0 }));
    let raf = 0, idle = 0;

    const onMove = (e: PointerEvent) => { target.x = e.clientX; target.y = e.clientY; idle = 0; };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });

    const tick = () => {
      idle++;
      // after a few seconds without a pointer (phones), let the eyes wander slowly
      if (idle > 240) {
        const t = performance.now() / 1600;
        const r = el.getBoundingClientRect();
        target.x = r.left + r.width / 2 + Math.cos(t) * 300;
        target.y = r.top + r.height / 2 + Math.sin(t * 1.3) * 160;
      }
      eyes.forEach((eye, i) => {
        const r = eye.getBoundingClientRect();
        const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        const dx = target.x - cx, dy = target.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        // pupil can travel 90% of the way from the centre to the edge of the eye white
        const max = ((r.width - pupils[i].offsetWidth) / 2) * 0.9;
        const reach = Math.min(1, dist / 140) * max;
        const tx = (dx / dist) * reach, ty = (dy / dist) * reach;
        cur[i].x += (tx - cur[i].x) * 0.22;
        cur[i].y += (ty - cur[i].y) * 0.22;
        pupils[i].style.transform = `translate(${cur[i].x.toFixed(2)}px, ${cur[i].y.toFixed(2)}px)`;
      });
      raf = requestAnimationFrame(tick);
    };
    if (!reduce()) raf = requestAnimationFrame(tick);

    // blink every 2.5 to 5 seconds (both eyes together), and once on hover
    let blinkT: ReturnType<typeof setTimeout>;
    const blink = () => {
      el.classList.remove('is-blinking'); void el.offsetWidth; el.classList.add('is-blinking');
    };
    const loop = () => { blinkT = setTimeout(() => { blink(); loop(); }, 2500 + Math.random() * 2500); };
    if (!reduce()) loop();
    el.addEventListener('pointerenter', blink);

    return () => {
      cancelAnimationFrame(raf); clearTimeout(blinkT);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
      el.removeEventListener('pointerenter', blink);
    };
  }, []);

  return (
    <a ref={root} href={href} onClick={onClick} className={`eye-btn ${className}`}>
      <span className="eye-label">{children}</span>
      <span className="eyes" aria-hidden>
        <span className="eye"><span className="pupil" /></span>
        <span className="eye"><span className="pupil" /></span>
      </span>
    </a>
  );
}
