import { useEffect, useRef, useState } from 'react';
import { site } from '../data/site';

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
    } catch {
      return; // The address is still on the page to click or select.
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1800);
  };

  return (
    <footer id="contact" className="contact dark">
      <div className="contact__text">
        <div>
          <h2>Have something to build?</h2>
          <p>I’m open to full-stack roles and good problems. Email is the fastest way to reach me.</p>
          <div className="contact__mail">
            <a className="link" href={`mailto:${site.email}`}>{site.email}</a>
            <button type="button" className="btn btn--white" onClick={copy} aria-live="polite">{copied ? 'Copied' : 'Copy email'}</button>
          </div>
        </div>
        <div className="contact__foot">
          <div>
            <a href={site.github}>GitHub</a>
            <a href={site.linkedin}>LinkedIn</a>
            <a href={site.resume}>Résumé</a>
          </div>
          <span>© {new Date().getFullYear()} {site.name}</span>
        </div>
      </div>
      <img src="/images/suraj-profile.webp" alt="Suraj Kumar Sah in profile, wearing a suit" width={1257} height={1300} loading="lazy" />
    </footer>
  );
}
