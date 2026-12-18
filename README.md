# Suraj Kumar Sah — portfolio (v2, "print proof")

React 19 + Vite + TypeScript. Animated with GSAP, Motion and Lenis. Uses React Bits components
(src/components/reactbits, licence in that folder).

## Run
npm install
npm run dev        # http://localhost:5173
npm run build      # output in dist/

## Before you deploy
1. Copy your resume PDF to: public/resume/Suraj-Kumar-Sah-Resume.pdf
2. Edit all text, projects, stats and links in: src/data/content.ts
3. Contact form currently opens the visitor's mail app (mailto). To keep your old form backend,
   replace the `submit` function in the Contact section of src/App.tsx with your fetch() call.

## Deploy to Vercel
Push to GitHub, import in Vercel. Framework preset: Vite. Build: `npm run build`. Output: `dist`.

## Where things live
- src/config.ts                        pick the hero: "stadium" or "portrait"
- src/components/Stadium.tsx           3D stadium hero (Three.js, ~14.5k instanced seats)
- src/components/HalftonePortrait.tsx  interactive CMY halftone portrait (data in src/data/portrait.json)
- src/components/ProjectArt.tsx        SVG illustration for each project card
- src/styles.css                       all design tokens (colours, type) at the top
- src/App.tsx                          every section of the page
