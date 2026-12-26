import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { navLinks, site } from '../data/site';

const Icon = ({ d }: { d: string }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

// `label` is the job title on the home page, where the hero already shows the name.
export default function Header({ tone = 'light', label = site.name }: { tone?: 'blue' | 'light'; label?: string }) {
  const menu = useRef<HTMLDialogElement>(null);
  const close = () => menu.current?.close();

  // Close the phone menu if the window grows wide enough to show the links.
  useEffect(() => {
    const wide = window.matchMedia('(min-width: 701px)');
    const onChange = () => wide.matches && close();
    wide.addEventListener('change', onChange);
    return () => wide.removeEventListener('change', onChange);
  }, []);

  return (
    <header className={`header header--${tone}`}>
      <div className="header__in">
        <Link to="/" className="header__label">{label}</Link>
        <nav className="header__nav" aria-label="Main">
          {navLinks.map(l => <Link key={l.to} to={l.to}>{l.label}</Link>)}
        </nav>
        <button type="button" className="burger" aria-label="Open menu" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          <Icon d="M3 9h20M3 17h20" />
        </button>
      </div>

      {/* A native dialog keeps focus inside and closes with Escape. */}
      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="menu__top">
          <span>{site.name}</span>
          <button type="button" className="burger" aria-label="Close menu" onClick={close}>
            <Icon d="M5 5l16 16M21 5L5 21" />
          </button>
        </div>
        <nav className="menu__nav" aria-label="Menu">
          {navLinks.map(l => <Link key={l.to} to={l.to} onClick={close}>{l.label}</Link>)}
        </nav>
        <div className="menu__foot">
          <a className="link" href={`mailto:${site.email}`}>{site.email}</a>
          <a className="link" href={site.resume}>Résumé (PDF)</a>
        </div>
      </dialog>
    </header>
  );
}
