import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

import CommandMenu from './components/CommandMenu';
import CaseStudy from './components/CaseStudy';
import RevealHeading from './components/RevealHeading';
import heroPortrait from './assets/hero-portrait.webp';
import heroPortraitSm from './assets/hero-portrait-sm.webp';
import cafePhoto from './assets/suraj-cafe.webp';
import { archive, featured, journey, profile, stack, stats } from './data/content';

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
  if (lenis) lenis.scrollTo(el, immediate ? { offset: -64, immediate: true } : { offset: -64, duration: 1.3 });
  else el.scrollIntoView({ behavior: immediate ? 'auto' : 'smooth' });
}

/* -------------------------------------------------------------- preloader */

function Preloader({ onDone }: { onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const num = useRef<HTMLSpanElement>(null);
  const [skip] = useState(() => {
    try { return reduceMotion() || sessionStorage.getItem('sks-v3') === '1'; } catch { return false; }
  });
  useEffect(() => {
    if (skip) { onDone(); return; }
    try { sessionStorage.setItem('sks-v3', '1'); } catch { /* ignore */ }
    const n = { v: 0 };
    const tl = gsap.timeline();
    tl.to(n, { v: 100, duration: 1.1, ease: 'power2.inOut', onUpdate: () => { if (num.current) num.current.textContent = String(Math.round(n.v)); } })
      .to(root.current!.querySelector('.pre-bar'), { scaleX: 1, duration: 1.1, ease: 'power2.inOut' }, 0)
      // Start the hero intro while the preloader still covers the screen, so the hero is never
      // seen in its finished state first and then replayed (the "loads twice" flash).
      .call(onDone, [], '+=0.1')
      .to(root.current, { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, '>0.05');
    return () => { tl.kill(); };
  }, [skip, onDone]);
  if (skip) return null;
  return (
    <div className="pre" ref={root} aria-hidden>
      <p className="pre-name">Suraj Kumar Sah</p>
      <p className="pre-num mono"><span ref={num}>0</span></p>
      <span className="pre-bar" />
    </div>
  );
}

/* -------------------------------------------------------------------- nav */

function Nav({ onCmd, forceSolid }: { onCmd: () => void; forceSolid: boolean }) {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight - 64);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const go = (id: string) => (e: React.MouseEvent) => { e.preventDefault(); setOpen(false); scrollToId(id); };
  return (
    <header className={`nav ${open ? 'is-open' : ''} ${solid || forceSolid ? 'is-solid' : ''}`}>
      <a href="#top" className="nav-name" onClick={go('top')}>Suraj Kumar Sah</a>
      <nav aria-label="Primary">
        <a href="#work" onClick={go('work')}>Work</a>
        <a href="#about" onClick={go('about')}>About</a>
        <a href="#experience" onClick={go('experience')}>Experience</a>
        <a href="#contact" onClick={go('contact')}>Contact</a>
        <a href={profile.resume} target="_blank" rel="noreferrer">Résumé</a>
        <button className="nav-cmd" onClick={onCmd} aria-label="Open command menu (Control or Command plus K)">⌘K</button>
      </nav>
      <button className="nav-menu" aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? 'Close' : 'Menu'}</button>
    </header>
  );
}

/* ------------------------------------------------------------------- hero */

