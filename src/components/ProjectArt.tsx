import type { ReactElement } from 'react';
import type { ArtKind } from '../data/content';

const C = 'var(--c)', M = 'var(--m)', Y = 'var(--y)', P = 'var(--paper)', L = 'var(--line)';

function Book() {
  // photobook spread on a press sheet: trim, bleed, crop marks, spine
  const crop = (x: number, y: number, sx: number, sy: number) => (
    <g stroke={P} strokeWidth="1" opacity=".7">
      <line x1={x + sx * 10} y1={y} x2={x + sx * 30} y2={y} />
      <line x1={x} y1={y + sy * 10} x2={x} y2={y + sy * 30} />
    </g>
  );
  return (
    <svg viewBox="0 0 600 420" aria-hidden>
      <rect x="90" y="70" width="420" height="280" fill="none" stroke={M} strokeDasharray="4 5" opacity=".9" />
      <rect x="100" y="80" width="400" height="260" fill="#1a1d24" />
      <rect x="296" y="80" width="8" height="260" fill="#0f1116" />
      <g>
        <rect x="120" y="100" width="160" height="120" fill={C} opacity=".85" />
        <rect x="120" y="230" width="75" height="90" fill={Y} opacity=".85" />
        <rect x="205" y="230" width="75" height="90" fill={M} opacity=".85" />
        <rect x="320" y="100" width="160" height="220" fill="url(#ht)" />
      </g>
      <defs>
        <pattern id="ht" width="8" height="8" patternUnits="userSpaceOnUse">
          <circle cx="4" cy="4" r="2.6" fill={P} opacity=".85" />
        </pattern>
      </defs>
      {crop(100, 80, -1, -1)}{crop(500, 80, 1, -1)}{crop(100, 340, -1, 1)}{crop(500, 340, 1, 1)}
      <g fontFamily="var(--mono)" fontSize="11" fill={P} opacity=".75">
        <text x="90" y="388">bleed</text>
        <text x="282" y="388">spine</text>
        <text x="455" y="388">300 dpi</text>
      </g>
      <g transform="translate(90 40)">
        {[C, M, Y, P].map((f, i) => (
          <rect key={i} x={i * 22} y="0" width="18" height="12" fill={f} />
        ))}
        {[0.25, 0.5, 0.75, 1].map((o, i) => (
          <rect key={'k' + i} x={100 + i * 22} y="0" width="18" height="12" fill={P} opacity={o} />
        ))}
      </g>
    </svg>
  );
}

function Stadium() {
  const rows: ReactElement[] = [];
  for (let r = 0; r < 11; r++) {
    const rx = 120 + r * 17, ry = 44 + r * 8.2, n = 26 + r * 4;
    for (let s = 0; s < n; s++) {
      const a = Math.PI * (0.06 + (0.88 * s) / (n - 1));
      const x = 300 + Math.cos(a) * rx, y = 150 + Math.sin(a) * ry;
      const pick = r === 7 && s === Math.floor(n * 0.42);
      rows.push(<circle key={`${r}-${s}`} cx={x} cy={y} r={pick ? 5 : 1.4 + r * 0.17} fill={pick ? M : P} opacity={pick ? 1 : 0.35 + r * 0.05} />);
    }
  }
  const sr = 7, rx = 120 + sr * 17, ry = 44 + sr * 8.2, n = 26 + sr * 4;
  const a = Math.PI * (0.06 + (0.88 * Math.floor(n * 0.42)) / (n - 1));
  const sx = 300 + Math.cos(a) * rx, sy = 150 + Math.sin(a) * ry;
  return (
    <svg viewBox="0 0 600 420" aria-hidden>
      <ellipse cx="300" cy="150" rx="92" ry="34" fill="none" stroke={C} strokeWidth="1.5" />
      <rect x="292" y="132" width="16" height="36" fill={Y} opacity=".85" />
      {rows}
      <line x1={sx} y1={sy} x2="300" y2="150" stroke={M} strokeDasharray="3 4" />
      <g fontFamily="var(--mono)" fontSize="11" fill={P}>
        <text x={sx + 10} y={sy + 22} opacity=".85">your view from row G, seat 14</text>
        <text x="40" y="395" opacity=".6">904 → 175 draw calls</text>
        <text x="470" y="395" opacity=".6">60 fps</text>
      </g>
    </svg>
  );
}

