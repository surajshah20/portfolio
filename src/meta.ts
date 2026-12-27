import { site } from './data/site';
import { findProject } from './data/projects';
import { studies } from './data/studies';

export interface PageMeta {
  title: string;
  description: string;
  path: string | null;
  image?: string;
}

export function pageMeta(pathname: string): PageMeta {
  const project = findProject(pathname.match(/^\/work\/([^/]+)/)?.[1]);
  if (project) return { title: `${project.name} case study | ${site.name}`, description: project.intro, path: `/work/${project.slug}/`, image: studies[project.slug] ? `/og-${project.slug}.jpg` : undefined };
  if (pathname === '/') return { title: site.title, description: site.description, path: '/' };
  return { title: `Page not found | ${site.name}`, description: site.description, path: null };
}