function Hero({ ready }: { ready: boolean }) {
  const time = useKathmanduTime();
  const root = useRef<HTMLElement>(null);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    if (!ready || reduceMotion()) return;
    const el = root.current!;
    const ctx = gsap.context(() => {
    const split = SplitText.create(el.querySelector('.hero-title')!, { type: 'lines', mask: 'lines' });
    const tl = gsap.timeline();
    tl.from(el.querySelector('.hero-img img'), { scale: 1.14, duration: 2.2, ease: 'expo.out' }, 0)
      .from(el.querySelector('.hero-img'), { clipPath: 'inset(100% 0 0 0)', duration: 1.4, ease: 'expo.inOut' }, 0)
      .from(split.lines, { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08 }, 0.5)
      .fromTo(el.querySelectorAll('.hero-index li, .hero-meta > *'), { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.04 }, 0.8);
    // slow parallax as the hero scrolls away
    gsap.to(el.querySelector(".hero-img img"), {
      yPercent: 12, ease: 'none', scrollTrigger: { trigger: el, start: 'top top', end: 'bottom top', scrub: true }
    });
    return () => { split.revert(); };
    }, el);
    // revert puts every tweened element back to its CSS state, so a re-run never starts from a half-finished frame
    return () => ctx.revert();
  }, [ready]);

  return (
    <section className={`hero ${hover ? 'has-hover' : ''}`} id="top" ref={root}>
      <div className="hero-img">
        <img
          src={heroPortrait}
          srcSet={`${heroPortraitSm} 900w, ${heroPortrait} 2000w`}
          sizes="100vw"
          alt="Suraj Kumar Sah, black and white portrait"
          fetchPriority="high"
        />
      </div>
      <div className={`hero-previews ${hover ? 'is-on' : ''}`} aria-hidden>
        {featured.map(p => p.cover && (
          <figure key={p.slug} className={`hero-preview ${hover === p.slug ? 'is-active' : ''}`}>
            <img src={p.cover.src} alt="" loading="lazy" decoding="async" />
            <figcaption><span>{p.name}</span><span>{p.metric.value} {p.metric.label}</span></figcaption>
          </figure>
        ))}
      </div>
      <div className="hero-inner">
        <ol className="hero-index mono" aria-label="Selected work">
          <li className="hero-index-head"><span>Selected work</span><span>Year</span></li>
          {featured.map(p => (
            <li key={p.slug} onMouseEnter={() => setHover(p.slug)} onMouseLeave={() => setHover(null)}>
              <a href={`#${p.slug}`} onFocus={() => setHover(p.slug)} onBlur={() => setHover(null)}
                onClick={e => { e.preventDefault(); scrollToId(p.slug); }}>
                <span>{p.name}</span><span className="dim">{p.kind}</span><span>{p.year}</span>
              </a>
            </li>
          ))}
        </ol>
        <h1 className="hero-title">
          I build the hard parts: 3D seat maps, print pipelines and multi-tenant SaaS.
        </h1>
        <div className="hero-meta mono">
          <span><i className="live" /> Full-stack engineer, available for new roles</span>
          <span>Lalitpur, Nepal — {time}</span>
          <span className="hero-scroll">Scroll</span>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- work */

function ProjectImage({ src, alt, ratio }: { src: string; alt: string; ratio: number }) {
  const fig = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reduceMotion()) return;
    const el = fig.current!;
    const t = gsap.from(el, {
      clipPath: 'inset(12% 8% 12% 8%)', duration: 1.4, ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true }
    });
    const i = gsap.from(el.querySelector('img'), {
      y: 40, opacity: 0, duration: 1.4, ease: 'expo.out', delay: 0.15, clearProps: 'transform,opacity',
      scrollTrigger: { trigger: el, start: 'top 85%', once: true }
    });
    return () => { t.scrollTrigger?.kill(); t.kill(); i.scrollTrigger?.kill(); i.kill(); };
  }, []);
  return (
    // Every screenshot sits whole on the same 16:10 stage, so the list reads evenly and nothing is cropped.
    <figure className="pimg" ref={fig}>
      <img src={src} alt={alt} loading="lazy" decoding="async" width={1000} height={Math.round(1000 / ratio)} />
    </figure>
  );
}

