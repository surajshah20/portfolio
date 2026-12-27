export interface ProjectImage {
  src: string;
  w: number;
  h: number;
  alt: string;
  focus: string;
}

export interface Project {
  slug: string;
  name: string;
  kind: string;
  proof: string;
  summary?: string;
  intro: string;
  image: ProjectImage;
  live: { label: string; href: string };
  source?: string;
  problem: string;
  stat: { value: string; label: string };
  parts: [title: string, text: string][];
  stack: string;
}

export interface CardOnlyProject {
  slug: string;
  name: string;
  proof: string;
  summary: string;
  image: ProjectImage;
  live: { href: string };
  source?: string;
}

export interface SmallerProject {
  name: string;
  summary: string;
  live?: string;
  source?: string;
}

// This order is used by the project cards and by "Next" on the case studies.
export const projects: Project[] = [
  {
    slug: 'blushbook',
    name: 'BlushBook',
    kind: 'Web-to-print photobook SaaS',
    proof: 'NPR 1,03,188 in sales',
    intro: 'Customers lay out a photobook in the browser and receive it printed. I built all of it alone: editor, print pipeline, API and deployment.',
    image: { src: '/images/blushbook.webp', w: 1374, h: 722, alt: 'BlushBook homepage: a shelf of photobook spines with the Korea book pulled out', focus: '50% 0' },
    live: { label: 'Visit getblushbook.com', href: 'https://getblushbook.com' },
    problem: 'Ordering a printed photobook in Nepal meant sending photos over chat and waiting for a designer. BlushBook turns the customer’s own layout into a file a print shop can use without touching it.',
    stat: { value: 'NPR 1,03,188', label: 'in sales, from 55+ printed books delivered across Nepal' },
    parts: [
      ['A real canvas editor, not a form', 'The editor runs on Konva.js with live transforms, pan and zoom cropping, and snap guides, so people can arrange photos the way they would on paper.'],
      ['Print files made in the browser', 'A client-side jsPDF pipeline outputs 300 DPI PDFs with bleed margins and a spine width calculated for each book, so the print shop gets a file that is ready to go.'],
      ['Long sessions that never lose work', 'A Zustand store keeps multi-step undo and redo, and drafts are recovered automatically if the tab closes halfway through a book.'],
      ['Templates that open instantly', 'Template loads took about 15 seconds when PostgreSQL was waking from a cold start. Caching around that brought them close to instant.']
    ],
    stack: 'React, Node.js, Express, PostgreSQL, Konva.js, Zustand, Cloudinary, jsPDF'
  },
  {
    slug: 'aasan',
    name: 'Aasan',
    kind: '3D stadium and cinema ticketing',
    proof: '15,000+ seats at 60 FPS',
    intro: 'See the real view from your seat before you book it. I built the 3D scenes and the booking flow, and did the performance work.',
    image: { src: '/images/aasan.webp', w: 1600, h: 772, alt: 'Aasan: the view from a pavilion seat at TU International Cricket Ground', focus: '50% 0' },
    live: { label: 'Open the live site', href: 'https://aasan.vercel.app/' },
    source: 'https://github.com/surajshah20/aasan',
    problem: 'When you book a seat at a stadium or cinema, you usually can’t tell what you’ll see from it. Aasan shows the real view from every seat in a 3D model of the venue, and it has to run smoothly on the mid-range phones most people in Nepal use.',
    stat: { value: '15,000+', label: 'instanced seats rendered at 60 FPS' },
    parts: [
      ['Digital twins of real venues', 'TU Cricket Ground and QFX auditoriums are modelled in 3D, and the camera moves to each seat’s eye position so the preview matches the real view.'],
      ['From 904 draw calls to 175', 'Geometry batching, seat level-of-detail, raycast gating and an adaptive pixel-ratio regulator keep 15,000+ instanced seats at 60 FPS.'],
      ['No leaks across venue switches', 'Rendering happens only on demand, and memory stays flat across 10 venue switches in a row.'],
      ['A booking flow built for Nepal', 'Five-minute seat holds, simulated eSewa, Khalti, Fonepay and IME Pay checkout, tickets in Devanagari, an English and Nepali interface, and a 2D fallback for low-end devices.']
    ],
    stack: 'React 18, TypeScript, Three.js, React Three Fiber, Zustand, Tailwind CSS, jsPDF'
  },
  {
    slug: 'ukalo',
    name: 'Ukalo',
    kind: 'Trek booking concept in WebGL',
    proof: 'Real terrain, drawn live in WebGL',
    summary: 'A trek-booking concept that starts with altitude. The contour map is measured elevation, drawn live in WebGL. Design by Sagar Shah.',
    intro: 'A RASH Studio concept that starts with altitude. I built the WebGL map, the itinerary checks and the booking flow. Naming, identity and art direction by Sagar Shah.',
    image: { src: '/images/ukalo.webp', w: 1295, h: 726, alt: 'Ukalo: a height ruler beside a contour map of the Khumbu valley', focus: '0 0' },
    live: { label: 'Open the live site', href: 'https://ukalo-pi.vercel.app/' },
    source: 'https://github.com/surajshah20/ukalo',
    problem: 'Trek sites sell the photograph, but how high you sleep decides how many days you need, which months work and how your body copes. Ukalo makes height the first question: pick an altitude and see which treks reach it.',
    stat: { value: '500 m', label: 'nightly climb limit, enforced by an automatic itinerary check' },
    parts: [
      ['A real map, drawn live', 'The terrain is measured elevation, not a picture. WebGL draws the contours, shading and colour in real time, so the “flood” can stop at any height the ruler points to.'],
      ['Paced by a rule, not a brochure', 'Every itinerary keeps to the usual altitude advice of at most 500 m higher per night above 3,000 m, with rest days. A check fails automatically if an edit breaks that limit.'],
      ['Photos that follow the reader', 'Choosing a trek swaps the opening photograph, and reading down the day-by-day plan swaps it again for that day. Days without a good photo go without one.'],
      ['Rooms that get simpler as you climb', 'Each night is a small floor plan hung at its own height. Choosing Comfort shows private bathrooms only in villages where trekking guides report them.']
    ],
    stack: 'WebGL, GLSL, JavaScript, Mapzen terrain tiles, SRTM / GMTED2010'
  },
  {
    slug: 'basta',
    name: 'Basta',
    kind: 'Interactive school shop concept',
    proof: 'Seven scenes, packed by hand',
    summary: 'A school shop told as one evening. You name the bag, sharpen a pencil, fill the tin and cover the books. A concept, not a real shop.',
    intro: 'An interactive concept: a school shop told as one evening. I built the seven scenes, the order logic, the animation and the tests.',
    image: { src: '/images/basta.jpg', w: 1607, h: 860, alt: 'Basta: a blue canvas school bag hanging beneath the scene bar, with Not yet, School starts tomorrow, and the name and class picker', focus: '50% 0' },
    live: { label: 'Open the live site', href: 'https://basta-pi.vercel.app/' },
    source: 'https://github.com/surajshah20/basta',
    problem: 'Buying school supplies usually means working down a list. Basta turns the order into something you pack yourself the night before school, so every action changes what ends up in the bag. It is a concept, not a real shop, and nothing is charged.',
    stat: { value: '7 scenes', label: 'from an empty bag at 5:30 pm to the school bell at 7 am' },
    parts: [
      ['The basket is the product', 'There is no cart page. Things are dragged or tapped into a pencil tin and the total updates as they land. Class 1, 6 and 10 each get their own shelf, books and prices.'],
      ['3D objects, no 3D engine', 'The objects were modelled and rendered in Blender, then delivered as images. The pencil turns through 24 frames on a canvas, and all the JavaScript comes to 36 KB gzipped.'],
      ['Playable without a mouse', 'The whole evening can be finished with a keyboard, including the drag-and-drop tin and the hold-to-pack button. With reduced motion on, the long animations are skipped.'],
      ['Tested from first scene to last', 'Playwright plays through the shop at four screen sizes, looking for overlaps, cut-off text and small buttons. axe-core checks each scene up to packing for accessibility problems and finds none.']
    ],
    stack: 'JavaScript, GSAP, Canvas, Vite, Blender, Playwright, axe-core'
  },
  {
    slug: 'agency-os',
    name: 'Agency OS',
    kind: 'Multi-tenant SaaS for marketing agencies',
    proof: 'Seven roles, enforced by policy',
    summary: 'One workspace for marketing agencies, with every query scoped to its tenant and seven roles enforced by policy.',
    intro: 'One workspace for clients, campaigns, approvals and ad budgets. I built the data model, the auth and permissions, and the front end.',
    image: { src: '/images/agency-os.webp', w: 1297, h: 493, alt: 'Agency OS task board with campaigns across status columns', focus: '0 0' },
    live: { label: 'Open the live site', href: 'https://campaign-management-system-silk.vercel.app/' },
    source: 'https://github.com/surajshah20/campaign-management-system',
    problem: 'Marketing agencies juggle clients, campaigns, content approvals and ad budgets across chat, spreadsheets and email. Agency OS puts it all in one workspace, and keeps every agency’s data separate from every other agency’s.',
    stat: { value: '7 roles', label: 'from owner to external client, enforced by policy' },
    parts: [
      ['Isolation in every query', 'Every Prisma query is scoped to the current agency, and people who belong to several agencies switch between them without signing in again.'],
      ['Permissions as policies', 'Seven roles, from owner to external client, are enforced by policies instead of checks scattered through the code.'],
      ['Work that moves on a board', 'Campaigns move through a five-column Kanban board with side panels and threaded comments.'],
      ['Approvals with a paper trail', 'The Content Studio keeps version history that can’t be edited, and clients approve content in their own portal.']
    ],
    stack: 'React 18, TypeScript, Vite, TanStack Query, Node.js, Express, Prisma, PostgreSQL'
  },
  {
    slug: 'devguard',
    name: 'DevGuard AI',
    kind: 'Code review and security agent',
    proof: '44 automated tests behind its patches',
    summary: 'Reads a GitHub repository, explains each security issue and writes the fix as a patch.',
    intro: 'Reads a GitHub repository, explains each security issue and writes the fix as a patch. I built the analysis engine, AI layer, dashboard and CI.',
    image: { src: '/images/devguard.webp', w: 1389, h: 600, alt: 'DevGuard AI scan of a repository finishing with no issues found', focus: '0 0' },
    live: { label: 'Open the live site', href: 'https://devguardai-gqng.onrender.com' },
    source: 'https://github.com/surajshah20/devguardai',
    problem: 'Code review catches style issues but often misses security problems, and when a scanner does flag something, someone still has to work out the fix. DevGuard explains each issue and writes the fix as a patch.',
    stat: { value: '44', label: 'automated tests behind every patch it writes' },
    parts: [
      ['Deterministic analysis first, AI second', 'AST analysis and an in-memory ESLint engine find the issues. Google Gemini then explains the root cause, so the AI only explains findings and never decides what counts as one.'],
      ['Safe by default', 'Repositories are read in memory over the GitHub API, with size limits, credential redaction and prompt-injection isolation, and nothing is written to disk.'],
      ['Fixes you can apply', 'Each fix is a unified diff that applies with git apply, backed by 44 automated tests.'],
      ['Reports people read', 'A dashboard shows how severe the issues are, exports markdown reports, and runs in CI on GitHub Actions.']
    ],
    stack: 'Node.js, Express, React, Vite, Gemini API, ESLint, Zod, Octokit'
  },
  {
    slug: 'tendermero',
    name: 'TenderMero',
    kind: 'Procurement and tender search',
    proof: 'Nepal’s public tenders, updated daily',
    summary: 'Collects Nepal’s public tenders every day, structures them and makes them searchable.',
    intro: 'Nepal’s public tenders, collected, structured and searchable in one place. I built the ingestion, data model, search and front end.',
    image: { src: '/images/tendermero.webp', w: 1464, h: 823, alt: 'TenderMero tender search with sector filters', focus: '50% 0' },
    live: { label: 'Open the live site', href: 'https://tender-mero.vercel.app/' },
    source: 'https://github.com/surajshah20/TenderMero',
    problem: 'Public tenders in Nepal are spread across several portals in inconsistent formats, so finding the ones that matter takes hours. TenderMero collects them, structures them, and makes them searchable in one place.',
    stat: { value: 'Daily', label: 'tender updates from public procurement portals' },
    parts: [
      ['Collect, then structure', 'Firecrawl collects notices from the source portals, and Claude turns each one into a clean, consistent record.'],
      ['Search in the database', 'PostgreSQL tsvector columns with GIN indexes give fast full-text search without running a separate search service.'],
      ['Filters that match how buyers think', 'Notices can be filtered by sector and status in a React 18 front end on a Node.js and Express API.']
    ],
    stack: 'React 18, Node.js, Express, PostgreSQL, Firecrawl, Claude API'
  }
];

