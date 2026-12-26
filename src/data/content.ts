import blushbookCover from '../assets/covers/blushbook-v2.webp';
import ukaloCover from '../assets/covers/ukalo.webp';
import aasanCover from '../assets/covers/aasan.webp';
import devguardCover from '../assets/covers/devguard.webp';
import tendermeroCover from '../assets/covers/tendermero.webp';
import agencyosCover from '../assets/covers/agencyos.webp';
import portraitPhoto from '../assets/suraj.webp';

export const photo = { src: portraitPhoto, ratio: 960 / 1200, alt: 'Suraj Kumar Sah, black and white portrait' };

export const profile = {
  name: 'Suraj Kumar Sah',
  role: 'Full-stack software engineer',
  city: 'Lalitpur, Nepal',
  email: 'suraj27227@gmail.com',
  github: 'https://github.com/surajshah20',
  githubHandle: '@surajshah20',
  linkedin: 'https://linkedin.com/in/surajshahcs',
  linkedinHandle: '/in/surajshahcs',
  resume: '/resume/Suraj-Kumar-Sah-Resume.pdf'
};

export type ArtKind = 'book' | 'stadium' | 'diff' | 'kanban' | 'search';

export interface Project {
  slug: string;
  name: string;
  kind: string;
  year: string;
  metric: { value: string; label: string };
  summary: string;
  notes: string[];
  stack: string[];
  live?: string;
  source?: string;
  art: ArtKind;
  cover?: { src: string; ratio: number; alt: string };
  /** Optional muted screen recording, played in place of the cover when it scrolls into view.
   *  Files live in public/video/ (e.g. 'video/aasan.mp4'); webm is optional and preferred when present. */
  video?: { mp4: string; webm?: string };
  /** Case-study page: the problem, then the decisions that shaped the build. */
  study: { problem: string; role: string; decisions: { title: string; body: string }[] };
}