function Work() {
  return (
    <section className="work" id="work">
      <div className="sec-head">
        <RevealHeading className="sec-title">Selected work</RevealHeading>
        <p className="sec-note mono">{featured.length} projects, designed, built and deployed</p>
      </div>

      {featured.map(p => (
        <article key={p.slug} id={p.slug} className="project">
          <div className="project-media">
            {p.cover && (
              <a href={`${CASE_PREFIX}${p.slug}`} aria-label={`${p.name} case study`} className="project-media-link">
                <ProjectImage src={p.cover.src} alt={p.cover.alt} ratio={p.cover.ratio} />
              </a>
            )}
          </div>
          <div className="project-info">
            <header className="project-head">
              <h3 className="project-name"><a href={`${CASE_PREFIX}${p.slug}`}>{p.name}</a></h3>
              <p className="mono dim">{p.kind} — {p.year}</p>
            </header>
            <p className="project-metric"><strong>{p.metric.value}</strong> {p.metric.label}</p>
            <p className="project-summary">{p.summary}</p>
            <details className="project-notes">
              <summary>How it was built</summary>
              <ul>{p.notes.map(n => <li key={n}>{n}</li>)}</ul>
            </details>
            <p className="project-stack mono">{p.stack.join(', ')}</p>
            <p className="project-links">
              <a className="pill solid" href={`${CASE_PREFIX}${p.slug}`}>Read the case study</a>
              {p.live && <a className="ulink" href={p.live} target="_blank" rel="noreferrer">Live site ↗</a>}
              {p.source && <a className="ulink" href={p.source} target="_blank" rel="noreferrer">Source ↗</a>}
            </p>
          </div>
        </article>
      ))}

      <div className="archive">
        <RevealHeading as="h3" className="archive-title">Earlier builds</RevealHeading>
        <ul className="table">
          {archive.map(a => (
            <li key={a.name}>
              <span className="t-name">{a.link ? <a className="ulink" href={a.link} target="_blank" rel="noreferrer">{a.name} ↗</a> : a.name}</span>
              <span className="t-kind">{a.kind}</span>
              <span className="t-detail dim">{a.detail}</span>
              <span className="t-year mono">{a.year}</span>
            </li>
          ))}
        </ul>
        <a className="ulink more" href={profile.github} target="_blank" rel="noreferrer">More on GitHub {profile.githubHandle} ↗</a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ about */

function About() {
  const p = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (reduceMotion()) return;
    const split = SplitText.create(p.current!, { type: 'words' });
    const t = gsap.fromTo(split.words, { opacity: 0.18 }, {
      opacity: 1, ease: 'none', stagger: 0.05,
      scrollTrigger: { trigger: p.current!, start: 'top 80%', end: 'bottom 55%', scrub: true }
    });
    return () => { t.scrollTrigger?.kill(); t.kill(); split.revert(); };
  }, []);
  return (
    <section className="about" id="about">
      <p className="about-label mono">About</p>
      <figure className="about-photo">
        <img src={cafePhoto} alt="Suraj Kumar Sah sitting in a café in front of a graffiti mural" loading="lazy" decoding="async" />
      </figure>
      <p className="about-text" ref={p}>
        I’m a full-stack engineer in Lalitpur, Nepal. I care about deterministic state, fast APIs and interfaces that hold up under real
        load. Most of my work starts as a hard rendering or data problem, like thousands of seats on a mid-range phone or a 300 DPI book
        from a browser canvas, and ends as something a customer can actually pay for.
      </p>
      <dl className="facts">
        {stats.map(s => (
          <div key={s.label}>
            <dt>{s.to.toLocaleString('en-US')}{s.suffix}</dt>
            <dd>{s.label}</dd>
          </div>
        ))}
      </dl>
      <div className="stack-grid">
        {stack.map(g => (
          <div key={g.title}>
            <h3 className="mono dim">{g.title}</h3>
            <ul>{g.items.map(i => <li key={i}>{i}</li>)}</ul>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------- experience */

function Experience() {
  return (
    <section className="experience" id="experience">
      <div className="sec-head">
        <RevealHeading className="sec-title">Experience</RevealHeading>
      </div>
      <ul className="table xp">
        {journey.map(j => (
          <li key={j.title}>
            <span className="t-year mono">{j.when}</span>
            <span className="t-name">{j.title}</span>
            <span className="t-detail dim">{j.body}</span>
          </li>
        ))}
      </ul>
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
      <p className="mono dim">Contact</p>
      <RevealHeading className="contact-title">Have something to build? Let’s talk.</RevealHeading>
      <div className="contact-row">
        <a className="contact-email" href={`mailto:${profile.email}`}>{profile.email}</a>
        <button className="pill" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <div className="contact-grid">
        <form className="form" onSubmit={submit}>
          <label>Name<input name="name" required autoComplete="name" /></label>
          <label>Email<input name="email" type="email" required autoComplete="email" /></label>
          <label className="full">What are you building or hiring for?<textarea name="message" rows={3} required /></label>
          <button className="pill solid" type="submit">Write the email</button>
        </form>
        <ul className="links">
          <li><span className="dim">GitHub</span><a className="ulink" href={profile.github} target="_blank" rel="noreferrer">{profile.githubHandle}</a></li>
          <li><span className="dim">LinkedIn</span><a className="ulink" href={profile.linkedin} target="_blank" rel="noreferrer">{profile.linkedinHandle}</a></li>
          <li><span className="dim">Résumé</span><a className="ulink" href={profile.resume} target="_blank" rel="noreferrer">PDF</a></li>
          <li><span className="dim">Based in</span><span>{profile.city}</span></li>
        </ul>
      </div>
    </section>
  );
}

function Footer() {
  const name = useRef<HTMLParagraphElement>(null);
  const time = useKathmanduTime();
  useEffect(() => {
    const el = name.current!;
    // fit the giant name exactly inside the footer's content box (padding excluded)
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
    // letters rise into place once, when the footer comes into view
    // IntersectionObserver rather than ScrollTrigger: the page above keeps changing height while
    // images load, which left ScrollTrigger's start point stale and the name invisible on phones.
    const split = SplitText.create(el, { type: 'chars' });
    gsap.set(split.chars, { yPercent: 60, opacity: 0 });
    let t: gsap.core.Tween | undefined;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      t = gsap.to(split.chars, { yPercent: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: 0.035 });
    }, { threshold: 0.2 });
    io.observe(el);
    return () => { window.removeEventListener('resize', fit); io.disconnect(); t?.kill(); split.revert(); };
  }, []);
  return (
    <footer className="footer">
      <div className="footer-grid">
        <p className="footer-lead">Open to full-stack roles and good problems.</p>
        <ul className="footer-links">
          <li><a className="ulink" href={`mailto:${profile.email}`}>{profile.email}</a></li>
          <li><a className="ulink" href={profile.github} target="_blank" rel="noreferrer">GitHub</a></li>
          <li><a className="ulink" href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn</a></li>
          <li><a className="ulink" href={profile.resume} target="_blank" rel="noreferrer">Résumé</a></li>
        </ul>
      </div>
      <div className="footer-row">
        <span>© 2026 Suraj Kumar Sah</span>
        <span>Lalitpur, Nepal — {time}</span>
        <a href="#top" onClick={e => { e.preventDefault(); scrollToId('top'); }}>Back to top ↑</a>
      </div>
      <p className="footer-name" ref={name} aria-hidden>Suraj Kumar Sah</p>
    </footer>
  );
}

/* -------------------------------------------------------------------- app */

export default function App() {
  useSmoothScroll();
  const [ready, setReady] = useState(false);
  const [cmd, setCmd] = useState(0);
  const onReady = useCallback(() => setReady(true), []);
  const slug = useRoute();
  const study = slug ? featured.find(p => p.slug === slug) : undefined;
  const lastSlug = useRef<string | null>(null);
  useEffect(() => {
    if (study) { lastSlug.current = study.slug; document.title = `${study.name} case study | Suraj Kumar Sah`; return; }
    document.title = 'Suraj Kumar Sah | Full-stack software engineer';
    // back from a case study: return to that project on the home page
    const back = lastSlug.current; lastSlug.current = null;
    if (back) {
      requestAnimationFrame(() => { ScrollTrigger.refresh(); scrollToId(back, true); });
      setTimeout(() => { ScrollTrigger.refresh(); scrollToId(back, true); }, 400);
    }
  }, [study]);
  const closeStudy = useCallback(() => { history.pushState(null, '', location.pathname + location.search); window.dispatchEvent(new HashChangeEvent('hashchange')); }, []);
  return (
    <>
      <Preloader onDone={onReady} />
      <Nav onCmd={() => setCmd(c => c + 1)} forceSolid={!!study} />
      {study ? (
        <main><CaseStudy project={study} onClose={closeStudy} /></main>
      ) : (
        <main>
          <Hero ready={ready} />
          <Work />
          <About />
          <Experience />
          <Contact />
        </main>
      )}
      <Footer />
      <CommandMenu openSignal={cmd} />
    </>
  );
}
