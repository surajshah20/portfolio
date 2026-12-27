import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Shot from '../components/Shot';
import { Cover, Facts, Note, Part, Phones } from '../components/Study';
import NotFound from './NotFound';
import { findProject, nextProject } from '../data/projects';
import { studies } from '../data/studies';

export default function CaseStudy() {
  const { slug } = useParams();
  const project = findProject(slug);
  if (!project || !slug) return <NotFound />;
  const next = nextProject(slug);
  const long = studies[slug];

  return (
    <>
      <Header />
      <main key={slug} className="study">
        <div className="wrap split split--end">
          <h1>{project.name}</h1>
          <div className="study__intro">
            <p>{project.intro}</p>
            <div className="links">
              <a className="btn btn--blue" href={project.live.href}>{project.live.label}</a>
              {project.source && <a className="link" href={project.source}>Code</a>}
            </div>
          </div>
        </div>

        {long
          ? <Cover slug={slug} alt={long.cover} />
          : <div className="wrap"><div className="frame study__pic"><Shot image={project.image} eager /></div></div>}

        <div className="wrap">
          {long && <Facts facts={long.facts} />}

          <section className="split study__problem">
            <div>
              <h2>The problem</h2>
              <p>{project.problem}</p>
            </div>
            <div className="study__stat">
              <strong>{project.stat.value}</strong>
              <span>{project.stat.label}</span>
            </div>
          </section>

          <section className="study__built">
            <h2>How I built it</h2>
            {(long ? long.parts : (project.parts ?? [])).map(part => <Part key={part[0]} part={part} />)}
          </section>
        </div>

        {long && <Phones phones={long.phones} band={long.band} name={project.name} />}

        <div className="wrap">
          <div className="split part study__stack">
            <h3>Stack</h3>
            <p>{project.stack}</p>
          </div>
        </div>

        {long && <Note note={long.note} credits={long.credits} />}
      </main>
      <nav aria-label="Next project">
        <Link className="next" to={`/work/${next.slug}/`}>
          <span className="wrap"><strong>Next: {next.name}</strong><span>{next.kind}</span></span>
        </Link>
      </nav>
    </>
  );
}