export const featured: Project[] = [
  {
    slug: 'blushbook',
    name: 'BlushBook',
    kind: 'Web-to-print photobook SaaS',
    year: '2026',
    metric: { value: 'NPR 1,03,188', label: 'in sales, from 55+ printed books delivered across Nepal' },
    summary:
      'Customers design a photobook in the browser and receive it printed. I built the canvas editor, the print pipeline and the API behind it.',
    notes: [
      'Konva.js canvas engine with live transforms, pan/zoom cropping and snap-alignment guides.',
      'Client-side jsPDF pipeline that outputs 300 DPI print-ready PDFs with bleed margins and spine width calculated per book.',
      'Zustand store with multi-step undo/redo and automatic draft recovery for long design sessions.',
      'Template load cut from ~15s to near-instant by caching around PostgreSQL cold starts.',
      'REST API with Admin/User roles, Cloudinary image handling, and regression tests across auth, editor and orders.'
    ],
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL', 'Konva.js', 'Zustand', 'Cloudinary', 'jsPDF'],
    study: {
      problem: 'Ordering a printed photobook in Nepal meant sending photos over chat and waiting for a designer. BlushBook lets customers lay out the whole book themselves in the browser, then turns that layout into a file a print shop can use without touching it.',
      role: 'Solo engineer: editor, print pipeline, API, deployment',
      decisions: [
        { title: 'A real canvas editor, not a form', body: 'The editor runs on Konva.js with live transforms, pan and zoom cropping, and snap guides, so people can arrange photos the way they would on paper.' },
        { title: 'Print files made in the browser', body: 'A client-side jsPDF pipeline outputs 300 DPI PDFs with bleed margins and a spine width calculated for each book, so the print shop gets a file that is ready to go.' },
        { title: 'Long sessions that never lose work', body: 'A Zustand store keeps multi-step undo and redo, and drafts are recovered automatically if the tab closes halfway through a book.' },
        { title: 'Templates that open instantly', body: 'Template loads took about 15 seconds when PostgreSQL was waking from a cold start. Caching around that brought them close to instant.' }
      ]
    },
    live: 'https://getblushbook.com',
    art: 'book',
    cover: { src: blushbookCover, ratio: 1374 / 722, alt: 'BlushBook homepage: a shelf of photobook spines with the Korea book pulled out' }
  },
  {
    slug: 'aasan',
    name: 'Aasan',
    kind: '3D stadium & cinema ticketing',
    year: '2026',
    metric: { value: '15,000+', label: 'instanced seats rendered at 60 FPS' },
    summary:
      'Pick a seat at TU Cricket Ground or a QFX auditorium and see the view from it before you book.',
    notes: [
      '3D digital twins of the venues with camera moves that land on each seat’s eye position.',
      'Draw calls cut from 904 to 175 with geometry batching, seat LODs, raycast gating and an adaptive DPR regulator.',
      'On-demand rendering and zero Three.js memory leaks across 10 consecutive venue switches.',
      '5-minute seat holds, simulated eSewa / Khalti / Fonepay / IME Pay, and PDF/PNG passes with Devanagari type.',
      'English/Nepali UI, short deep links, and an accessible 2D SVG fallback for low-end hardware.'
    ],
    stack: ['React 18', 'TypeScript', 'Three.js', 'React Three Fiber', 'Zustand', 'Tailwind CSS', 'jsPDF'],
    study: {
      problem: 'When you book a seat at a stadium or cinema, you usually can’t tell what you’ll actually see from it. Aasan shows the real view from every seat in a 3D model of the venue, and it needs to run smoothly on the mid-range phones most people in Nepal use.',
      role: 'Solo engineer: 3D scenes, booking flow, performance work',
      decisions: [
        { title: 'Digital twins of real venues', body: 'TU Cricket Ground and QFX auditoriums are modelled in 3D, and the camera moves to each seat’s eye position so the preview matches the real view.' },
        { title: 'From 904 draw calls to 175', body: 'Geometry batching, seat level-of-detail, raycast gating and an adaptive pixel-ratio regulator keep 15,000+ instanced seats at 60 FPS.' },
        { title: 'No leaks across venue switches', body: 'Rendering happens only on demand, and memory stays flat across 10 venue switches in a row.' },
        { title: 'A booking flow built for Nepal', body: 'Five-minute seat holds, simulated eSewa, Khalti, Fonepay and IME Pay checkout, tickets in Devanagari, an English and Nepali interface, and a 2D fallback for low-end devices.' }
      ]
    },
    live: 'https://aasan.vercel.app/',
    source: 'https://github.com/surajshah20/aasan',
    art: 'stadium',
    cover: { src: aasanCover, ratio: 1600 / 772, alt: 'Aasan seat view from the pavilion at TU International Cricket Ground' }
  },
  {
    slug: 'ukalo',
    name: 'Ukalo',
    kind: 'Trek booking concept, WebGL',
    year: '2026',
    metric: { value: '500 m', label: 'nightly climb limit, enforced by an automatic itinerary check' },
    summary:
      'A trek booking site that starts with how high you want to go. Drag a height ruler and the real Himalaya fills with colour up to that level. Built at RASH Studio; design and identity by Sagar Shah.',
    notes: [
      'Hand-written WebGL draws contours, shading and colour live from measured elevation for four regions, so any height can be the waterline.',
      'Terrain from Mapzen terrain tiles (SRTM and GMTED2010 data), with trails traced over it between stops.',
      'All four itineraries follow altitude guidance: no more than 500 m higher per night above 3,000 m, with rest days. An automatic check fails if an edit breaks the rule.',
      'The photo changes with the trek and with each day as you read the itinerary.',
      'A booking flow that totals lodges, guide, porter, hotels and gear into a trek pass showing your own climb. It is a demo: nothing is booked or charged.'
    ],
    stack: ['WebGL', 'GLSL', 'JavaScript', 'Mapzen terrain tiles', 'SRTM / GMTED2010'],
    study: {
      problem: 'Trek sites sell the photograph, but how high you sleep decides how many days you need, which months work and how your body copes. Ukalo makes height the first question: pick an altitude and see which treks reach it.',
      role: 'Developer at RASH Studio: WebGL map, itinerary checks and booking flow. Naming, identity and art direction by Sagar Shah.',
      decisions: [
        { title: 'A real map, drawn live', body: 'The terrain is measured elevation, not a picture. WebGL draws the contours, shading and colour in real time, so the "flood" can stop at any height the ruler points to.' },
        { title: 'Paced by a rule, not a brochure', body: 'Every itinerary keeps to the usual altitude advice of at most 500 m higher per night above 3,000 m, with rest days. A check fails automatically if an edit breaks that limit.' },
        { title: 'Photos that follow the reader', body: 'Choosing a trek swaps the opening photograph, and reading down the day-by-day plan swaps it again for that day. Days without a good photo go without one.' },
        { title: 'Rooms that get simpler as you climb', body: 'Each night is a small floor plan hung at its own height. Choosing Comfort shows private bathrooms only in villages where trekking guides report them.' }
      ]
    },
    live: 'https://rashstudio.in/concepts/ukalo/',
    art: 'search',
    cover: { src: ukaloCover, ratio: 1295 / 726, alt: 'Ukalo: a height ruler at 5,364 m beside a contour map of the Khumbu valley, coloured lime up to that height' }
  },
  {
    slug: 'devguard',
    name: 'DevGuard AI',
    kind: 'Code review & security agent',
    year: '2026',
    metric: { value: '44', label: 'automated tests behind every patch it writes' },
    summary:
      'Point it at a repository and it finds vulnerabilities, explains them, and writes a .patch you can apply with git apply.',
    notes: [
      'Deterministic AST analysis combined with Google Gemini to find issues and explain root causes.',
      'In-memory repo inspection over the GitHub API with size limits, credential redaction and prompt-injection isolation.',
      'Detectors for OWASP Top 10 and common CWEs, plus an in-memory ESLint engine with zero disk writes.',
      'Unified-diff patch generation so fixes apply directly with git apply.',
      'Dashboard with severity distribution and markdown reports, CI on GitHub Actions.'
    ],
    stack: ['Node.js', 'Express', 'React', 'Vite', 'Gemini API', 'ESLint', 'Zod', 'Octokit'],
    study: {
      problem: 'Code review catches style issues but often misses security problems, and when a scanner does flag something, someone still has to work out the fix. DevGuard reads a GitHub repository, explains each issue, and writes the fix as a patch.',
      role: 'Solo engineer: analysis engine, AI layer, dashboard, CI',
      decisions: [
        { title: 'Deterministic analysis first, AI second', body: 'AST analysis and an in-memory ESLint engine find the issues. Google Gemini then explains the root cause, so the AI only explains findings and never decides what counts as one.' },
        { title: 'Safe by default', body: 'Repositories are read in memory over the GitHub API, with size limits, credential redaction and prompt-injection isolation, and nothing is written to disk.' },
        { title: 'Fixes you can apply', body: 'Each fix is a unified diff that applies with git apply, backed by 44 automated tests.' },
        { title: 'Reports people read', body: 'A dashboard shows how severe the issues are, exports markdown reports, and runs in CI on GitHub Actions.' }
      ]
    },
    live: 'https://devguardai-gqng.onrender.com',
    source: 'https://github.com/surajshah20/devguardai',
    art: 'diff',
    cover: { src: devguardCover, ratio: 1389 / 600, alt: 'DevGuard AI scan of the Agency OS repository finishing in 8.56 seconds with no issues found' }
  },
  {
    slug: 'agency-os',
    name: 'Agency OS',
    kind: 'Multi-tenant SaaS for marketing agencies',
    year: '2026',
    metric: { value: '7 roles', label: 'from owner to external client, enforced by policy' },
    summary:
      'One workspace for an agency’s clients, campaigns, content approvals and ad spend, with each agency fully isolated.',
    notes: [
      'Tenant isolation enforced on every Prisma query, so users switch agencies without signing in again.',
      'Policy-based RBAC across owner, admin, campaign manager, designer, writer, marketing executive and external client.',
      'Campaign lifecycles on a 5-column Kanban board with side panels and threaded comments.',
      'Content Studio with immutable version history and an approval portal for clients.',
      'Plan quotas, five currencies, and hybrid JWT + httpOnly cookie auth.'
    ],
    stack: ['React 18', 'TypeScript', 'Vite', 'TanStack Query', 'Node.js', 'Express', 'Prisma', 'PostgreSQL'],
    study: {
      problem: 'Marketing agencies juggle clients, campaigns, content approvals and ad budgets across chat, spreadsheets and email. Agency OS puts it all in one workspace, and keeps every agency’s data separate from every other agency’s.',
      role: 'Solo engineer: data model, auth and permissions, front end',
      decisions: [
        { title: 'Isolation in every query', body: 'Every Prisma query is scoped to the current agency, and people who belong to several agencies switch between them without signing in again.' },
        { title: 'Permissions as policies', body: 'Seven roles, from owner to external client, are enforced by policies instead of checks scattered through the code.' },
        { title: 'Work that moves on a board', body: 'Campaigns move through a five-column Kanban board with side panels and threaded comments.' },
        { title: 'Approvals with a paper trail', body: 'The Content Studio keeps version history that can’t be edited, and clients approve content in their own portal.' }
      ]
    },
    live: 'https://campaign-management-system-silk.vercel.app/',
    source: 'https://github.com/surajshah20/campaign-management-system',
    art: 'kanban',
    cover: { src: agencyosCover, ratio: 1145 / 438, alt: 'Agency OS task board with campaigns across five status columns' }
  },
  {
    slug: 'tendermero',
    name: 'TenderMero',
    kind: 'Procurement & tender search',
    year: '2026',
    metric: { value: 'Daily', label: 'tender updates from public procurement portals' },
    summary:
      'Collects public tenders from scattered sources, structures them with AI, and makes them searchable in one place.',
    notes: [
      'Ingestion with Firecrawl, structured into clean records with Claude.',
      'PostgreSQL tsvector columns with GIN indexes for fast full-text search.',
      'React 18 front end on a Node.js / Express API.'
    ],
    stack: ['React 18', 'Node.js', 'Express', 'PostgreSQL', 'Firecrawl', 'Claude API'],
    study: {
      problem: 'Public tenders in Nepal are spread across several portals in inconsistent formats, so finding the ones that matter takes hours. TenderMero collects them, structures them, and makes them searchable in one place.',
      role: 'Solo engineer: ingestion, data model, search, front end',
      decisions: [
        { title: 'Collect, then structure', body: 'Firecrawl collects notices from the source portals, and Claude turns each one into a clean, consistent record.' },
        { title: 'Search in the database', body: 'PostgreSQL tsvector columns with GIN indexes give fast full-text search without running a separate search service.' },
        { title: 'Filters that match how buyers think', body: 'Notices can be filtered by sector and status in a React 18 front end on a Node.js and Express API.' }
      ]
    },
    live: 'https://tender-mero.vercel.app/',
    source: 'https://github.com/surajshah20/TenderMero',
    art: 'search',
    cover: { src: tendermeroCover, ratio: 1464 / 823, alt: 'TenderMero tender search with sector filters' }
  }
];