function Diff() {
  const lines: [string, string, string][] = [
    [' ', '', "const { args } = req.body;"],
    ['-', M, "exec(`git log ${args}`);"],
    ['+', C, "execFile('git', ['log', ...safe(args)]);"],
    [' ', '', ''],
    ['-', M, "const q = `SELECT * FROM users WHERE id=${id}`;"],
    ['+', C, "const q = sql`SELECT * FROM users WHERE id=${id}`;"]
  ];
  return (
    <svg viewBox="0 0 600 420" aria-hidden>
      <rect x="40" y="50" width="520" height="230" fill="#14171d" stroke={L} />
      <text x="58" y="76" fontFamily="var(--mono)" fontSize="11" fill={P} opacity=".55">fix/command-injection.patch</text>
      {lines.map(([s, col, code], i) => (
        <g key={i} transform={`translate(40 ${96 + i * 28})`}>
          {col && <rect x="0" y="-16" width="520" height="24" fill={col} opacity=".14" />}
          <text x="18" y="0" fontFamily="var(--mono)" fontSize="13" fill={col || P} opacity={col ? 1 : 0.55}>{s}</text>
          <text x="38" y="0" fontFamily="var(--mono)" fontSize="13" fill={P} opacity={col ? 0.95 : 0.55}>{code}</text>
        </g>
      ))}
      <g transform="translate(40 310)" fontFamily="var(--mono)" fontSize="11" fill={P}>
        {[['critical', 0.32, M], ['high', 0.58, Y], ['medium', 0.8, C]].map(([k, v, col], i) => (
          <g key={k as string} transform={`translate(0 ${i * 26})`}>
            <text x="0" y="10" opacity=".7">{k as string}</text>
            <rect x="80" y="1" width="440" height="10" fill={L} />
            <rect x="80" y="1" width={440 * (v as number)} height="10" fill={col as string} />
          </g>
        ))}
      </g>
    </svg>
  );
}

function Kanban() {
  const cols = ['Brief', 'In progress', 'Review', 'Client', 'Live'];
  const counts = [3, 4, 2, 2, 3];
  const tint = [P, C, Y, M, P];
  return (
    <svg viewBox="0 0 600 420" aria-hidden>
      {cols.map((c, i) => (
        <g key={c} transform={`translate(${30 + i * 110} 60)`}>
          <text y="0" fontFamily="var(--mono)" fontSize="11" fill={P} opacity=".7">{c}</text>
          <rect y="10" width="100" height="2" fill={tint[i]} />
          {Array.from({ length: counts[i] }).map((_, k) => (
            <g key={k} transform={`translate(0 ${24 + k * 64})`}>
              <rect width="100" height="54" fill="#1a1d24" stroke={L} />
              <rect x="10" y="12" width={50 + ((i * 7 + k * 13) % 30)} height="6" fill={P} opacity=".7" />
              <rect x="10" y="26" width={36 + ((i * 11 + k * 5) % 40)} height="5" fill={P} opacity=".3" />
              <circle cx="86" cy="40" r="6" fill={tint[(i + k) % 5]} opacity=".9" />
            </g>
          ))}
        </g>
      ))}
      <g transform="translate(30 380)" fontFamily="var(--mono)" fontSize="11" fill={P} opacity=".6">
        <text>tenant: x-agency-id scoped on every query</text>
      </g>
    </svg>
  );
}

function Search() {
  const rows = [
    [0.92, ['Road maintenance', 'Lalitpur']],
    [0.81, ['Supply of', 'laptops', 'for schools']],
    [0.74, ['Bridge', 'construction', 'Koshi']],
    [0.66, ['Hospital', 'equipment', 'tender']]
  ] as const;
  return (
    <svg viewBox="0 0 600 420" aria-hidden>
      <rect x="40" y="50" width="520" height="46" fill="#1a1d24" stroke={C} />
      <text x="60" y="79" fontFamily="var(--mono)" fontSize="14" fill={P}>construction Lalitpur<tspan fill={C}>▌</tspan></text>
      <text x="470" y="79" fontFamily="var(--mono)" fontSize="11" fill={P} opacity=".5">tsvector + GIN</text>
      {rows.map(([score, words], i) => (
        <g key={i} transform={`translate(40 ${130 + i * 64})`}>
          <rect width="520" height="52" fill="#14171d" stroke={L} />
          <text x="18" y="22" fontFamily="var(--body)" fontSize="14" fill={P}>
            {words.map((w, k) => (
              <tspan key={k} fill={/construction|Lalitpur/.test(w) ? Y : P}>{w} </tspan>
            ))}
          </text>
          <rect x="18" y="34" width={240 * score} height="4" fill={M} opacity=".9" />
          <text x="470" y="30" fontFamily="var(--mono)" fontSize="11" fill={P} opacity=".55">{score.toFixed(2)}</text>
        </g>
      ))}
    </svg>
  );
}

export default function ProjectArt({ kind }: { kind: ArtKind }) {
  switch (kind) {
    case 'book': return <Book />;
    case 'stadium': return <Stadium />;
    case 'diff': return <Diff />;
    case 'kanban': return <Kanban />;
    case 'search': return <Search />;
  }
}
