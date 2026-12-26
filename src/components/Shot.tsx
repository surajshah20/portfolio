import { motion } from 'motion/react';
import type { ProjectImage } from '../data/projects';

// A project picture that settles into its frame on scroll and lifts slightly on hover.
export default function Shot({ image, eager = false }: { image: ProjectImage; eager?: boolean }) {
  return (
    <motion.img
      className="shot"
      src={image.src}
      alt={image.alt}
      width={image.w}
      height={image.h}
      loading={eager ? 'eager' : 'lazy'}
      initial={{ scale: 1.07 }}
      whileInView={{ scale: 1 }}
      whileHover={{ scale: 1.025 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ type: 'spring', stiffness: 70, damping: 20 }}
    />
  );
}
