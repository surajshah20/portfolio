import { Link } from 'react-router-dom';
import Header from '../components/Header';
import Hero from '../components/Hero';
import ProjectCard from '../components/ProjectCard';
import Shot from '../components/Shot';
import Stat from '../components/Stat';
import Contact from '../components/Contact';
import { findProject, projects, smallerProjects } from '../data/projects';
import { jobs, site, skills } from '../data/site';

const blushbook = findProject('blushbook')!;
const aasan = findProject('aasan')!;
const aangan = findProject('aangan')!;
const others = projects.filter(p => p !== blushbook && p !== aasan && p !== aangan);

const BlushBook = () => (
  <section id="work" className="wrap feature">
    <div className="feature__text">
      <h2>BlushBook prints books people pay for</h2>
      <p>Customers lay out a photobook in the browser and receive it printed. I built all of it alone: the canvas editor, the 300 DPI print pipeline, the API and the deployment.</p>
      <div className="feature__stat">
        <strong>{blushbook.stat.value}</strong>
        <span>in sales, from <Stat text="55+" to={55} suffix="+" /> printed books delivered across Nepal</span>
      </div>
      <div className="links">
        <a className="btn btn--blue" href={blushbook.live.href}>{blushbook.live.label}</a>
        <Link className="link" to="/work/blushbook/">Read the case study</Link>
      </div>
    </div>
    <Link className="frame feature__pic" to="/work/blushbook/" aria-label="Read the BlushBook case study">
      <Shot image={blushbook.image} />
    </Link>
  </section>
);

const Aasan = () => (
  <section className="aasan dark">
    <div className="wrap">
      <div className="split split--end">
        <h2>Aasan shows the view from your seat before you book it</h2>
        <p className="aasan__intro">A 3D model of the TU Cricket Ground and QFX auditoriums, built to stay smooth on mid-range phones.</p>
      </div>
      <a className="aasan__view" href={aasan.live.href} aria-label="Open Aasan">
        <img src="/images/aasan-home.jpg" alt="Aasan: 3D cinema auditorium seating view for Himal Pari showing Front, Stalls, Club and Balcony sections" width={1912} height={922} loading="lazy" />
      </a>
      <div className="aasan__foot">
        <dl>
          <div><dt>seats rendered at 60 FPS</dt><dd><Stat text="15,000+" to={15000} separator="," suffix="+" /></dd></div>
          <div><dt>draw calls, down from 904</dt><dd><Stat text="175" from={175} to={904} direction="down" /></dd></div>
        </dl>
        <div className="links">
          <a className="btn btn--white" href={aasan.live.href}>Open the 3D version</a>
          <Link className="link" to="/work/aasan/">Case study</Link>
          <a className="link" href={aasan.source}>Code</a>
        </div>
      </div>
    </div>
  </section>
);

const Aangan = () => (
  <section className="wrap feature">
    <div className="feature__text">
      <h2>Aangan gives forty homes their own courtyard</h2>
      <p>Every home in this 20-floor tower above Phewa Lake has an open courtyard with one tree, and takes that tree’s name. Turn the tower, shift the light from day to night, and click any floor to open it.</p>
      <div className="feature__stat">
        <strong>{aangan.stat.value}</strong>
        <span>across <Stat text="20" to={20} /> floors, available to buy or rent</span>
      </div>
      <div className="links">
        <a className="btn btn--blue" href={aangan.live.href}>{aangan.live.label}</a>
        <Link className="link" to="/work/aangan/">Read the case study</Link>
      </div>
    </div>
    <Link className="frame feature__pic" to="/work/aangan/" aria-label="Read the Aangan case study">
      <Shot image={aangan.image} />
    </Link>
  </section>
);

const More = () => (
  <section className="wrap section">
    <h2>More projects</h2>
    <ul className="cards">
      {others.map(p => <ProjectCard key={p.slug} project={p} />)}
    </ul>
    <h3 className="smaller__title">Smaller builds</h3>
    <ul className="list">
      {smallerProjects.map(p => (
        <li key={p.name} className="more">
          <h4>{p.name}</h4>
          <p>{p.summary}</p>
          <div className="more__acts">
            {p.live && <a className="btn btn--line btn--small" href={p.live} aria-label={`${p.name} live site`}>Live site</a>}
            {p.source && <a className="btn btn--line btn--small" href={p.source} aria-label={`${p.name} code on GitHub`}>Code</a>}
          </div>
        </li>
      ))}
    </ul>
  </section>
);

const About = () => (
  <section id="about" className="wrap section split about">
    <img src="/images/suraj-cafe.webp" alt="Suraj sitting in a café in front of a painted wall" width={848} height={1000} loading="lazy" />
    <div>
      <h2>About</h2>
      <p className="about__lead">Most of my work starts as a hard rendering or data problem, like thousands of seats on a <span className="nowrap">mid-range</span> phone, and ends as something a customer can pay for.</p>
      <p>I care about deterministic state, fast APIs and interfaces that hold up under real load. My brother Sagar and I also run <a className="link" href={site.studio}>RASH</a>, a two-person studio: he designs, I build.</p>
    </div>
  </section>
);

const Experience = () => (
  <section id="experience" className="wrap section">
    <h2>Experience</h2>
    <ul className="list">
      {jobs.map(j => (
        <li key={j.role} className="job">
          <span>{j.when}</span>
          <h3>{j.role}</h3>
          <p>{j.text}</p>
        </li>
      ))}
    </ul>
    <h3 className="skills__title">What I use, and where</h3>
    <div className="skills">
      {skills.map(group => (
        <div key={group.name}>
          <h4>{group.name}</h4>
          <ul>{group.items.map(([skill, where]) => <li key={skill}>{skill}<span>{where}</span></li>)}</ul>
        </div>
      ))}
    </div>
  </section>
);

export default function Home() {
  return (
    <>
      <Header tone="blue" label={site.role} />
      <main>
        <Hero />
        <BlushBook />
        <Aasan />
        <Aangan />
        <More />
        <About />
        <Experience />
      </main>
      <Contact />
    </>
  );
}
