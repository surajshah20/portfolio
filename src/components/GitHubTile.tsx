import { useEffect, useState } from 'react';
import { contribFallback, profile } from '../data/content';

type Data = { weeks: number[][]; label: string; months: { name: string; at: number }[] };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKS = 29;
const FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function fallback(): Data {
  const weeks = contribFallback.weeks;
  const start = new Date(contribFallback.from);
  return { weeks, label: `with commits since ${FULL[start.getMonth()]}`, months: monthMarks(start, weeks.length) };
}

function monthMarks(start: Date, n: number) {
  const out: { name: string; at: number }[] = [];
  let last = -1;
  for (let w = 0; w < n; w++) {
    const d = new Date(start.getTime() + w * 7 * 864e5);
    if (d.getMonth() !== last) {
      last = d.getMonth();
      if (w <= n - 2) out.push({ name: MONTHS[last], at: w });
    }
  }
  return out;
}

/** Your last ~7 months on GitHub, redrawn in the site's colours. Loads live, falls back to a saved copy. */
export default function GitHubTile() {
  const [data, setData] = useState<Data>(fallback);

  useEffect(() => {
    const handle = profile.github.split('/').pop();
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    fetch(`https://github-contributions-api.jogruber.de/v4/${handle}?y=last`, { signal: ctrl.signal })
      .then(r => (r.ok ? r.json() : Promise.reject()))
      .then((json: { contributions?: { date: string; count: number; level: number }[] }) => {
        const days = (json.contributions ?? []).filter(d => new Date(d.date) <= new Date());
        if (days.length < 7 * 8) return;
        // align to whole weeks starting on Sunday, keep the most recent WEEKS columns
        const firstSunday = days.findIndex(d => new Date(d.date + 'T00:00:00').getDay() === 0);
        const aligned = days.slice(Math.max(firstSunday, 0));
        const weeks: number[][] = [];
        for (let i = 0; i < aligned.length; i += 7) weeks.push(aligned.slice(i, i + 7).map(d => Math.max(0, Math.min(4, d.level))));
        const recent = weeks.slice(-WEEKS);
        const start = new Date(aligned[(weeks.length - recent.length) * 7]?.date + 'T00:00:00');
        if (isNaN(start.getTime())) return;
        setData({ weeks: recent, label: `with commits since ${FULL[start.getMonth()]}`, months: monthMarks(start, recent.length) });
      })
      .catch(() => { /* keep the saved copy */ })
      .finally(() => clearTimeout(timer));
    return () => { clearTimeout(timer); ctrl.abort(); };
  }, []);

  const active = data.weeks.reduce((n, w) => n + w.filter(v => v > 0).length, 0);
  const cols = data.weeks.length;

  return (
    <a className="tile gh" href={profile.github} target="_blank" rel="noreferrer" aria-label={`${active} days with commits on GitHub. Open GitHub profile`}>
      <div className="gh-top">
        <p className="gh-n">{active} days<small>{data.label}, on GitHub</small></p>
        <p className="gh-legend" aria-hidden>
          less <i className="l0" /><i className="l1" /><i className="l2" /><i className="l3" /><i className="l4" /> more
        </p>
      </div>
      <div className="gh-cal" aria-hidden>
        <div className="gh-months">
          {data.months.map(m => <span key={m.name + m.at} style={{ left: `${(m.at / cols) * 100}%` }}>{m.name}</span>)}
        </div>
        <div className="gh-grid" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
          {data.weeks.map((w, wi) =>
            Array.from({ length: 7 }, (_, di) => <i key={`${wi}-${di}`} className={`l${w[di] ?? 0}`} style={{ gridColumn: wi + 1, gridRow: di + 1 }} />)
          )}
        </div>
      </div>
    </a>
  );
}
