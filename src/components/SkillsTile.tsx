import { useState } from 'react';
import { profile, skillGroups, skills } from '../data/content';

const PROJECTS = Array.from(new Set(skills.flatMap(s => s.usedIn ?? [])));

/** "What I use, and where": each skill is a pill tagged with the project that proves it.
 *  Pick a project (or hover a pill) to light up everything that went into it. */
export default function SkillsTile() {
  const [picked, setPicked] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const focus = hovered ?? picked;

  return (
    <div className="tile t-cream skills">
      <div className="skills-head">
        <h3 className="skills-title">What I use, and where</h3>
        <p className="skills-note">
          Every skill here shipped in a real project. Pick one to see what went into it.
          The full list is in my <a href={profile.resume} target="_blank" rel="noreferrer">résumé</a>.
        </p>
      </div>

      <div className="skills-filter" role="group" aria-label="Show the skills used in a project">
        <button className={`sk-proj ${picked === null ? 'is-on' : ''}`} aria-pressed={picked === null} onClick={() => setPicked(null)}>All</button>
        {PROJECTS.map(p => (
          <button key={p} className={`sk-proj ${picked === p ? 'is-on' : ''}`} aria-pressed={picked === p} onClick={() => setPicked(cur => (cur === p ? null : p))}>
            {p}
          </button>
        ))}
      </div>

      <div className="skills-groups">
        {skillGroups.map(g => (
          <div key={g.id} className="sk-group">
            <h4 className="sk-label"><i className={`sk-dot g-${g.id}`} />{g.label}</h4>
            <ul className="sk-list">
              {skills.filter(s => s.group === g.id).map(s => {
                const state = !focus ? '' : s.usedIn?.includes(focus) ? 'is-match' : 'is-dim';
                return (
                  <li
                    key={s.name}
                    className={`sk-pill g-${g.id} ${state}`}
                    onMouseEnter={() => s.usedIn?.length === 1 && setHovered(s.usedIn[0])}
                    onMouseLeave={() => setHovered(null)}
                  >
                    <span className="sk-name">{s.name}</span>
                    {s.usedIn && <span className="sk-used">{s.usedIn.length > 2 ? `${s.usedIn[0]} + ${s.usedIn.length - 1} more` : s.usedIn.join(', ')}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
