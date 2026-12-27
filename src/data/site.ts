export interface NavLink {
  label: string;
  to: string;
}

export interface Job {
  when: string;
  role: string;
  text: string;
}

export interface SkillGroup {
  name: string;
  items: [skill: string, where: string][];
}

export const site = {
  name: 'Suraj Kumar Sah',
  role: 'Full-stack engineer',
  url: 'https://surajkumars.com.np',
  title: 'Suraj Kumar Sah | Full-stack engineer',
  description:
    'Suraj Kumar Sah, a full-stack engineer in Lalitpur, Nepal. 3D seat maps, print pipelines and multi-tenant SaaS, built with React, Node.js, PostgreSQL and Three.js.',
  email: 'suraj27227@gmail.com',
  resume: '/resume/Suraj-Kumar-Sah-Resume.pdf',
  github: 'https://github.com/surajshah20',
  linkedin: 'https://linkedin.com/in/surajshahcs',
  studio: 'https://rashstudio.in'
};

export const navLinks: NavLink[] = [
  { label: 'Work', to: '/#work' },
  { label: 'About', to: '/#about' },
  { label: 'Experience', to: '/#experience' },
  { label: 'Contact', to: '/#contact' }
];

export const jobs: Job[] = [
  {
    when: '2026 to now',
    role: 'Co-founder and developer, RASH Studio',
    text: 'A two-person design and development studio with my brother Sagar Shah. I build what ships, including the WebGL concept sites Ukalo, Jal and Manzil.'
  },
  {
    when: 'Jan 2026 to now',
    role: 'Full-stack software engineer, BlushBook',
    text: 'Built and run a commercial web-to-print SaaS: the Konva.js editor, the 300 DPI PDF pipeline and the API. 55+ printed books delivered.'
  },
  {
    when: '2026',
    role: 'Creator and lead developer, independent products',
    text: 'Aasan, Agency OS, DevGuard AI and TenderMero, each designed, built and deployed end to end.'
  },
  {
    when: '2025 to 2026',
    role: 'Full-stack web and systems developer',
    text: 'ExploreHimalaya, PrimeTrade, Ledger, and the AI-Solutions capstone with 58 documented black-box tests.'
  },
  {
    when: '2023 to 2026',
    role: 'BSc (Hons) Computer Systems Engineering',
    text: 'ISMT College, Lalitpur, affiliated with the University of Sunderland. Results published; certificate pending convocation.'
  }
];

export const skills: SkillGroup[] = [
  {
    name: 'Frontend',
    items: [
      ['React and TypeScript', 'Agency OS and 4 more'],
      ['Three.js and R3F', 'Aasan'],
      ['WebGL and GLSL', 'Ukalo'],
      ['Konva.js canvas', 'BlushBook'],
      ['GSAP animation', 'Basta'],
      ['Zustand', 'Aasan, BlushBook'],
      ['TanStack Query', 'Agency OS']
    ]
  },
  {
    name: 'Backend',
    items: [
      ['Node.js and Express', 'BlushBook and 3 more'],
      ['ESLint and AST analysis', 'DevGuard AI'],
      ['Zod validation', 'DevGuard AI'],
      ['JWT and RBAC', 'PrimeTrade']
    ]
  },
  {
    name: 'Data',
    items: [
      ['Postgres full-text search', 'TenderMero'],
      ['Prisma', 'Agency OS']
    ]
  },
  {
    name: 'AI and shipping',
    items: [
      ['300 DPI PDF pipeline', 'BlushBook'],
      ['Gemini API and Octokit', 'DevGuard AI'],
      ['Claude API and Firecrawl', 'TenderMero'],
      ['GitHub Actions CI', 'DevGuard AI'],
      ['Playwright and axe-core tests', 'Basta']
    ]
  }
];
