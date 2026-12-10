export const profile = {
  name: "Suraj Kumar Sah",
  role: "Architecting scalable systems. Shipping real products.",
  tagline: "FULL-STACK SOFTWARE ENGINEER",
  location: "Kathmandu, Nepal",
  email: "suraj27227@gmail.com",
  phone: "+977 9806840056",
  github: "https://github.com/surajshah20",
  linkedin: "https://linkedin.com/in/surajshahcs",
  heroCaption:
    "Full-stack engineer building web products and AI tools. Based in Lalitpur, Nepal. Open to work.",
  summary:
    "Creator of BlushBook (live commercial SaaS with 55+ print orders fulfilled), Aasan (3D stadium and cinema ticketing at 60 FPS), Agency OS, DevGuard AI, and TenderMero. Specializing in React, Node.js, PostgreSQL, Three.js, and static analysis.",
};

export type SkillCategory = {
  category: string;
  color: string;
  items: {
    name: string;
    level: number;
    note?: string;
  }[];
};

export const skills: SkillCategory[] = [
  {
    category: "Frontend",
    color: "#5CE7FF",
    items: [
      { name: "React & TypeScript", level: 92, note: "Production" },
      { name: "Three.js / R3F / WebGL", level: 88, note: "60 FPS 3D" },
      { name: "Zustand & TanStack Query", level: 88, note: "State & Cache" },
      { name: "Konva.js (HTML5 Canvas)", level: 86, note: "2D Canvas" },
      { name: "Tailwind CSS & Vite", level: 90, note: "UI & Tooling" },
      { name: "JavaScript (ES6+) / HTML5 / CSS3", level: 92, note: "Core Standard" },
    ],
  },
  {
    category: "Backend & APIs",
    color: "#3B82F6",
    items: [
      { name: "Node.js & Express.js", level: 90, note: "Runtime & API" },
      { name: "RESTful APIs & RBAC", level: 90, note: "Multi-Tenant" },
      { name: "Zod", level: 86, note: "Schema Validation" },
      { name: "ESLint API & AST Analysis", level: 84, note: "Static Analysis" },
      { name: "Octokit & Firecrawl", level: 84, note: "GitHub & Crawl" },
      { name: "JWT / OAuth / Passport.js / bcrypt", level: 88, note: "Auth & Security" },
    ],
  },
  {
    category: "Databases & Cloud",
    color: "#7C5CFF",
    items: [
      { name: "PostgreSQL (tsvector / GIN)", level: 90, note: "Full-Text & ACID" },
      { name: "Prisma ORM & node-pg-migrate", level: 86, note: "Schemas & Migrations" },
      { name: "Neon", level: 86, note: "Serverless Postgres" },
      { name: "MongoDB", level: 75, note: "Document DB" },
      { name: "Cloudinary", level: 85, note: "Media Pipeline" },
    ],
  },
  {
    category: "Testing & QA",
    color: "#FF5E5E",
    items: [
      { name: "Playwright", level: 84, note: "E2E Automation" },
      { name: "Axe-Core (WCAG 2.1)", level: 82, note: "Accessibility" },
      { name: "Chrome DevTools & Three.js Profiling", level: 86, note: "Performance" },
      { name: "Black-box & Regression Testing", level: 90, note: "58+ Capstone Tests" },
      { name: "API Testing & Postman", level: 88, note: "API Workflows" },
    ],
  },
  {
    category: "AI & DevOps",
    color: "#FFC477",
    items: [
      { name: "Google Gemini & Claude API", level: 86, note: "LLM Pipelines" },
      { name: "Google Antigravity", level: 85, note: "AI Engineering" },
      { name: "Git & GitHub Actions (CI)", level: 88, note: "CI/CD Workflows" },
      { name: "Render & Vercel", level: 88, note: "Cloud Hosting" },
      { name: "jsPDF", level: 86, note: "300 DPI Print PDF" },
    ],
  },
];

export type Project = {
  slug: string;
  title: string;
  year: string;
  tagline: string;
  outcome: string;
  description: string;
  status: "Live" | "In Progress" | "Completed";
  tech: string[];
  features: string[];
  links: { demo?: string; github?: string };
  accent: string;
};