export const archive: { name: string; kind: string; detail: string; stack: string; year: string; link?: string }[] = [
  { name: 'Jal', kind: 'Paper mill concept site, RASH Studio', detail: 'Hand-written WebGL works out each sheet live; the watermark only shows when light comes through. Design by Sagar Shah', stack: 'WebGL, Blender', year: '2026', link: 'https://rashstudio.in/concepts/jal/' },
  { name: 'Manzil', kind: 'Lunch carrier concept site, RASH Studio', detail: 'Stack builder and unstacking animation driven by a 3D model with real dimensions. Design by Sagar Shah', stack: 'React, GSAP, Motion, Blender', year: '2026', link: 'https://rashstudio.in/concepts/manzil/' },
  { name: 'ExploreHimalaya', kind: 'Trekking booking platform', detail: 'Multi-tier itinerary booking on a REST API and PostgreSQL', stack: 'React, Node.js, Express', year: '2026' },
  { name: 'AI-Solutions', kind: 'AI startup platform & CMS, capstone', detail: 'Custom CMS and AI triage assistant, verified by 58 black-box tests', stack: 'Node.js, Express, PostgreSQL', year: '2026' },
  { name: 'PrimeTrade', kind: 'Trading dashboard', detail: 'JWT + RBAC protected trading routes backed by PostgreSQL', stack: 'React, Node.js, Express', year: '2025' },
  { name: 'Ledger', kind: 'Finance analytics dashboard', detail: 'A reactive store with no framework, and Chart.js cash-flow analytics', stack: 'Vanilla JS, HTML, CSS', year: '2025' }
];

