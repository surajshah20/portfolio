import { useEffect, useRef } from 'react';
import portraitLight from '../data/portrait.json';
import portraitDark from '../data/portrait-dark-dots.json';
import { THEME } from '../config';

const PRINT = THEME === 'cyan'; // ink on paper: subtractive (multiply) instead of light (screen)
const portrait = PRINT ? portraitDark : portraitLight;

/**
 * Three process-colour halftone plates (C, M, Y) drawn with additive "screen" blending.
 * Off register they fringe into colour; where the pointer is, they snap into register
 * and the portrait prints clean white.
 */
const PLATES = [
  { color: 'rgb(0,174,239)', off: [-7, -4] },
  { color: 'rgb(236,0,140)', off: [6, -3] },
  { color: 'rgb(255,222,0)', off: [1, 7] }
] as const;

export default function HalftonePortrait({ className = '' }: { className?: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = wrap.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext('2d')!;
    const { cols, rows, data } = portrait as { cols: number; rows: number; data: string };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const dots: { i: number; j: number; v: number }[] = [];
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const v = +data[j * cols + i];
        if (v > 0) dots.push({ i, j, v: v / 9 });
      }

    let w = 0, h = 0, pitch = 0, ox = 0, oy = 0, dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = el.clientWidth;
      h = el.clientHeight;
      cv.width = w * dpr;
      cv.height = h * dpr;
      pitch = Math.min(w / cols, h / rows);
      ox = (w - pitch * cols) / 2;
      oy = h - pitch * rows;
      dirty = true;
    };

    // pointer in canvas px; target & smoothed
    const ptr = { x: -9999, y: -9999, tx: -9999, ty: -9999, active: false };
    let spread = reduce ? 0 : 3.2; // global misregistration multiplier (intro)
    let dirty = true;
    let raf = 0;
    let t0 = performance.now();

    const onMove = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ptr.tx = e.clientX - r.left;
      ptr.ty = e.clientY - r.top;
      if (!ptr.active) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
      ptr.active = true;
    };
    const onLeave = () => { ptr.active = false; };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const t = (now - t0) / 1000;
      // intro: plates drift into a gentle resting misregistration
      const restSpread = reduce ? 0.35 : 1;
      const prevSpread = spread;
      spread += (restSpread - spread) * 0.045;
      if (Math.abs(prevSpread - spread) > 0.002) dirty = true;

      if (!ptr.active && (coarse || !reduce)) {
        // idle: a slow lissajous focus point so touch users see the effect too
        const idle = coarse || t > 1.2;
        if (idle && !reduce) {
          ptr.tx = w * (0.55 + 0.22 * Math.sin(t * 0.45));
          ptr.ty = h * (0.38 + 0.18 * Math.sin(t * 0.7 + 1));
        }
      }
      const px = ptr.x, py = ptr.y;
      ptr.x += (ptr.tx - ptr.x) * 0.12;
      ptr.y += (ptr.ty - ptr.y) * 0.12;
      if (Math.abs(px - ptr.x) + Math.abs(py - ptr.y) > 0.1) dirty = true;
      if (!dirty) return;
      dirty = false;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = PRINT ? 'multiply' : 'screen';
      const R = Math.max(w, h) * 0.26;
      const rMax = pitch * 0.56;
      const unit = pitch / 7;

      for (const plate of PLATES) {
        ctx.fillStyle = plate.color;
        ctx.beginPath();
        for (const d of dots) {
          const cx = ox + (d.i + 0.5) * pitch;
          const cy = oy + (d.j + 0.5) * pitch;
          const dx = cx - ptr.x, dy = cy - ptr.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const near = dist < R ? 1 - (dist / R) ** 2 : 0; // 1 at pointer
          const k = spread * (1 - near * 0.97);
          const x = cx + plate.off[0] * unit * k;
          const y = cy + plate.off[1] * unit * k;
          const r = rMax * (0.18 + 0.82 * d.v) * (1 + near * 0.18);
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, Math.PI * 2);
        }
        ctx.fill();
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    t0 = performance.now();
    raf = requestAnimationFrame(draw);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div ref={wrap} className={`halftone ${className}`}>
      <canvas ref={canvas} role="img" aria-label="Halftone portrait of Suraj Kumar Sah, printed in cyan, magenta and yellow" style={{ width: '100%', height: '100%', display: 'block' }} />
    </div>
  );
}
