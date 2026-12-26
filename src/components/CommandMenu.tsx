import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { featured, profile } from '../data/content';

type Item = { id: string; label: string; hint: string; group: string; run: () => void };

function go(id: string) {
  if (location.hash.startsWith('#/work/')) {
    history.pushState(null, '', location.pathname + location.search);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    setTimeout(() => go(id), 120);
    return;
  }
  const el = document.getElementById(id) ?? document.querySelector<HTMLElement>(`[data-slug="${id}"]`);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: { scrollTo: (t: Element, o?: object) => void } }).__lenis;
  if (lenis) lenis.scrollTo(el, { offset: -88, duration: 1.3 });
  else el.scrollIntoView({ behavior: 'smooth' });
}
const open = (url: string) => { window.open(url, '_blank', 'noopener'); };

/** ⌘K / Ctrl+K palette: jump anywhere, open a project, or copy the email. */
export default function CommandMenu({ openSignal }: { openSignal: number }) {
  const [isOpen, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState(0);
  const [toast, setToast] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const items: Item[] = useMemo(() => {
    const copy = async () => {
      try { await navigator.clipboard.writeText(profile.email); setToast('Email copied'); }
      catch { setToast(profile.email); }
      setTimeout(() => setToast(''), 1800);
    };
    return [
      ...['work', 'about', 'experience', 'contact'].map(s => ({
        id: `go-${s}`, group: 'Go to', label: s[0].toUpperCase() + s.slice(1), hint: 'Section', run: () => go(s)
      })),
      ...featured.map(p => ({ id: `p-${p.slug}`, group: 'Projects', label: p.name, hint: p.kind, run: () => { location.hash = `#/work/${p.slug}`; } })),
      ...featured.filter(p => p.live).map(p => ({ id: `l-${p.slug}`, group: 'Open live site', label: p.name, hint: new URL(p.live!).host, run: () => open(p.live!) })),
      { id: 'copy', group: 'Actions', label: 'Copy email address', hint: profile.email, run: copy },
      { id: 'resume', group: 'Actions', label: 'Open résumé', hint: 'PDF', run: () => open(profile.resume) },
      { id: 'gh', group: 'Actions', label: 'Open GitHub', hint: profile.githubHandle, run: () => open(profile.github) },
      { id: 'li', group: 'Actions', label: 'Open LinkedIn', hint: profile.linkedinHandle, run: () => open(profile.linkedin) }
    ];
  }, []);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return items;
    const score = (i: Item) => (i.label.toLowerCase().startsWith(t) ? 0 : i.label.toLowerCase().includes(t) ? 1 : 2);
    return items
      .filter(i => `${i.group} ${i.label} ${i.hint}`.toLowerCase().includes(t))
      .map((i, k) => ({ i, k, s: score(i) }))
      .sort((a, b) => a.s - b.s || a.k - b.k)
      .map(x => x.i);
  }, [q, items]);

  const show = useCallback(() => {
    lastFocus.current = document.activeElement as HTMLElement;
    setQ(''); setSel(0); setOpen(true);
  }, []);
  const hide = useCallback(() => { setOpen(false); lastFocus.current?.focus?.(); }, []);

  useEffect(() => { if (openSignal) show(); }, [openSignal, show]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); isOpen ? hide() : show(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, show, hide]);
  useEffect(() => {
    if (!isOpen) return;
    input.current?.focus();
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    lenis?.stop();
    return () => lenis?.start();
  }, [isOpen]);

  const choose = (i: Item | undefined) => { if (!i) return; hide(); setTimeout(i.run, 60); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); hide(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(list.length - 1, s + 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(0, s - 1)); }
    if (e.key === 'Enter') { e.preventDefault(); choose(list[sel]); }
  };

  let lastGroup = '';
  return (
    <>
      {isOpen && (
        <div className="cmdk-backdrop" onMouseDown={hide}>
          <div className="cmdk" role="dialog" aria-modal="true" aria-label="Command menu" onMouseDown={e => e.stopPropagation()} onKeyDown={onKey}>
            <div className="cmdk-head">
              <input
                ref={input}
                value={q}
                onChange={e => { setQ(e.target.value); setSel(0); }}
                placeholder="Jump to a section, open a project, copy my email…"
                aria-label="Search commands"
                aria-controls="cmdk-list"
                aria-activedescendant={list[sel] ? `cmdk-${list[sel].id}` : undefined}
              />
              <kbd>Esc</kbd>
            </div>
            <ul id="cmdk-list" className="cmdk-list" role="listbox">
              {list.length === 0 && <li className="cmdk-empty">Nothing matches “{q}”. Try a project name or “email”.</li>}
              {list.map((it, i) => {
                const head = !q.trim() && it.group !== lastGroup ? it.group : '';
                lastGroup = it.group;
                return (
                  <li key={it.id} role="presentation">
                    {head && <p className="cmdk-group">{head}</p>}
                    <div
                      id={`cmdk-${it.id}`}
                      role="option"
                      aria-selected={i === sel}
                      className={`cmdk-item ${i === sel ? 'is-sel' : ''}`}
                      onMouseMove={() => setSel(i)}
                      onClick={() => choose(it)}
                    >
                      <span>{it.label}</span>
                      <span className="cmdk-hint">{it.hint}</span>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="cmdk-foot"><kbd>↑</kbd><kbd>↓</kbd> to move <kbd>↵</kbd> to open</p>
          </div>
        </div>
      )}
      {toast && <p className="cmdk-toast" role="status">{toast}</p>}
    </>
  );
}