export const stats = [
  { to: 55, suffix: '+', label: 'printed photobooks shipped to real customers' },
  { to: 12, suffix: '', label: 'projects built and deployed' },
  { to: 102, suffix: '+', label: 'automated and QA tests written' },
  { to: 80, suffix: '%', label: 'fewer draw calls in Aasan after optimisation' }
];

export const stack = [
  { title: 'Frontend', wide: true, items: ['React & TypeScript', 'Three.js / R3F / WebGL', 'Zustand & TanStack Query', 'Konva.js canvas', 'Tailwind CSS & Vite'] },
  { title: 'Backend & APIs', items: ['Node.js & Express', 'REST APIs & RBAC', 'Zod', 'ESLint API & AST analysis', 'JWT / OAuth / Passport'] },
  { title: 'Data', items: ['PostgreSQL (tsvector / GIN)', 'Prisma & node-pg-migrate', 'Neon', 'MongoDB', 'Cloudinary'] },
  { title: 'Testing', items: ['Playwright', 'Axe-Core (WCAG 2.1)', 'Three.js profiling', 'Regression testing', 'Postman'] },
  { title: 'AI & shipping', items: ['Gemini & Claude APIs', 'Firecrawl & Octokit', 'GitHub Actions CI', 'Vercel & Render', 'jsPDF'] }
];

