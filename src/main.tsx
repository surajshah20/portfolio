import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/host-grotesk';
import './styles.css';
import App from './App';

// Old links looked like /#/work/aasan. Send them to the real page.
const legacy = window.location.hash.match(/^#\/work\/([a-z-]+)/);

if (legacy) {
  window.location.replace(`/work/${legacy[1]}/`);
} else {
  const root = document.getElementById('root')!;
  const app = (
    <StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </StrictMode>
  );
  // Built pages arrive with their HTML in place; the dev server starts empty.
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
