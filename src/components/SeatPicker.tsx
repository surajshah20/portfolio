import { useEffect, useRef } from 'react';

interface Seat {
  x: number;
  y: number;
  row: number;
  tier: number;
  block: number;
  seat: number;
  turn: number;
  lit: number;
}

const TIERS = ['#566075', '#454e61', '#363e4e'];
const LIT = '#7d98ff';
const BLOCKS = 24;
const REST_BLOCK = 3;
const REACH = 76;
const PITCH = 7;

// Lay out every seat along rows that ring the pitch.
function layoutSeats(w: number, h: number): Seat[] {
  const seats: Seat[] = [];
  const a0 = w > 520 ? w * 0.27 : w * 0.38;
  const b0 = 108;
  const curve = (v: number) => Math.sign(v) * Math.abs(v) ** (2 / 2.4);

  for (let row = 0; row < 90; row++) {
    const tier = row < 8 ? 0 : row < 20 ? 1 : 2;
    const off = row * 8 + tier * 16;
    if (off > Math.max(w, h)) break;
    const a = a0 + off;
    const b = b0 + off;
    const aisle = (6 * BLOCKS) / (Math.PI * (a + b));
    let px = a;
    let py = 0;
    let carry = 0;
    let seat = 0;
    let last = -1;

    for (let i = 1; i <= 1440; i++) {
      const t = (i / 1440) * Math.PI * 2;
      const x = a * curve(Math.cos(t));
      const y = b * curve(Math.sin(t));
      const len = Math.hypot(x - px, y - py);
      let at = PITCH - carry;
      for (; at <= len; at += PITCH) {
        const sx = px + ((x - px) * at) / len;
        const sy = py + ((y - py) * at) / len;
        const turn = (Math.atan2(sy / b, sx / a) / (Math.PI * 2) + 1) % 1;
        const block = Math.floor(turn * BLOCKS);
        const within = turn * BLOCKS - block;
        if (block !== last) {
          last = block;
          seat = 0;
        }
        if (within <= aisle || within >= 1 - aisle) continue;
        seat++;
        const X = sx + w / 2;
        const Y = sy + h / 2;
        if (X > -3 && Y > -3 && X < w + 3 && Y < h + 3) seats.push({ x: X, y: Y, row, tier, block, seat, turn, lit: 0 });
      }
      carry = len - (at - PITCH);
      px = x;
      py = y;
    }
  }
  return seats;
}

export default function SeatPicker() {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const area = box.current!;
    const el = canvas.current!;
    const ctx = el.getContext('2d')!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let seats: Seat[] = [];
    let w = 0;
    let h = 0;
    let pointer: { x: number; y: number } | null = null;
    let pinned: { x: number; y: number } | null = null;
    let sweepStart = 0;
    let raf = 0;

    const goal = (s: Seat) => {
      const p = pointer || pinned;
      if (!p) return s.block === REST_BLOCK && s.tier === 1 ? 1 : 0;
      const v = 1 - Math.hypot(s.x - p.x, s.y - p.y) / REACH;
      return v > 0 ? Math.min(1, v * 1.5) : 0;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      TIERS.forEach((color, tier) => {
        ctx.fillStyle = color;
        for (const s of seats) if (s.tier === tier && s.lit < 0.98) ctx.fillRect(s.x - 1.9, s.y - 1.9, 3.8, 3.8);
      });
      ctx.fillStyle = LIT;
      for (const s of seats) {
        if (s.lit <= 0.02) continue;
        const size = 3.8 + s.lit * 1.2;
        ctx.globalAlpha = s.lit;
        ctx.fillRect(s.x - size / 2, s.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      raf = 0;
      let busy = false;
      let nearest: Seat | null = null;
      let best = 144;
      let sweep = -1;
      if (sweepStart) {
        sweep = (now - sweepStart) / 1500;
        if (sweep > 1.15) sweepStart = 0;
        else busy = true;
      }
      for (const s of seats) {
        let to = goal(s);
        const wave = sweep - Math.abs(((s.turn + 1.25) % 1) - 0.5) * 2;
        if (sweepStart && wave > 0 && wave < 0.12) to = 1;
        const gap = to - s.lit;
        if (reduced.matches || Math.abs(gap) <= 0.01) s.lit = to;
        else {
          s.lit += gap * (gap > 0 ? 0.3 : 0.07);
          busy = true;
        }
        if (pointer) {
          const d = (s.x - pointer.x) ** 2 + (s.y - pointer.y) ** 2;
          if (d < best) {
            best = d;
            nearest = s;
          }
        }
      }
      if (nearest && label.current) label.current.textContent = `Block ${nearest.block + 1}, row ${nearest.row + 1}, seat ${nearest.seat}`;
      draw();
      if (busy) wake();
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const build = () => {
      if (!el.clientWidth || (el.clientWidth === w && el.clientHeight === h)) return;
      w = el.clientWidth;
      h = el.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = w * dpr;
      el.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      pinned = null;
      seats = layoutSeats(w, h);
      for (const s of seats) s.lit = goal(s);
      draw();
    };

    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
      wake();
    };
    const onPick = (e: PointerEvent) => {
      onMove(e);
      pinned = pointer;
    };
    const onLeave = () => {
      pointer = null;
      wake();
    };

    area.addEventListener('pointermove', onMove);
    area.addEventListener('pointerdown', onPick);
    area.addEventListener('pointerleave', onLeave);
    const resize = new ResizeObserver(build);
    resize.observe(el);
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        if (reduced.matches) return;
        sweepStart = performance.now();
        wake();
      },
      { threshold: 0.4 }
    );
    seen.observe(area);
    build();

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      seen.disconnect();
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerdown', onPick);
      area.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <div className="seats" ref={box}>
      <canvas ref={canvas} role="img" aria-label="Plan view of a stadium with every seat drawn" />
      <div className="seats__pitch">
        <h3>Pick a seat</h3>
        <p ref={label}>Choose any seat in the stands</p>
      </div>
    </div>
  );
}