export const projects: Project[] = [
  {
    slug: "blushbook",
    title: "BlushBook",
    year: "2026",
    tagline: "Commercial Web-to-Print Photobook SaaS",
    outcome: "55+ physical print orders fulfilled end-to-end across Nepal",
    description:
      "A production web-to-print SaaS enabling customers across Nepal to design, customize, and order physical photobooks, fulfilling 55+ custom print orders end-to-end.",
    status: "Live",
    tech: ["React", "Node.js", "Express", "PostgreSQL", "Konva.js", "Zustand", "Cloudinary", "jsPDF"],
    features: [
      "Architected an interactive HTML5 Konva.js canvas engine with real-time element transformation, photo pan/zoom cropping geometry, and dynamic snap-alignment guides.",
      "Engineered a client-side print pipeline using jsPDF to compile 300 DPI production-ready PDFs with automated bleed margins and dynamic spine-width calculations.",
      "Implemented Zustand state management with multi-step undo/redo history snapshots and automated draft recovery to prevent data loss in long design sessions.",
      "Cut template load time from ~15s to near-instant by resolving PostgreSQL cold starts through in-memory caching and pre-bundled static snapshots.",
      "Built REST APIs with role-based access control (Admin/User), PostgreSQL data management, and Cloudinary image handling; ran functional and regression testing across auth, editor, and order flows.",
    ],
    links: { demo: "https://getblushbook.com" },
    accent: "#5CE7FF",
  },
  {
    slug: "aasan",
    title: "Aasan",
    year: "2026",
    tagline: "Interactive 3D Stadium & Cinema Ticketing Platform",
    outcome: "15,000+ instanced 3D seats at 60 FPS with 80% fewer draw calls",
    description:
      "An interactive 3D venue visualization and seat-reservation platform for Nepal (TU Cricket Ground & QFX Cinemas) featuring true eye-level perspective previews before booking.",
    status: "Live",
    tech: ["React 18", "TypeScript", "Three.js", "React Three Fiber", "Zustand", "Tailwind CSS", "jsPDF"],
    features: [
      "Built interactive 3D digital twins of TU Cricket Ground (15,000+ instanced seats) and cinema auditoriums with smooth lerped camera swoops to exact seat eye-coordinates.",
      "Cut draw calls by 80% (904 to 175) via geometry batching, seat LODs, raycast gating, and an adaptive DPR regulator sustaining 60 FPS on throttled mobile.",
      "Implemented on-demand WebGL rendering and verified zero Three.js memory leaks across 10 consecutive venue switches through complete buffer and texture disposal.",
      "Added localized booking with a 5-minute hold timer, simulated Nepali wallets (eSewa, Khalti, Fonepay, IME Pay), and client-side vector A4 PDF / PNG pass exports with Devanagari typography.",
      "Shipped short URL deep-linking, bilingual i18n (English/Nepali), and an automated 2D SVG accessible fallback for low-end hardware.",
    ],
    links: {
      demo: "https://aasan.vercel.app/",
      github: "https://github.com/surajshah20/aasan",
    },
    accent: "#E63B2E",
  },
  {
    slug: "devguard-ai",
    title: "DevGuard AI",
    year: "2026",
    tagline: "Autonomous Code Review & Security Analysis Agent",
    outcome: "AST + Gemini security review generating git .patch fixes (44 tests)",
    description:
      "Full-stack security review agent combining deterministic AST static analysis with Google Gemini LLMs to detect vulnerabilities, explain root causes, and propose automated fixes.",
    status: "Live",
    tech: ["Node.js", "Express", "React", "Vite", "Google Gemini API", "ESLint", "Zod", "Octokit"],
    features: [
      "Architected a full-stack security review agent combining deterministic AST static analysis with Google Gemini LLMs to detect vulnerabilities, explain root causes, and propose automated fixes.",
      "Designed an in-memory repository inspection engine over the GitHub REST API that bounds file size/counts, redacts credentials (PATs, AWS keys, tokens), and mitigates prompt injection through strict data isolation.",
      "Built a custom vulnerability detector covering OWASP Top 10 and CWEs (command injection, SQLi, eval, path traversal, weak cryptography) alongside an in-memory ESLint engine with zero disk writes.",
      "Implemented unified git diff patch generation (.patch) so proposed fixes can be applied directly with git apply.",
      "Shipped a dark-theme dashboard with severity distribution bars, filtering, and markdown reports, backed by 44 automated tests and a GitHub Actions CI workflow.",
    ],
    links: { demo: "https://devguardai-gqng.onrender.com" },
    accent: "#38BDF8",
  },
  {
    slug: "agency-os",
    title: "Agency OS",
    year: "2026",
    tagline: "Multi-Tenant B2B SaaS Platform for Marketing Agencies",
    outcome: "Multi-tenant workspaces, 7-role RBAC, Kanban & client approval portal",
    description:
      "A full-stack, multi-tenant B2B SaaS platform unifying client CRM, campaign orchestration, content approvals, ad spend analytics, and team operations in a single workspace.",
    status: "Live",
    tech: ["React 18", "TypeScript", "Vite", "Tailwind CSS", "TanStack Query", "Node.js", "Express", "Prisma", "PostgreSQL"],
    features: [
      "Enforced backend tenant isolation (x-agency-id scoping across all Prisma queries) allowing users to switch between isolated agency workspaces without re-authenticating.",
      "Implemented granular policy-based RBAC in Express middleware across 7 personas: Agency Owner, Admin, Campaign Manager, Designer, Content Writer, Marketing Executive, and External Client.",
      "Built multi-platform campaign lifecycles paired with an interactive 5-column Kanban board, detail side panels, and threaded team comments.",
      "Created a Content Studio with immutable creative version history (V1 to V2) and an external client approval portal.",
      "Added subscription tier quotas, multi-currency support (NPR, USD, EUR, GBP, INR), and hybrid JWT + httpOnly cookie authentication.",
    ],
    links: {
      demo: "https://campaign-management-system-silk.vercel.app/",
      github: "https://github.com/surajshah20/campaign-management-system",
    },
    accent: "#0B0B0B",
  },
  {
    slug: "tendermero",
    title: "TenderMero",
    year: "2026",
    tagline: "Centralized Procurement & Tender Intelligence Platform",
    outcome: "AI tender ingestion (Firecrawl + Claude) with PostgreSQL GIN search",
    description:
      "An institutional-grade tender aggregation platform for Nepal, collecting, standardizing, and indexing public procurement notices from PPMO and e-GP portals into a searchable marketplace.",
    status: "Live",
    tech: ["React 18", "Node.js", "Express", "PostgreSQL", "TanStack Query", "Firecrawl", "Claude AI", "Neon", "Vite"],
    features: [
      "Built an asynchronous AI ingestion pipeline using Firecrawl and Claude AI schema extraction to turn heterogeneous public notices into typed JSON records with deadline tracking.",
      "Implemented PostgreSQL full-text search via tsvector and GIN indexing with automated triggers, SHA-256 deduplication, and exponential backoff retries.",
      "Designed relational schemas on Neon with node-pg-migrate migrations and ACID transaction rollbacks for multi-record ingestion.",
      "Built a React 18 dashboard with TanStack Query v5 for background revalidation, instant sector filtering, and personal watchlist tracking.",
      "Secured endpoints with hybrid JWT + rotating httpOnly refresh cookies, rate limiting, and Admin/Bidder RBAC.",
    ],
    links: {
      demo: "https://tender-mero.vercel.app/",
      github: "https://github.com/surajshah20/TenderMero",
    },
    accent: "#5CE7FF",
  },
  {
    slug: "explorehimalaya",
    title: "ExploreHimalaya",
    year: "2026",
    tagline: "Trekking Booking Platform",
    outcome: "Multi-tier itinerary booking, REST API & PostgreSQL workflow",
    description:
      "An end-to-end trekking booking application with destination pages, interactive booking workflows, and payment integration for multi-tier packages.",
    status: "Completed",
    tech: ["React", "Node.js", "Express", "PostgreSQL"],
    features: [
      "Destination exploration and booking workflows for multi-tier trekking packages across the Himalayas.",
      "Robust RESTful API endpoints handling itinerary selection, booking state, and payment transactions.",
      "PostgreSQL relational database modeling routes, client bookings, and guide assignments.",
      "Seamless client-to-server integration with responsive UI and verified deployment workflows.",
    ],
    links: {
      demo: "https://explorehimalaya.vercel.app",
      github: "https://github.com/surajshah20/explorehimalaya",
    },
    accent: "#34D2F2",
  },
  {
    slug: "primetrade",
    title: "PrimeTrade",
    year: "2025",
    tagline: "Trading Platform & Dashboard",
    outcome: "JWT + RBAC protected trading routes backed by PostgreSQL",
    description:
      "A trading platform backend and React dashboard with JWT authentication, role-based access control, and protected PostgreSQL-backed routes.",
    status: "Completed",
    tech: ["React", "Node.js", "Express", "PostgreSQL", "JWT"],
    features: [
      "Role-based access control and JWT authentication securing trader and admin accounts.",
      "React dashboard interface with protected backend routes and transaction logs.",
      "Full CRUD workflows and trade order processing backed by PostgreSQL.",
    ],
    links: {
      github: "https://github.com/surajshah20/primetrade-backend",
    },
    accent: "#FF9E5E",
  },
  {
    slug: "ai-solutions",
    title: "AI-Solutions",
    year: "2026",
    tagline: "AI Startup Platform & CMS (Capstone)",
    outcome: "Custom CMS & AI triage assistant verified by 58 black-box tests",
    description:
      "A full-stack capstone project featuring a custom content management system, bcrypt-secured admin dashboard, and an integrated AI virtual assistant.",
    status: "Completed",
    tech: ["Node.js", "Express", "PostgreSQL", "EJS", "bcrypt"],
    features: [
      "Secure admin CMS with full CRUD capabilities, bcrypt password hashing, and session authentication.",
      "Responsive EJS templates for public company pages, inquiry forms, and event schedules.",
      "Integrated AI virtual assistant providing automated user support and lead triage.",
      "Validated system reliability and edge-case resilience through 58 documented black-box test cases.",
    ],
    links: {
      github: "https://github.com/surajshah20/ai-solutions",
    },
    accent: "#FFC477",
  },
  {
    slug: "ledger",
    title: "Ledger Dashboard",
    year: "2025",
    tagline: "Finance & Expense Analytics Dashboard",
    outcome: "Zero-framework reactive store with Chart.js cash-flow analytics",
    description:
      "A responsive personal finance dashboard featuring real-time balance analytics, transaction CRUD, simulated role-based access, and centralized state management.",
    status: "Completed",
    tech: ["Vanilla JavaScript (ES6+)", "HTML5", "CSS3", "Chart.js"],
    features: [
      "Developed a responsive personal finance dashboard with balance analytics, transaction CRUD, simulated role-based access, and light/dark themes.",
      "Engineered a lightweight reactive state store in vanilla JS with localStorage, keeping UI and data in sync without an external framework.",
      "Integrated Chart.js for visualizing spending dynamics, cash-flow trends, and balance analytics.",
      "Implemented simulated role-based UI toggling (Admin/Viewer) with custom themed components.",
    ],
    links: {
      demo: "https://finance-dashboardui.netlify.app/",
      github: "https://github.com/surajshah20/finance-dashboard",
    },
    accent: "#7C5CFF",
  },
];

