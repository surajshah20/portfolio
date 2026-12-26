import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import App from './App';
import { projects } from './data/projects';

export { pageMeta } from './meta';
export { site } from './data/site';
export const routes: string[] = ['/', ...projects.map(p => `/work/${p.slug}/`)];

export const render = (url: string): string =>
  renderToString(
    <StaticRouter location={url}>
      <App />
    </StaticRouter>
  );
