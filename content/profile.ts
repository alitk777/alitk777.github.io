// Single source of truth for every word on the site. The cinematic page and the print CV both read from here.
// Rule: every claim must come from Alireza's own profile. No invented metrics, clients or numbers.

export type Role = {
  id: string;
  title: string;
  company: string;
  type: string;
  start: string;
  end: string;
  span: string;
  place: string;
  mode: string;
  stack?: string[];
  headline: string;
  points: string[];
};

export type Contact = { label: string; href: string; value: string };

export const profile = {
  name: { first: "Alireza", last: "Tavakoli" },
  monogram: "AT",
  title: "Software Engineer, Software Architect & Full-Stack Developer",
  roles: ["Software Engineer", "Software Architect", "Full-Stack Developer", "AI Engineer"],
  location: "Tehran, Iran",
  tagline: "I design software that is built to evolve.",
  heroLead:
    "Over a decade of turning complex business domains into enterprise systems that stay scalable, maintainable and resilient, from the first discovery workshop to the tenth year in production.",

  summary:
    "Software engineer and architect with more than ten years of designing and delivering enterprise software. Front-end specialist by depth, full-stack by practice: I design application architectures, define technical standards, build backend services, model data and APIs, and put in place the engineering practices that let teams ship sustainably. Currently leading the front-end architecture of a metadata-driven Core Insurance platform at Golrang Industrial Group.",

  signal: {
    kicker: "Who I am",
    headline: "Front-end at heart. Architect by habit.",
    lines: [
      "I'm Alireza Tavakoli. For more than ten years I've designed and delivered enterprise software where quality, performance and business alignment are not optional.",
      "I like the hard problems: domains with too many rules, systems that have to grow without breaking, and teams that need a clear technical direction.",
      "More and more, that work meets AI engineering: bringing intelligent capabilities into products with the same discipline as every other part of the system.",
    ],
    facts: [
      { value: "10+", label: "years in enterprise software" },
      { value: "End-to-end", label: "from discovery to evolution" },
      { value: "B.Sc.", label: "IT Engineering, Tehran Polytechnic" },
    ],
  },

  creed: {
    kicker: "Working principle",
    // His own sentence, kept verbatim.
    line: "Great software is the result of thoughtful architecture, pragmatic engineering decisions, and continuous refinement.",
    follow:
      "Whether I'm designing a new platform or modernizing an existing system, the focus stays the same: technology that is reliable, extensible, and built to evolve.",
  },

  lifecycle: {
    kicker: "The whole lifecycle",
    headline: "Not just the last mile. The whole road.",
    stations: [
      { k: "01", t: "Discover", d: "Find the real problem behind the requirement." },
      { k: "02", t: "Model", d: "Shape the domain language before the code." },
      { k: "03", t: "Architect", d: "Draw boundaries that survive change." },
      { k: "04", t: "Build", d: "Ship typed, tested, readable increments." },
      { k: "05", t: "Deploy", d: "Release with confidence, not ceremony." },
      { k: "06", t: "Evolve", d: "Keep the system young as the business grows." },
    ],
  },

  blueprint: {
    kicker: "How I build",
    headline: "Clean boundaries. The domain at the centre.",
    lead: "Domain-Driven Design and Clean Architecture are how I keep complex products understandable, testable and ready for the next requirement.",
    // inner → outer, the way Clean Architecture draws it
    layers: [
      { t: "Domain", d: "Business rules in the language of the business", c: "core" },
      { t: "Application", d: "Use cases, orchestration, state", c: "svc" },
      { t: "Presentation", d: "Typed, accessible, predictable UI", c: "ui" },
      { t: "Infrastructure", d: "APIs, persistence, distributed services", c: "data" },
    ],
    tags: ["Domain-Driven Design", "Clean Architecture", "Distributed systems", "Metadata-driven platforms"],
  },

  depth: {
    kicker: "Beyond the interface",
    headline: "The UI is where my work starts, not where it ends.",
    lead: "My primary expertise is front-end engineering. My day-to-day goes much deeper.",
    strata: [
      {
        t: "Interface",
        c: "ui",
        items: ["Application architecture", "Design systems", "State & data flow", "Accessibility"],
      },
      {
        t: "Services",
        c: "svc",
        items: ["Backend services", "API design", "Microservices", "Technical standards"],
      },
      {
        t: "Data",
        c: "data",
        items: ["Database modeling", "SQL & NoSQL", "Integration contracts", "Engineering practices"],
      },
    ],
  },

  flagship: {
    kicker: "Now · Golrang Industrial Group",
    headline: "An insurance platform that is configured, not rewritten.",
    lead: "I lead the front-end architecture of a highly customizable Core Insurance platform that parameterizes and orchestrates the insurance business: underwriting logic, pricing models, rules and policy configuration.",
    params: [
      "Coverage structures",
      "Risk rules",
      "Premium calculations",
      "Discount models",
      "Eligibility constraints",
      "Workflow logic",
    ],
    outcome: "New insurance product, live. No core rewrite.",
    notes: [
      "Rule-driven flows that stay fast under heavy configuration.",
      "UI architecture aligned with distributed backend services.",
      "Deep insurance requirements turned into clear, usable screens.",
    ],
  },

  lead: {
    kicker: "Technical leadership",
    headline: "Standards that let a team move fast, safely.",
    commitments: [
      { t: "Architecture standards", d: "Scalable design patterns the whole team can follow." },
      { t: "Technical direction", d: "Decisions tied to the long-term product roadmap." },
      { t: "Performance", d: "Responsive under complex, rule-driven workflows." },
      { t: "Mentoring & reviews", d: "Architecture and code reviews that grow engineers." },
      { t: "Type safety", d: "Predictable state and clean modular boundaries." },
    ],
  },

  experience: [
    {
      id: "golrang",
      title: "Senior Frontend Technical Lead",
      company: "Golrang Industrial Group",
      type: "Full-time",
      start: "Jan 2025",
      end: "Present",
      span: "Ongoing",
      place: "Tehran, Iran",
      mode: "On-site",
      stack: ["React", "TypeScript", "Enterprise architecture", "Core Insurance"],
      headline: "Leading front-end architecture for a configurable Core Insurance platform.",
      points: [
        "Define and drive the front-end architecture strategy for a mission-critical platform: scalability, modularity, performance and long-term maintainability.",
        "Make insurance products configurable without core rewrites: coverage structures, risk rules, premium calculations, discount models, eligibility constraints and workflow logic.",
        "Work with Backend, Product and Design to turn deep insurance requirements into structured, user-centric and fast interfaces aligned with distributed services.",
        "Set architectural standards, steer technical decisions, mentor engineers and run architecture and code reviews.",
      ],
    },
    {
      id: "radviser",
      title: "Senior Frontend Technical Lead",
      company: "Radviser",
      type: "Full-time",
      start: "Feb 2023",
      end: "Jan 2025",
      span: "2 yrs",
      place: "Tehran, Iran · HQ in Canada",
      mode: "On-site",
      stack: ["Next.js", "React", "Redux", "React Query", "TypeScript", "Bootstrap"],
      headline: "Scalable cross-platform web applications on React and Next.js.",
      points: [
        "Architected reusable component systems and state layers for predictable data flow and maintainable structure.",
        "Led the API integration strategy with React Query: caching, error handling and asynchronous orchestration.",
        "Set the front-end bar: strict TypeScript, accessibility, responsive design and scalable UI patterns.",
        "Raised code quality and team output through structured reviews, documentation and knowledge sharing.",
      ],
    },
    {
      id: "alphacloud",
      title: "Senior Frontend Developer",
      company: "Alpha Cloud",
      type: "Full-time",
      start: "Nov 2022",
      end: "Feb 2023",
      span: "4 mos",
      place: "Pardis, Tehran, Iran",
      mode: "Hybrid",
      stack: ["Next.js", "React", "Redux", "React Query", "TypeScript", "Bootstrap"],
      headline: "Cross-platform web applications built for performance and clean architecture.",
      points: [
        "Built and maintained cross-platform web apps with reusable components, tuned state management and solid API integration.",
        "Kept coding, accessibility and responsive-design standards consistent across the product.",
        "Improved development workflow and code quality through code reviews and knowledge sharing.",
      ],
    },
    {
      id: "freelance",
      title: "Software Engineer & Full-Stack Web Developer",
      company: "Freelance",
      type: "Freelance",
      start: "Nov 2021",
      end: "Oct 2022",
      span: "1 yr",
      place: "Remote",
      mode: "Remote",
      stack: ["Software development", "Full-stack development"],
      headline: "Independent software engineering and full-stack web development, delivered remotely.",
      points: [],
    },
    {
      id: "xeba",
      title: "Back End Developer",
      company: "Xeba Technologies",
      type: "Full-time",
      start: "Apr 2020",
      end: "Sep 2021",
      span: "1 yr 6 mos",
      place: "Tehran, Iran · Main branch in the United States",
      mode: "On-site",
      stack: ["Python", "Django", "PostgreSQL", "REST API", "Microservices", "RabbitMQ", "SQLAlchemy"],
      headline: "Scalable backend services and RESTful APIs on Python and Django.",
      points: [
        "Designed, developed and optimized scalable backend services and RESTful APIs with Django and Python.",
        "Implemented microservice-based architectures to improve scalability, maintainability and deployment efficiency.",
        "Integrated RabbitMQ message queues for asynchronous task handling and better performance across distributed systems.",
        "Managed complex database structures and queries in PostgreSQL, keeping performance high and data consistent.",
        "Built authentication and authorization with secure session management and role-based access control.",
        "Worked with the front-end and DevOps teams to deliver efficient, reliable, high-quality software.",
      ],
    },
    {
      id: "hami",
      title: "Software Engineer & Full-Stack Developer",
      company: "Hami Holding",
      type: "Full-time",
      start: "Sep 2018",
      end: "Sep 2019",
      span: "1 yr 1 mo",
      place: "Tehran, Iran",
      mode: "On-site",
      stack: ["React", "Next.js", "Node.js", "Python", "MySQL"],
      headline: "Full-stack software development with React, Next.js, Node.js, Python and MySQL.",
      points: [],
    },
    {
      id: "yara",
      title: "Front End Developer",
      company: "Yara Information Technology",
      type: "Full-time",
      start: "Jun 2016",
      end: "Sep 2018",
      span: "2 yrs 4 mos",
      place: "Tehran, Iran",
      mode: "On-site",
      stack: ["JavaScript", "jQuery", "AngularJS", "MySQL", "Responsive web design"],
      headline: "Responsive web front ends with JavaScript, jQuery and AngularJS.",
      points: [],
    },
    {
      id: "shatel",
      title: "Intern",
      company: "Shatel",
      type: "Internship",
      start: "Jun 2015",
      end: "Oct 2015",
      span: "5 mos",
      place: "Tehran, Iran",
      mode: "On-site",
      stack: ["Python", "Java", "Network design"],
      headline: "Where it started: Python, Java and network design.",
      points: [],
    },
  ] satisfies Role[],

  education: {
    degree: "B.Sc. Information Technology Engineering",
    school: "Amirkabir University of Technology",
    alias: "Tehran Polytechnic",
  },

  // `id` is the module slot on the v2 patch bay (content/v2.ts); the order is the reading order on v1 and in print.
  skills: [
    {
      id: "lang",
      group: "Languages",
      c: "core",
      items: ["TypeScript", "JavaScript (ES6+)", "Python", "Java", "SQL", "HTML5", "CSS", "Sass / SCSS"],
    },
    {
      id: "front",
      group: "Front end",
      c: "ui",
      items: [
        "React.js",
        "Next.js",
        "SSR / SSG / ISR",
        "React Router",
        "Redux",
        "Zustand",
        "React Query",
        "React Hook Form",
        "Zod",
        "TanStack Table",
        "TanStack Virtual",
        "AngularJS",
        "jQuery",
      ],
    },
    {
      id: "ui",
      group: "UI & design systems",
      c: "ui",
      items: [
        "Design systems",
        "Component libraries",
        "Schema-driven UI",
        "Radix UI",
        "shadcn/ui",
        "Tailwind CSS",
        "Bootstrap",
        "Responsive web design",
        "RTL & Persian localisation",
        "Recharts",
        "GSAP / ScrollTrigger",
        "Lenis",
      ],
    },
    {
      id: "arch",
      group: "Architecture",
      c: "core",
      items: [
        "Software architecture",
        "System design",
        "Clean Architecture",
        "SOLID",
        "Design patterns",
        "Microservices",
        "Micro-frontends",
        "Full-stack development",
        "Software development",
        "Algorithms",
      ],
    },
    {
      id: "back",
      group: "Back end & APIs",
      c: "svc",
      items: [
        "Node.js",
        "NestJS",
        "Django",
        "RESTful APIs",
        "OpenAPI / Swagger",
        "Axios",
        "Web services",
        "Web applications",
      ],
    },
    {
      id: "rt",
      group: "Messaging & real-time",
      c: "svc",
      items: ["RabbitMQ", "SignalR", "WebSocket", "Event-driven architecture"],
    },
    { id: "data", group: "Data", c: "data", items: ["PostgreSQL", "MySQL", "MongoDB", "SQLAlchemy", "Databases"] },
    {
      id: "tool",
      group: "Tooling & quality",
      c: "core",
      items: ["Git", "Vite", "Webpack", "ESLint", "Prettier", "Husky", "lint-staged", "Commitlint", "Testing", "Core Web Vitals"],
    },
    {
      id: "ops",
      group: "Delivery & ops",
      c: "svc",
      items: ["CI/CD", "Nginx", "Linux", "Network design"],
    },
    {
      id: "lead",
      group: "Leadership & process",
      c: "core",
      items: ["Technical leadership", "Mentoring", "Code review", "Agile / Scrum", "Jira"],
    },
  ],

  interests: [
    "Software Architecture",
    "Domain-Driven Design",
    "Clean Architecture",
    "Distributed systems",
    "Metadata-driven platforms",
    "Developer tooling",
    "Engineering productivity",
    "AI engineering",
  ],

  finale: {
    kicker: "Next chapter",
    headline: "Let's build something built to evolve.",
    lead: "Open to conversations about architecture, platform engineering, front-end leadership and AI-driven products.",
  },

  // Fill these in to show the contact buttons. Empty values are simply not rendered.
  contact: {
    email: "",
    linkedin: "",
    github: "",
  },
};

export function contacts(): Contact[] {
  const c = profile.contact;
  const out: Contact[] = [];
  if (c.email) out.push({ label: "Email", href: `mailto:${c.email}`, value: c.email });
  if (c.linkedin) out.push({ label: "LinkedIn", href: c.linkedin, value: c.linkedin.replace(/^https?:\/\/(www\.)?/, "") });
  if (c.github) out.push({ label: "GitHub", href: c.github, value: c.github.replace(/^https?:\/\/(www\.)?/, "") });
  return out;
}