export const timeline = [
  {
    date: "Jan 2026 - Present",
    title: "Full-Stack Software Engineer, BlushBook",
    org: "BlushBook (Commercial Web-to-Print SaaS)",
    description:
      "Architected and deployed a commercial web-to-print photobook SaaS fulfilling 55+ physical print orders across Nepal. Developed the HTML5 Konva.js canvas engine, jsPDF 300 DPI client-side print pipeline, and near-instant template loading through PostgreSQL cold-start optimizations.",
  },
  {
    date: "2026",
    title: "Creator & Lead Developer, Aasan, Agency OS, DevGuard AI & TenderMero",
    org: "Independent Production Systems",
    description:
      "Built Aasan (3D WebGL venue ticketing with 15,000+ instanced seats at 60 FPS), Agency OS (multi-tenant B2B SaaS with 7-role RBAC), DevGuard AI (AST + Gemini security reviewer generating git .patch fixes), and TenderMero (AI procurement intelligence with PostgreSQL GIN search).",
  },
  {
    date: "2023 - 2026",
    title: "BSc (Hons) Computer Systems Engineering",
    org: "ISMT College, Kathmandu (Affiliated with the University of Sunderland, UK)",
    description:
      "Final-year results published; official degree certificate pending convocation. Strong foundation in software architecture, static analysis, distributed systems, and REST API design.",
  },
  {
    date: "2025 - 2026",
    title: "Full-Stack Web & Systems Developer",
    org: "Independent & Capstone Engineering",
    description:
      "Delivered production-grade platforms including ExploreHimalaya booking system, PrimeTrade trading dashboard, Ledger vanilla JS finance analytics, and the AI-Solutions capstone verified with 58 documented black-box test cases.",
  },
];
