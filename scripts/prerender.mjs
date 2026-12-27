// Writes real HTML for every page, so search engines and link previews can read it.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const { render, routes, pageMeta, site } = await import(pathToFileURL(resolve('.ssr/entry-server.js')).href);
const template = await readFile('dist/index.html', 'utf8');
const esc = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: site.name,
  url: site.url,
  jobTitle: site.role,
  address: { '@type': 'PostalAddress', addressLocality: 'Lalitpur', addressCountry: 'NP' },
  sameAs: [site.github, site.linkedin]
};

const page = url => {
  const m = pageMeta(url);
  const head = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    '<meta property="og:type" content="website" />',
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:image" content="${site.url}${m.image || '/og.jpg'}" />`,
    '<meta name="twitter:card" content="summary_large_image" />'
  ];
  if (m.path) head.push(`<link rel="canonical" href="${site.url}${m.path}" />`, `<meta property="og:url" content="${site.url}${m.path}" />`);
  else head.push('<meta name="robots" content="noindex" />');
  if (url === '/') head.push(`<script type="application/ld+json">${JSON.stringify(person)}</script>`);
  return template
    .replace(/<!--head-->[\s\S]*<!--\/head-->/, () => head.join('\n    '))
    .replace('<!--app-->', () => render(url));
};

for (const url of routes) {
  await mkdir(`dist${url}`, { recursive: true });
  await writeFile(`dist${url}index.html`, page(url));
}
await writeFile('dist/404.html', page('/404'));
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);
await writeFile(
  'dist/sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes
    .map(r => `  <url><loc>${site.url}${r}</loc></url>`)
    .join('\n')}\n</urlset>\n`
);
await rm('.ssr', { recursive: true, force: true });
console.log(`Prerendered ${routes.length} pages`);
