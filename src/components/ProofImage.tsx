import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { THEME } from '../config';

const PRINT = THEME === 'cyan';

/**
 * An image that arrives as a misregistered CMY halftone proof and, as it scrolls
 * into view, comes into register and resolves into the real photo.
 */
function PRINT_C(a: string, b: string) { return THEME === 'cyan' ? a : b; }
const PLATES = [
  { color: PRINT_C('rgb(0,174,239)', 'rgb(25,182,240)'), off: [-1, -0.6] },
  { color: PRINT_C('rgb(236,0,140)', 'rgb(255,46,147)'), off: [0.9, -0.4] },
  { color: PRINT_C('rgb(255,222,0)', 'rgb(255,225,77)'), off: [0.15, 1] }
] as const;

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

interface Props {
  src: string;
  alt: string;
  ratio: number; // width / height
  cols?: number;
  className?: string;
  eager?: boolean;
}

export default function ProofImage({ src, alt, ratio, cols = 96, className = '', eager = false }: Props) {
  const fig = useRef<HTMLElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const el = fig.current!, canvas = cv.current!, photo = img.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lum: Float32Array | null = null;
    let rows = 0;
    const state = { p: reduce ? 1 : 0 };

    const sample = () => {
      rows = Math.max(1, Math.round(cols / ratio));
      const off = document.createElement('canvas');
      off.width = cols; off.height = rows;
      const o = off.getContext('2d', { willReadFrequently: true })!;
      o.drawImage(photo, 0, 0, cols, rows);
      const d = o.getImageData(0, 0, cols, rows).data;
      lum = new Float32Array(cols * rows);
      for (let i = 0; i < cols * rows; i++) {
        lum[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255;
      }
      draw();
    };

    const draw = () => {
      const p = state.p;
      photo.style.opacity = String(smooth(0.45, 1, p));
      canvas.style.opacity = String(1 - smooth(0.7, 1, p));
      if (!lum || p >= 1) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = el.clientWidth, h = el.clientHeight;
      if (canvas.width !== Math.round(w * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = PRINT ? 'multiply' : 'screen';
      const pitch = w / cols;
      const spread = (1 - p) * pitch * 2.4;
      const rMax = pitch * 0.62;
      for (const plate of PLATES) {
        ctx.fillStyle = plate.color;
        ctx.beginPath();
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i < cols; i++) {
            const v = PRINT ? 1 - lum[j * cols + i] : lum[j * cols + i];
            if (v < 0.06) continue;
            const r = rMax * Math.sqrt(v);
            const x = (i + 0.5) * pitch + plate.off[0] * spread;
            const y = (j + 0.5) * pitch + plate.off[1] * spread;
            ctx.moveTo(x + r, y);
            ctx.arc(x, y, r, 0, Math.PI * 2);
          }
        }
        ctx.fill();
      }
    };

    const onLoad = () => sample();
    if (photo.complete && photo.naturalWidth) sample();
    else photo.addEventListener('load', onLoad, { once: true });

    // once it's mostly in view, the plates slide into register and the photo prints
    let printed = reduce;
    if (reduce) draw();
    const io = new IntersectionObserver(([en]) => {
      if (printed || !en.isIntersecting) return;
      printed = true;
      gsap.to(state, { p: 1, duration: 1.5, ease: 'power3.inOut', onUpdate: draw, delay: 0.1 });
      io.disconnect();
    }, { threshold: 0.5 });
    io.observe(el);

    const ro = new ResizeObserver(() => { canvas.width = 0; draw(); });
    ro.observe(el);

    return () => {
      io.disconnect();
      ro.disconnect();
      photo.removeEventListener('load', onLoad);
      gsap.killTweensOf(state);
    };
  }, [src, ratio, cols]);

  return (
    <figure ref={fig} className={`proof-img ${className}`} style={{ aspectRatio: String(ratio) }}>
      <img ref={img} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" />
      <canvas ref={cv} aria-hidden />
    </figure>
  );
}