export const journey = [
  {
    when: '2026 – now',
    title: 'Co-founder & developer, RASH Studio',
    body: 'A two-person design and development studio with my brother Sagar Shah. He designs; I build what ships, including the WebGL concept sites Ukalo, Jal and Manzil. rashstudio.in'
  },
  {
    when: 'Jan 2026 – now',
    title: 'Full-stack software engineer, BlushBook',
    body: 'Built and run a commercial web-to-print SaaS: the Konva.js editor, the 300 DPI PDF pipeline, and the API. 55+ printed orders delivered.'
  },
  {
    when: '2026',
    title: 'Creator & lead developer, independent products',
    body: 'Aasan, Agency OS, DevGuard AI and TenderMero, each designed, built and deployed end to end.'
  },
  {
    when: '2025 – 2026',
    title: 'Full-stack web & systems developer',
    body: 'ExploreHimalaya, PrimeTrade, Ledger, and the AI-Solutions capstone with 58 documented black-box tests.'
  },
  {
    when: '2023 – 2026',
    title: 'BSc (Hons) Computer Systems Engineering',
    body: 'ISMT College, Lalitpur, affiliated with the University of Sunderland. Results published; certificate pending convocation.'
  }
];

export const marquee = ['React', 'TypeScript', 'Node.js', 'PostgreSQL', 'Three.js', 'Zustand', 'Playwright', 'Konva.js', 'Prisma'];

