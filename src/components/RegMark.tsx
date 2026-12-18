/** Printer's registration mark: the site's logo and corner device. */
export default function RegMark({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg className={`regmark ${className}`} width={size} height={size} viewBox="0 0 28 28" aria-hidden>
      <circle cx="14" cy="14" r="8" fill="none" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="14" cy="14" r="3.2" fill="currentColor" />
      <line x1="14" y1="0" x2="14" y2="28" stroke="currentColor" strokeWidth="1.4" />
      <line x1="0" y1="14" x2="28" y2="14" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
