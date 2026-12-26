import { useCallback, useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import CommandMenu from './components/CommandMenu';
import CaseStudy from './components/CaseStudy';
import Curtain from './components/Curtain';
import CardDeck from './components/CardDeck';
import PhysicsPit, { type PitItem } from './components/PhysicsPit';
import GitHubTile from './components/GitHubTile';
import portrait from './assets/hero-portrait.webp';
import facePhoto from './assets/suraj-face.webp';
import { archive, featured, journey, profile } from './data/content';
import SkillsTile from './components/SkillsTile';
import EyeButton from './components/EyeButton';

gsap.registerPlugin(ScrollTrigger, SplitText);

const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ utils */

function useKathmanduTime() {
  const fmt = () =>
    new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kathmandu' }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => {
    const id = setInterval(() => setT(fmt()), 15000);
    return () => clearInterval(id);
  }, []);
  return t;
}

function useSmoothScroll() {
  useEffect(() => {
    if (reduceMotion()) return;
    const lenis = new Lenis({ lerp: 0.1 });
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => { gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);
}

const CASE_PREFIX = '#/work/';
const readRoute = () => (location.hash.startsWith(CASE_PREFIX) ? location.hash.slice(CASE_PREFIX.length) : null);

function useRoute() {
  const [slug, setSlug] = useState(readRoute);
  useEffect(() => {
    const on = () => setSlug(readRoute());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return slug;
}

/** Leave a case study (if open), then scroll to a section on the home page. */
function scrollToId(id: string, immediate = false) {
  if (readRoute()) {
    history.pushState(null, '', location.pathname + location.search);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    setTimeout(() => scrollToId(id), 80);
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
  const offset = id === 'top' ? 0 : -16;
  if (lenis) lenis.scrollTo(el, immediate ? { offset, immediate: true } : { offset, duration: 1.3 });
  else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
}

const SECTIONS = ['work', 'about', 'experience', 'contact'] as const;

/* -------------------------------------------------------------- preloader */

/** Five bars that hold for a second, then lift away centre-out (middle, then 2 and 4, then the outer two).
 *  Rebuilt natively from the Framer "LoadScreen" interaction, so it needs no Framer runtime. */
function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const [gone, setGone] = useState(false);
  const [skip] = useState(() => {
    try { return reduceMotion() || sessionStorage.getItem('sks-v5') === '1'; } catch { return false; }
  });
  useEffect(() => {
    const reveal = () => {
      (window as unknown as { __sksRevealed?: boolean }).__sksRevealed = true;
      window.dispatchEvent(new Event('sks:revealed'));
      onDone();
    };
    if (skip) { reveal(); return; }
    try { sessionStorage.setItem('sks-v5', '1'); } catch { /* ignore */ }
    const el = root.current!;
    const n = { v: 0 };
    const tl = gsap.timeline();
    // hold: count up while the bars stay down (1 s)
    tl.to(n, { v: 100, duration: 1, ease: 'power2.inOut', onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(n.v)); } })
      .to(el.querySelector('.pre-dot'), { scale: 1, duration: 0.6, ease: 'back.out(2)' }, 0.4)
      .to(el.querySelectorAll('.pre-name, .pre-num'), { opacity: 0, y: -24, duration: 0.35, ease: 'power2.in' }, 1)
      // lift: CSS transitions carry the bars (see .pre.is-lifting in styles.css)
      .call(() => el.classList.add('is-lifting'), [], 1.05)
      // the bars only start moving visibly ~0.6 s in, so drop the hero letters then
      .call(reveal, [], 1.65)
      .call(() => setGone(true), [], 3.2);
    return () => { tl.kill(); };
  }, [skip, onDone]);
  if (skip || gone) return null;
  return (
    <div className="pre" ref={root} aria-hidden>
      {[0, 1, 2, 3, 4].map(i => <span key={i} className={`pre-bar b${i}`} />)}
      <p className="pre-name">suraj<span className="pre-dot" /></p>
      <p className="pre-num"><span ref={num}>0</span></p>
    </div>
  );
}

/* -------------------------------------------------------------------- nav */

function Nav({ onCmd, onStudy }: { onCmd: () => void; onStudy: boolean }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string>('');
  const links = useRef<HTMLDivElement>(null);
  const pill = useRef<HTMLSpanElement>(null);

  // which section is on screen
  useEffect(() => {
    if (onStudy) { setCurrent('work'); return; }
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setCurrent(e.target.id === 'top' ? '' : e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['top', ...SECTIONS].forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, [onStudy]);

  // slide the dark pill under the current link
  useLayoutEffect(() => {
    const box = links.current, p = pill.current;
    if (!box || !p) return;
    const a = box.querySelector<HTMLElement>(`[data-id="${current}"]`);
    if (!a) { p.style.opacity = '0'; return; }
    p.style.opacity = '1';
    p.style.width = `${a.offsetWidth}px`;
    p.style.transform = `translateX(${a.offsetLeft}px)`;
  }, [current]);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-open', open);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(false); scrollToId(id); };
  return (
    <>
      <header className="nav">
        <a href="#top" className="chip logo" onClick={go('top')} aria-label="Suraj Kumar Sah, back to top">
          <i className="logo-dot" />suraj.
        </a>
        <nav className="chip links" aria-label="Primary" ref={links}>
          <span className="links-pill" ref={pill} aria-hidden />
          {SECTIONS.map(id => (
            <a key={id} href={`#${id}`} data-id={id} className={current === id ? 'is-on' : ''} onClick={go(id)} aria-current={current === id ? 'true' : undefined}>
              {id[0].toUpperCase() + id.slice(1)}
            </a>
          ))}
          <button className="links-cmd" onClick={onCmd} aria-label="Open command menu (Control or Command plus K)">⌘K</button>
        </nav>
        <EyeButton href="#contact" className="cta" onClick={go('contact')}>Let’s talk</EyeButton>
        <button className="chip menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(o => !o)}>{open ? 'Close' : 'Menu'}</button>
      </header>
      <div className={`menu ${open ? 'is-open' : ''}`} id="menu" aria-hidden={!open}>
        {SECTIONS.map((id, i) => (
          <a key={id} href={`#${id}`} onClick={go(id)} tabIndex={open ? 0 : -1} style={{ transitionDelay: open ? `${0.08 + i * 0.05}s` : '0s' }}>
            {id[0].toUpperCase() + id.slice(1)}
          </a>
        ))}
        <p className="menu-foot">
          <a href={`mailto:${profile.email}`} tabIndex={open ? 0 : -1}>{profile.email}</a>
          <a href={profile.resume} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>Résumé ↗</a>
        </p>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------- hero */

const HERO_ITEMS: PitItem[] = [
  { id: 'S', shape: 'letter', content: 'S', className: 'c-orange' },
  { id: 'U', shape: 'letter', content: 'U', className: 'c-lime' },
  { id: 'R', shape: 'letter', content: 'R', className: 'c-pink' },
  { id: 'A', shape: 'letter', content: 'A', className: 'c-paper' },
  { id: 'J', shape: 'letter', content: 'J', className: 'c-ink' },
  { id: 'face', shape: 'circle', content: <img src={facePhoto} alt="" draggable={false} />, className: 'c-photo' },
  { id: 'sales', shape: 'pill', content: <><b>NPR 1L+</b> in sales</>, className: 'c-lime' },
  { id: 'seats', shape: 'pill', content: <><b>15k</b> seats at 60 FPS</>, className: 'c-pink' },
  { id: 'react', shape: 'pill', content: 'React', className: 'c-paper' },
  { id: 'three', shape: 'pill', content: 'Three.js', className: 'c-orange' },
  { id: 'node', shape: 'pill', content: 'Node.js', className: 'c-paper' },
  { id: 'pg', shape: 'pill', content: 'PostgreSQL', className: 'c-ink' },
  { id: 'ts', shape: 'pill', content: 'TypeScript', className: 'c-lime' },
  { id: 'open', shape: 'circle', content: <span>open<br />to<br />work</span>, className: 'c-sticker' },
  { id: 'star', shape: 'circle', content: '✦', className: 'c-star' },
  { id: 'live', shape: 'pill', content: <><b>6</b> products live</>, className: 'c-orange' }
];

function Hero() {
  const time = useKathmanduTime();
  return (
    <section className="hero" id="top">
      <PhysicsPit items={HERO_ITEMS} className="hero-pit" dropDelay={80} waitForReveal>
        <div className="hero-copy">
          <p className="hero-label"><span className="live-dot" />Suraj Kumar Sah, full-stack engineer in Lalitpur, Nepal. KTM {time}</p>
          <h1 className="hero-title">I build the hard parts.</h1>
          <div className="hero-side">
            <p className="hero-lead">3D seat maps, print pipelines and multi-tenant SaaS, shipped to real users. Everything here is real: grab it, throw it, click the empty space.</p>
            <div className="hero-actions">
              <a className="btn ink" href="#work" onClick={e => { e.preventDefault(); scrollToId('work'); }}>See the work ↓</a>
              <a className="btn paper" href={profile.resume} target="_blank" rel="noreferrer">Résumé</a>
            </div>
          </div>
        </div>
      </PhysicsPit>
    </section>
  );
}

function Band() {
  const words = ['Open to work', 'Full-stack', 'React', 'Three.js', 'Node.js', 'PostgreSQL', 'Lalitpur, Nepal', 'Shipping since 2023'];
  const row = [...words, ...words];
  return (
    <div className="band" aria-hidden>
      <div className="band-a"><div className="band-track">{row.map((w, i) => <span key={i}>{w}<i>✦</i></span>)}</div></div>
      <div className="band-b"><div className="band-track rev">{row.map((w, i) => <span key={i}>{w}<i>✦</i></span>)}</div></div>
    </div>
  );
}

/* ------------------------------------------------------------------- work */

function Work() {
  return (
    <section className="work" id="work">
      <h2 className="display work-title">Selected <span className="hl">work</span></h2>
      <CardDeck projects={featured} prefix={CASE_PREFIX} />

      <div className="archive">
        <h3 className="archive-title">Earlier builds</h3>
        <ul className="archive-grid">
          {archive.map((a, i) => {
            const inner = (
              <>
                <span className="a-top"><b>{a.name}</b><span className="mono">{a.year}</span></span>
                <span className="a-kind">{a.kind}</span>
                <span className="a-detail">{a.detail}</span>
                <span className="a-stack mono">{a.stack}{a.link ? ' ↗' : ''}</span>
              </>
            );
            const tone = ['t-white', 't-lime', 't-pink', 't-white', 't-orange', 't-cobalt'][i % 6];
            return (
              <li key={a.name}>
                {a.link ? <a className={`a-card ${tone}`} href={a.link} target="_blank" rel="noreferrer">{inner}</a> : <div className={`a-card ${tone}`}>{inner}</div>}
              </li>
            );
          })}
        </ul>
        <a className="btn line more" href={profile.github} target="_blank" rel="noreferrer">More on GitHub {profile.githubHandle} ↗</a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ about */

function About() {
  return (
    <section className="about" id="about">
      <figure className="tile t-pink ab-photo">
        <img src={portrait} alt="Suraj Kumar Sah, black and white portrait" loading="lazy" decoding="async" />
      </figure>
      <div className="tile t-white ab-text">
        <p className="label">About</p>
        <p className="ab-lead">
          Most of my work starts as a hard rendering or data problem, like thousands of seats on a mid-range phone or a 300 DPI book
          from a browser canvas, and ends as something a customer can actually pay for.
        </p>
        <p className="ab-body">
          I’m a full-stack engineer in Lalitpur, Nepal. I care about deterministic state, fast APIs and interfaces that hold up under
          real load. My brother Sagar and I also run RASH, a two-person studio: he designs, I build.
        </p>
      </div>
      <div className="tile t-cobalt ab-count">
        <p className="label">Projects built and deployed</p>
        <p className="huge">12</p>
      </div>
      <GitHubTile />
      <a className="tile t-orange ab-cta" href="#contact" onClick={e => { e.preventDefault(); scrollToId('contact'); }}>
        <b>Have something to build? Let’s talk.</b>
        <span className="arrow-circle" aria-hidden>↗</span>
      </a>
      <SkillsTile />
    </section>
  );
}

/* ------------------------------------------------------------- experience */

function Experience() {
  return (
    <section className="experience" id="experience">
      <h2 className="display">Experience</h2>
      <ol className="xp">
        {journey.map((j, i) => (
          <li key={j.title} className="xp-row">
            <span className={`xp-when ${i < 2 ? 'now' : ''}`}>{j.when}</span>
            <h3 className="xp-title">{j.title}</h3>
            <p className="xp-body">{j.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ---------------------------------------------------------------- contact */

function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(profile.email); setCopied(true); setTimeout(() => setCopied(false), 1800); }
    catch { window.location.href = `mailto:${profile.email}`; }
  };
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const subject = `Project enquiry from ${f.get('name')}`;
    const body = `${f.get('message')}\n\n${f.get('name')}\n${f.get('email')}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  return (
    <section className="contact" id="contact">
      <div className="contact-card">
        <h2 className="contact-title">Have something to build? <span>Let’s talk.</span></h2>
        <div className="contact-row">
          <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a>
          <button className="btn ink" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
        </div>
        <div className="contact-grid">
          <form className="form" onSubmit={submit}>
            <label>Your name<input name="name" required autoComplete="name" /></label>
            <label>Your email<input name="email" type="email" required autoComplete="email" /></label>
            <label className="full">What are you building or hiring for?<textarea name="message" rows={3} required /></label>
            <button className="btn ink" type="submit">Write the email</button>
          </form>
          <ul className="contact-links">
            <li><span>GitHub</span><a href={profile.github} target="_blank" rel="noreferrer">{profile.githubHandle} ↗</a></li>
            <li><span>LinkedIn</span><a href={profile.linkedin} target="_blank" rel="noreferrer">{profile.linkedinHandle} ↗</a></li>
            <li><span>Résumé</span><a href={profile.resume} target="_blank" rel="noreferrer">PDF ↗</a></li>
            <li><span>Based in</span><span>{profile.city}</span></li>
          </ul>
        </div>
      </div>
    </section>
  );
}

const FOOTER_ITEMS: PitItem[] = [
  ...['React', 'TypeScript', 'Three.js', 'Node.js', 'Express', 'PostgreSQL', 'Prisma', 'Konva.js', 'Zustand', 'Playwright', 'Tailwind', 'WebGL'].map((s, i) => ({
    id: s, shape: 'pill' as const, content: s, className: ['c-orange', 'c-lime', 'c-pink', 'c-paper', 'c-cobalt'][i % 5]
  })),
  { id: 'hi', shape: 'circle', content: <span>say<br />hi</span>, className: 'c-sticker' },
  { id: 'star2', shape: 'circle', content: '✦', className: 'c-star' }
];

function Footer() {
  const name = useRef<HTMLParagraphElement>(null);
  const time = useKathmanduTime();
  useEffect(() => {
    const el = name.current!;
    // fit the giant name exactly inside the footer's content box
    const fit = () => {
      el.style.fontSize = '100px';
      const parent = el.parentElement!;
      const cs = getComputedStyle(parent);
      const w = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      el.style.fontSize = `${Math.floor((100 * w) / el.getBoundingClientRect().width * 10) / 10}px`;
    };
    fit();
    document.fonts?.ready.then(fit);
    window.addEventListener('resize', fit);
    if (reduceMotion()) return () => window.removeEventListener('resize', fit);
    const split = SplitText.create(el, { type: 'chars' });
    gsap.set(split.chars, { yPercent: 70, opacity: 0 });
    let t: gsap.core.Tween | undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      t = gsap.to(split.chars, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.04 });
    }, { threshold: 0.2 });
    io.observe(el);
    return () => { window.removeEventListener('resize', fit); io.disconnect(); t?.kill(); split.revert(); };
  }, []);
  return (
    <footer className="footer">
      <div className="footer-grid">
        <p className="footer-lead">Open to full-stack roles and good problems.</p>
        <ul className="footer-links">
          <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li><a href={profile.github} target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
          <li><a href={profile.resume} target="_blank" rel="noreferrer">Résumé</a></li>
        </ul>
      </div>
      <PhysicsPit items={FOOTER_ITEMS} className="footer-pit" />
      <p className="footer-name" ref={name} aria-hidden>suraj kumar sah<span className="o">.</span></p>
      <div className="footer-row">
        <span>© 2026 Suraj Kumar Sah</span>
        <span>Lalitpur, Nepal, {time}</span>
        <a href="#top" onClick={e => { e.preventDefault(); scrollToId('top'); }}>Back to top ↑</a>
      </div>
    </footer>
  );
}

/* -------------------------------------------------------------------- app */

export default function App() {
  useSmoothScroll();
  const [, setReady] = useState(false);
  const [cmd, setCmd] = useState(0);
  const onReady = useCallback(() => setReady(true), []);
  const slug = useRoute();
  const study = slug ? featured.find(p => p.slug === slug) : undefined;
  const lastSlug = useRef<string | null>(null);
  useEffect(() => {
    if (study) { lastSlug.current = study.slug; document.title = `${study.name} case study | Suraj Kumar Sah`; return; }
    document.title = 'Suraj Kumar Sah | Full-stack software engineer';
    // back from a case study: return to the work ring
    const back = lastSlug.current; lastSlug.current = null;
    if (back) {
      requestAnimationFrame(() => { ScrollTrigger.refresh(); scrollToId('work', true); });
    }
  }, [study]);
  const closeStudy = useCallback(() => {
    const c = (window as unknown as { __curtainBack?: () => boolean }).__curtainBack;
    if (c && c()) return;
    history.pushState(null, '', location.pathname + location.search);
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  }, []);
  return (
    <>
      <Preloader onDone={onReady} />
      <Nav onCmd={() => setCmd(c => c + 1)} onStudy={!!study} />
      {study ? (
        <main><CaseStudy project={study} onClose={closeStudy} /></main>
      ) : (
        <main>
          <Hero />
          <Band />
          <Work />
          <About />
          <Experience />
          <Contact />
        </main>
      )}
      <Footer />
      <CommandMenu openSignal={cmd} />
      <Curtain />
    </>
  );
}