/** Card colour for each project in the work ring, the curtain and its case study. */
export const projectTheme: Record<string, { bg: string; fg: string }> = {
  blushbook: { bg: '#f3efe7', fg: '#14110f' },
  aasan: { bg: '#d7f25c', fg: '#14110f' },
  ukalo: { bg: '#2a54ff', fg: '#ffffff' },
  devguard: { bg: '#ffb8d1', fg: '#14110f' },
  'agency-os': { bg: '#ff5b2e', fg: '#14110f' },
  tendermero: { bg: '#ffffff', fg: '#14110f' }
};

/** GitHub contribution levels (0–4), one column per week from June 2026, read from the profile graph.
 *  Shown when the live GitHub data can't be loaded. */
export const contribFallback = {
  from: '2026-06-01',
  weeks: [[2,2,4,1,1,0,1],[0,0,2,3,1,0,0],[0,0,0,0,0,0,0],[0,0,2,2,2,1,0],[0,0,0,0,1,1,0],[0,0,1,1,0,0,1],[0,1,0,0,0,0,0],[1,0,0,1,1,1,1],[0,1,1,1,1,1,1],[1,1,2,1,1,1,1],[0,3,2,2,1,1,0],[0,1,0,0,0,1,1],[1,1,0,1,1,1,1],[1,1,1,1,3,2,1],[1,1,1,1,1,2,1],[2,1,1,1,0,0,0],[0,1,1,0,0,0,0],[0,0,1,2,1,1,1],[1,1,1,1,2,2,1],[1,1,1,1,2,1,1],[1,1,1,1,1,1,1],[0,1,0,0,1,2,1],[0,1,0,1,1,2,1],[1,1,1,4,2,1,1],[1,1,2,3,4,4,0],[1,1,1,1,1,1,1],[0,0,1,4,4,4,4],[2,2,1,2,1,2,2],[3,1,1,2,1,4,0]] as number[][]
};

/** The skills worth showing, each tied to the projects that prove it (taken from each project's stack). Full list lives in the résumé. */
export type SkillGroup = 'frontend' | 'backend' | 'data' | 'testing' | 'shipping';
export const skillGroups: { id: SkillGroup; label: string }[] = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'data', label: 'Data' },
  { id: 'testing', label: 'Testing' },
  { id: 'shipping', label: 'AI & shipping' }
];
export const skills: { name: string; group: SkillGroup; usedIn?: string[] }[] = [
  { name: 'React & TypeScript', group: 'frontend', usedIn: ['Agency OS', 'Aasan', 'BlushBook', 'DevGuard', 'TenderMero'] },
  { name: 'Three.js & R3F', group: 'frontend', usedIn: ['Aasan'] },
  { name: 'WebGL & GLSL', group: 'frontend', usedIn: ['Ukalo'] },
  { name: 'Konva.js canvas', group: 'frontend', usedIn: ['BlushBook'] },
  { name: 'Zustand', group: 'frontend', usedIn: ['Aasan', 'BlushBook'] },
  { name: 'TanStack Query', group: 'frontend', usedIn: ['Agency OS'] },
  { name: 'Node.js & Express', group: 'backend', usedIn: ['BlushBook', 'Agency OS', 'DevGuard', 'TenderMero'] },
  { name: 'ESLint & AST analysis', group: 'backend', usedIn: ['DevGuard'] },
  { name: 'Zod validation', group: 'backend', usedIn: ['DevGuard'] },
  { name: 'JWT & RBAC', group: 'backend', usedIn: ['PrimeTrade'] },
  { name: 'Postgres full-text search', group: 'data', usedIn: ['TenderMero'] },
  { name: 'Prisma', group: 'data', usedIn: ['Agency OS'] },
  { name: 'Playwright', group: 'testing' },
  { name: 'Axe-core, WCAG 2.1', group: 'testing' },
  { name: '300 DPI PDF pipeline', group: 'shipping', usedIn: ['BlushBook'] },
  { name: 'Gemini API & Octokit', group: 'shipping', usedIn: ['DevGuard'] },
  { name: 'Claude API & Firecrawl', group: 'shipping', usedIn: ['TenderMero'] },
  { name: 'GitHub Actions CI', group: 'shipping' }
];
