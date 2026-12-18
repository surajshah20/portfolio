# Suraj Kumar Sah | Portfolio (v3)

Monochrome editorial developer portfolio for **Suraj Kumar Sah** (Full-Stack Software Engineer), built with **React 19**, **Vite 8**, **TypeScript**, **GSAP**, **Motion**, **Lenis**, and **Three.js**. Uses React Bits primitives (`src/components/reactbits`, license in that folder).

**Live:** [https://surajkumarsah.vercel.app/](https://surajkumarsah.vercel.app/)

---

## Quick Start

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # tsc -b && vite build -> dist/
npm run preview   # preview production build locally
npm run lint      # oxlint
```

---

## Project Structure

- `src/App.tsx`: Main single-page layout, hero project list, sections, and hash routing (`#/work/<slug>`)
- `src/data/content.ts`: Single source of truth for profile copy, projects, case studies, skills, and timeline
- `src/components/CaseStudy.tsx`: Dedicated case study views (`BlushBook`, `Aasan`, `DevGuard AI`, `Agency OS`, `TenderMero`)
- `src/components/CommandMenu.tsx`: `Ctrl+K` / `Cmd+K` command palette for quick navigation and project search
- `src/components/Preloader.tsx`: Opening counter preloader
- `src/components/HalftonePortrait.tsx`: Interactive halftone portrait (`src/data/portrait.json`)
- `src/components/Stadium.tsx`: 3D stadium component (Three.js)
- `src/components/ArchiveSlider.tsx`: Project archive slider
- `src/assets/`: Optimized WebP portrait, cafe photo, and project cover screenshots
- `src/styles.css`: Design tokens and global styles
- `public/resume/Suraj-Kumar-Sah-Resume.pdf`: Resume PDF linked from the navigation bar
- `vercel.json`: Vercel Vite preset (`npm run build`, output `dist`)

---

## Deployment (Vercel)

`vercel.json` is preconfigured for **Framework Preset: Vite**, **Build Command: `npm run build`**, and **Output Directory: `dist`**. No environment variables are required.
