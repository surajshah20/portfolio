import { useRef, type PointerEvent } from 'react';
import { motion, useReducedMotion, useSpring, useTransform } from 'motion/react';
import Magnet from './reactbits/Magnet';
import { site } from '../data/site';

const settle = { type: 'spring' as const, stiffness: 60, damping: 18 };

export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  // The name and the portrait drift apart slightly with the cursor, for depth.
  const lean = useSpring(0, settle);
  const nameX = useTransform(lean, v => v * -16);
  const faceX = useTransform(lean, v => v * 12);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (still || e.pointerType === 'touch' || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    lean.set(((e.clientX - r.left) / r.width) * 2 - 1);
  };

  return (
    <div className="hero" ref={ref} onPointerMove={onMove} onPointerLeave={() => lean.set(0)}>
      <div className="hero__stage">
        <motion.h1 className="hero__name" aria-label={site.name} style={{ x: nameX }}>
          <motion.span aria-hidden="true" initial={{ x: -70 }} animate={{ x: 0 }} transition={settle}>Suraj</motion.span>
          <motion.span aria-hidden="true" initial={{ x: 70 }} animate={{ x: 0 }} transition={settle}>Sah</motion.span>
        </motion.h1>
        <motion.div className="hero__face" style={{ x: faceX }}>
          <motion.img
            src="/images/suraj-portrait.webp"
            srcSet="/images/suraj-portrait-800.webp 800w, /images/suraj-portrait.webp 1300w"
            sizes="(max-width: 900px) 108vw, 56vw"
            width={1300}
            height={1177}
            alt="Suraj Kumar Sah, black and white portrait"
            initial={{ y: 60 }}
            animate={{ y: 0 }}
            transition={settle}
          />
        </motion.div>
      </div>
      <p className="hero__say">
        I build the hard parts of web products. <span>3D seat maps, print pipelines and multi-tenant SaaS, from Lalitpur, Nepal.</span>
      </p>
      <div className="hero__act">
        <p className="hero__open">Open to full-time roles</p>
        <div className="hero__btns">
          <Magnet padding={24} magnetStrength={5}>
            <a className="btn hero__talk" href="#contact">Let’s talk</a>
          </Magnet>
          <a className="btn hero__cv" href={site.resume}>Résumé</a>
        </div>
      </div>
    </div>
  );
}
