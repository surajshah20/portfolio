import { useEffect, useRef, type ReactNode } from 'react';
import Matter from 'matter-js';

export type PitItem = {
  id: string;
  /** letter: giant type block; pill: rounded label; circle: round sticker or photo */
  shape: 'letter' | 'pill' | 'circle';
  content: ReactNode;
  className?: string;
  label?: string;
};

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * A box of real objects. Each item is an HTML element driven by a Matter.js body,
 * so the text stays crisp and selectable while it falls, bounces and can be grabbed and thrown.
 * Page scrolling still works everywhere except on the objects themselves.
 */
export default function PhysicsPit({ items, className = '', dropDelay = 0, waitForReveal = false, children }: {
  items: PitItem[]; className?: string; dropDelay?: number;
  /** hold the drop until the preloader lifts (it fires "sks:revealed") */
  waitForReveal?: boolean; children?: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const box = root.current!;
    const { Engine, Bodies, Body, Composite, Constraint, Query, Vector } = Matter;
    let engine: Matter.Engine | null = null;
    let bodies: Matter.Body[] = [];
    let walls: Matter.Body[] = [];
    let raf = 0, running = false, built = false, visible = false, pending = false;
    let W = 0, H = 0;
    let drag: { c: Matter.Constraint; id: number } | null = null;

    const makeWalls = () => {
      const t = 400;
      return [
        Bodies.rectangle(W / 2, H + t / 2, W * 3, t, { isStatic: true, friction: 0.9 }),
        Bodies.rectangle(-t / 2, H / 2 - H, t, H * 4, { isStatic: true }),
        Bodies.rectangle(W + t / 2, H / 2 - H, t, H * 4, { isStatic: true })
      ];
    };

    const build = () => {
      W = box.clientWidth; H = box.clientHeight;
      engine = Engine.create({ gravity: { x: 0, y: 1.15 }, enableSleeping: false });
      walls = makeWalls();
      const letters = items.filter(it => it.shape === 'letter').length;
      let li = 0, oi = 0;
      bodies = items.map((it, i) => {
        const el = els.current[i]!;
        const w = el.offsetWidth, h = el.offsetHeight;
        // letters drop first, left to right, so the name lands readable; everything else rains on top
        const isLetter = it.shape === 'letter';
        const slot = isLetter ? li++ : oi++;
        const span = Math.min(W - w, w * 1.08 * letters);
        const x = isLetter
          ? (W - span) / 2 + w / 2 + (letters > 1 ? (slot * (span - w)) / (letters - 1) : 0)
          : W * (0.1 + ((slot * 0.37) % 0.8));
        const y = isLetter ? -h - slot * 70 : -h - 500 - slot * 70 - Math.random() * 100;
        const opts: Matter.IChamferableBodyDefinition = {
          restitution: it.shape === 'circle' ? 0.55 : 0.32,
          friction: 0.4, frictionAir: 0.008, density: it.shape === 'letter' ? 0.004 : 0.0016,
          angle: (Math.random() - 0.5) * (it.shape === 'letter' ? 0.12 : 0.8)
        };
        const b = it.shape === 'circle'
          ? Bodies.circle(x, y, w / 2, opts)
          : Bodies.rectangle(x, y, w, h, { ...opts, chamfer: { radius: it.shape === 'pill' ? h / 2 - 1 : Math.min(w, h) * 0.12 } });
        (b as Matter.Body & { _w: number; _h: number })._w = w;
        (b as Matter.Body & { _w: number; _h: number })._h = h;
        return b;
      });
      Composite.add(engine.world, [...walls, ...bodies]);
      built = true;
      if (reduceMotion()) {
        // settle instantly, no falling animation
        bodies.forEach((b, i) => Body.setPosition(b, { x: b.position.x, y: H - 120 - i * 10 }));
        for (let s = 0; s < 400; s++) Engine.update(engine, 1000 / 60);
      }
      paint();
    };

    const paint = () => {
      bodies.forEach((b, i) => {
        const el = els.current[i];
        if (!el) return;
        const bb = b as Matter.Body & { _w: number; _h: number };
        el.style.transform = `translate3d(${b.position.x - bb._w / 2}px, ${b.position.y - bb._h / 2}px, 0) rotate(${b.angle}rad)`;
        el.style.visibility = 'visible';
      });
    };

    let last = 0;
    const tick = (t: number) => {
      if (!engine) return;
      const dt = Math.min(1000 / 30, last ? t - last : 1000 / 60);
      last = t;
      Engine.update(engine, dt);
      // keep anything that escapes inside the box
      bodies.forEach(b => {
        if (b.position.y > H + 300 || b.position.x < -300 || b.position.x > W + 300) {
          Body.setPosition(b, { x: W / 2, y: -100 }); Body.setVelocity(b, { x: 0, y: 0 });
        }
      });
      paint();
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (running || !engine) return; running = true; last = 0; raf = requestAnimationFrame(tick); };
    const stop = () => { running = false; cancelAnimationFrame(raf); };

    // grab and throw
    const local = (e: PointerEvent) => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const onDown = (e: PointerEvent) => {
      if (!engine) return;
      const p = local(e);
      const hit = Query.point(bodies, p)[0];
      if (!hit) return;
      e.preventDefault();
      const c = Constraint.create({ pointA: p, bodyB: hit, pointB: Vector.rotate(Vector.sub(p, hit.position), -hit.angle), stiffness: 0.18, damping: 0.08, length: 0 });
      Composite.add(engine.world, c);
      drag = { c, id: e.pointerId };
      box.setPointerCapture(e.pointerId);
      box.classList.add('is-grabbing');
      start();
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.c.pointA = local(e);
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id || !engine) return;
      Composite.remove(engine.world, drag.c);
      drag = null;
      box.classList.remove('is-grabbing');
    };
    // a click on empty space kicks everything up a little
    const onClick = (e: MouseEvent) => {
      if (!engine || (e.target as HTMLElement).closest('a,button,.pit-item')) return;
      const r = box.getBoundingClientRect();
      const p = { x: e.clientX - r.left, y: e.clientY - r.top };
      bodies.forEach(b => {
        const d = Vector.sub(b.position, p);
        const dist = Math.max(60, Vector.magnitude(d));
        if (dist > 520) return;
        const f = Vector.mult(Vector.normalise(d), (0.9 * b.mass) / (dist / 60));
        Body.applyForce(b, b.position, { x: f.x * 0.05, y: -Math.abs(f.y) * 0.08 - 0.02 * b.mass });
      });
    };
    box.addEventListener('pointerdown', onDown);
    box.addEventListener('pointermove', onMove);
    box.addEventListener('pointerup', onUp);
    box.addEventListener('pointercancel', onUp);
    box.addEventListener('click', onClick);

    // build once fonts are ready and the pit is on screen; pause when it scrolls away
    let dropTimer: ReturnType<typeof setTimeout>;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        if (!built && !pending) {
          pending = true;
          const revealed = !waitForReveal || (window as unknown as { __sksRevealed?: boolean }).__sksRevealed;
          const ready = Promise.all([
            document.fonts?.ready ?? Promise.resolve(),
            revealed ? Promise.resolve() : new Promise<void>(res => window.addEventListener('sks:revealed', () => res(), { once: true }))
          ]);
          ready.then(() => {
            dropTimer = setTimeout(() => { build(); if (!reduceMotion()) start(); }, dropDelay);
          });
        } else if (!reduceMotion() || drag) start();
      } else stop();
    }, { threshold: 0.15 });
    io.observe(box);

    // on resize, move the walls; objects outside get pulled back in by the escape check
    const ro = new ResizeObserver(() => {
      if (!engine || !built) return;
      const nw = box.clientWidth, nh = box.clientHeight;
      if (Math.abs(nw - W) < 2 && Math.abs(nh - H) < 2) return;
      W = nw; H = nh;
      Composite.remove(engine.world, walls);
      walls = makeWalls();
      Composite.add(engine.world, walls);
      bodies.forEach(b => { if (b.position.x > W - 20) Body.setPosition(b, { x: W - 80, y: b.position.y - 40 }); });
      if (!running) { for (let s = 0; s < 120; s++) Engine.update(engine, 1000 / 60); paint(); }
    });
    ro.observe(box);

    return () => {
      stop(); clearTimeout(dropTimer); io.disconnect(); ro.disconnect();
      box.removeEventListener('pointerdown', onDown);
      box.removeEventListener('pointermove', onMove);
      box.removeEventListener('pointerup', onUp);
      box.removeEventListener('pointercancel', onUp);
      box.removeEventListener('click', onClick);
      if (engine) { Composite.clear(engine.world, false); Engine.clear(engine); }
    };
  }, [items, dropDelay, waitForReveal]);

  return (
    <div className={`pit ${className}`} ref={root}>
      {children}
      <div className="pit-layer" aria-hidden>
        {items.map((it, i) => (
          <div key={it.id} ref={el => { els.current[i] = el; }} className={`pit-item pit-${it.shape} ${it.className ?? ''}`}>
            {it.content}
          </div>
        ))}
      </div>
    </div>
  );
}