// Shown as a picture card, but without a case study page yet.
export const cardOnly: CardOnlyProject[] = [
  {
    slug: 'manzil',
    name: 'Manzil',
    proof: 'Stack, reorder and paint your own',
    summary: 'A product site for a lunch carrier that comes apart as you scroll. A concept, not for sale. Design by Sagar Shah.',
    image: { src: '/images/manzil.webp', w: 1360, h: 765, alt: 'Manzil: a four-storey enamelled lunch carrier in window light', focus: '50% 50%' },
    live: { href: 'https://manzil-beryl.vercel.app/' },
    source: 'https://github.com/surajshah20/manzil'
  }
];

export const smallerProjects: SmallerProject[] = [
  { name: 'ExploreHimalaya', summary: 'Trekking booking platform in React, Node.js and Express.', live: 'https://explorehimalaya.vercel.app', source: 'https://github.com/surajshah20/explorehimalaya' },
  { name: 'AI-Solutions', summary: 'Startup platform and CMS, my degree capstone. Verified by 58 black-box tests.', source: 'https://github.com/surajshah20/ai-solutions' },
  { name: 'PrimeTrade', summary: 'Trading dashboard with JWT and role-based access.', source: 'https://github.com/surajshah20/primetrade-backend' },
  { name: 'Ledger', summary: 'Finance analytics dashboard in vanilla JS with no framework.', live: 'https://finance-dashboardui.netlify.app/', source: 'https://github.com/surajshah20/finance-dashboard' },
  { name: 'Jal', summary: 'Paper mill concept site in hand-written WebGL. Design by Sagar Shah.', live: 'https://rashstudio.in/concepts/jal/' }
];

export const findProject = (slug?: string): Project | undefined => projects.find(p => p.slug === slug);
export const nextProject = (slug?: string): Project => projects[(projects.findIndex(p => p.slug === slug) + 1) % projects.length];
