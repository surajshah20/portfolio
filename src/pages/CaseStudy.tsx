import { Link, useParams } from 'react-router-dom';
import Header from '../components/Header';
import Shot from '../components/Shot';
import NotFound from './NotFound';
import { findProject, nextProject } from '../data/projects';

export default function CaseStudy() {
  const { slug } = useParams();
  const project = findProject(slug);
  if (!project) return <NotFound />;
  const next = nextProject(slug);

  return (
    <>
      <Header />
      <main key={slug} className="wrap study">
        <div className="split split--end">
          <h1>{project.name}</h1>
          <div className="study__intro">
            <p>{project.intro}</p>
            <div className="links">
              <a className="btn btn--blue" href={project.live.href}>{project.live.label}</a>
              {project.source && <a className="link" href={project.source}>Source</a>}
            </div>
          </div>
        </div>

        <div className="frame study__pic"><Shot image={project.image} eager /></div>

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
          {project.parts.map(([title, text]) => (
            <div key={title} className="split study__part">
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
          <div className="split study__part study__part--stack">
            <h3>Stack</h3>
            <p>{project.stack}</p>
          </div>
        </section>
      </main>
      <Link className="next" to={`/work/${next.slug}/`}>
        <span className="wrap"><strong>Next: {next.name}</strong><span>{next.kind}</span></span>
      </Link>
    </>
  );
}
