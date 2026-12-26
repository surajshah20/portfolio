import { useEffect, useRef, useState } from 'react';

type Props = {
  src: string;
  alt: string;
  ratio: number;
  video?: { mp4: string; webm?: string };
  /** play as soon as it is visible (case-study cover) rather than only while in the middle of the screen */
  eager?: boolean;
};

const canAutoplay = () => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return !c?.saveData;
};

/** A screenshot that becomes a muted, looping screen recording while it is on screen.
 *  Without a video (or with reduced motion / data saver on) it stays a plain image. */
export default function ProjectMedia({ src, alt, ratio, video, eager = false }: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [useVideo] = useState(() => !!video && canAutoplay());
  const [paused, setPaused] = useState(false); // paused by the visitor
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    const v = ref.current;
    if (!useVideo || !v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !pausedRef.current) {
        if (v.preload !== 'auto') { v.preload = 'auto'; v.load(); }
        v.play().catch(() => { /* autoplay refused: the poster stays */ });
      } else {
        v.pause();
      }
    }, { threshold: eager ? 0.15 : 0.45 });
    io.observe(v);
    return () => io.disconnect();
  }, [useVideo, eager]);

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault(); e.stopPropagation();
    const v = ref.current; if (!v) return;
    if (v.paused) { setPaused(false); v.play().catch(() => {}); } else { setPaused(true); v.pause(); }
  };

  if (!useVideo || !video) {
    return <img src={src} alt={alt} loading="lazy" decoding="async" width={1000} height={Math.round(1000 / ratio)} />;
  }
  return (
    <>
      <video ref={ref} className="pvideo" poster={src} muted loop playsInline preload="none" aria-label={alt}>
        {video.webm && <source src={video.webm} type="video/webm" />}
        <source src={video.mp4} type="video/mp4" />
      </video>
      <button className="pvideo-toggle" onClick={toggle} aria-label={paused ? 'Play video' : 'Pause video'}>
        {paused ? 'Play' : 'Pause'}
      </button>
    </>
  );
}
