import type { StudyCredit, StudyImage, StudyPart, StudyPhone } from '../data/studies';

// The picture parts of a long case study.
const full = '(max-width: 1400px) calc(100vw - 48px), 1344px';
const half = '(max-width: 700px) calc(100vw - 48px), 660px';

const Picture = ({ image: i, sizes }: { image: StudyImage; sizes: string }) => (
  <figure>
    <img src={i.src} srcSet={i.small ? `${i.small} ${i.smallW ?? 900}w, ${i.src} ${i.w}w` : undefined} sizes={i.small ? sizes : undefined} alt={i.alt} width={i.w} height={i.h} loading="lazy" />
    {i.caption && <figcaption>{i.caption}</figcaption>}
  </figure>
);

export const Cover = ({ slug, alt }: { slug: string; alt: string }) => {
  const at = `/images/work/${slug}/cover`;
  return (
    <picture className="study__cover">
      <source media="(max-width: 700px)" srcSet={`${at}-phone.webp`} width={900} height={1125} />
      <img src={`${at}.webp`} srcSet={`${at}-1400.webp 1400w, ${at}.webp 2400w`} sizes="100vw" alt={alt} width={2400} height={1142} />
    </picture>
  );
};

export const Facts = ({ facts }: { facts: [string, string][] }) => (
  <dl className="facts">
    {facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}
  </dl>
);

export function Part({ part: [title, text, images = [], layout] }: { part: StudyPart }) {
  const beside = layout === 'beside';
  return (
    <section className={`part${beside ? ' part--beside' : ''}`}>
      <div className={beside ? 'part__text' : 'split part__text'}>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      {images.length > 0 && (
        <div className={`part__pics part__pics--${images.length}`}>
          {images.map(i => <Picture key={i.src} image={i} sizes={beside || images.length > 1 ? half : full} />)}
        </div>
      )}
    </section>
  );
}

export const Phones = ({ phones, band: [background, color], name }: { phones: StudyPhone[]; band: [string, string]; name: string }) => (
  <section className="phones" style={{ background, color }}>
    <div className="wrap">
      <h2>On a phone</h2>
      <ul>
        {phones.map(p => (
          <li key={p.src}>
            <img src={p.src} alt={`${name} on a phone: ${p.caption.toLowerCase()}`} width={p.w} height={p.h} loading="lazy" />
            <span>{p.caption}</span>
          </li>
        ))}
      </ul>
    </div>
  </section>
);

export const Note = ({ note, credits }: { note: string; credits?: StudyCredit[] }) => (
  <div className="wrap study__note">
    <p>{note}</p>
    {credits && (
      <ul>
        {credits.map(([work, source, by, licence, licenceUrl]) => (
          <li key={work}><a className="link" href={source}>{work}</a> by {by}, <a className="link" href={licenceUrl}>{licence}</a></li>
        ))}
      </ul>
    )}
  </div>
);
