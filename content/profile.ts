/**
 * Everything the card says about Siyam lives here.
 * Copy is grounded in the main portfolio; update links before printing cards.
 */

export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://siyammahdi.vercel.app"
).replace(/\/$/, "");

export const profile = {
  firstName: "Siyam",
  lastName: "Mahdi",
  name: "Siyam Mahdi",
  role: "Full-Stack Engineer",
  company: "Techwitpro",
  title: "Full-Stack Engineer",
  city: "Dhaka",
  country: "Bangladesh",
  coords: "23.81°N 90.41°E",
  timezone: "Asia/Dhaka",
  cardId: "SM/001",
  availability: "Full-Stack Developer at Techwitpro",
  summary:
    "Full-stack developer based in Dhaka, building web products and business systems with Next.js, TypeScript and Node.js.",
} as const;

export const contact = {
  email: "siyammahdi1@gmail.com",
  phone: "+8801635483536",
  phoneDisplay: "+880 1635-483536",
  whatsapp: "https://wa.me/8801635483536?text=Hi%20Siyam%2C%20I%20just%20tapped%20your%20card.",
  github: "https://github.com/Siyammahdi",
  linkedin: "https://www.linkedin.com/in/siyammahdi1",
  resume:
    "https://drive.google.com/file/d/1XqnJyi64MqNjZwXqeiRE96MOZDDKDRM5/view?usp=drive_link",
} as const;

export const facts = [
  { label: "Now", value: "Full-Stack Developer", detail: "Techwitpro, Dhaka" },
  { label: "Experience", value: "2+ years", detail: "Production web development" },
  { label: "Location", value: "Dhaka, Bangladesh", detail: "GMT+6, remote" },
] as const;

export type Layer = {
  id: string;
  name: string;
  line: string;
  tools: readonly string[];
};

/** The stack, ordered the way a request travels through a product. */
export const layers: readonly Layer[] = [
  {
    id: "interface",
    name: "Interface",
    line: "Responsive interfaces with React and Next.js.",
    tools: ["React", "Next.js", "TypeScript", "Tailwind", "Webflow"],
  },
  {
    id: "api",
    name: "API",
    line: "APIs and services in Node.js, Express and NestJS.",
    tools: ["Node.js", "Express", "NestJS", "Python", "Django"],
  },
  {
    id: "data",
    name: "Data",
    line: "PostgreSQL and MongoDB schemas, modeled around real usage.",
    tools: ["PostgreSQL", "Prisma", "MongoDB", "Supabase", "Redis"],
  },
  {
    id: "auth",
    name: "Auth & money",
    line: "Authentication, role-based access and payment integration.",
    tools: ["JWT", "Resend", "SSLCOMMERZ", "BullMQ"],
  },
  {
    id: "ai",
    name: "AI & automation",
    line: "LLM features and workflow automation with n8n and Zapier.",
    tools: ["Cursor", "Claude", "LLM APIs", "n8n", "Zapier"],
  },
  {
    id: "ship",
    name: "Ship",
    line: "Deployment on Vercel, Render and Docker.",
    tools: ["Docker", "Vercel", "Render", "Linux", "Git"],
  },
];

export const path = [
  {
    id: "techwitpro",
    when: "Now",
    role: "Full-Stack Developer",
    place: "Techwitpro",
    note: "Delivered 25+ client and internal projects across Next.js, Django and Webflow.",
  },
  {
    id: "uqidev",
    when: "Feb 2024 – Jan 2025",
    role: "Web Developer",
    place: "UQIDEV, Remote",
    note: "Built frontend interfaces for client projects and landing pages.",
  },
  {
    id: "study",
    when: "Ongoing",
    role: "Diploma in CST",
    place: "Habiganj Polytechnic Institute",
    note: "Computer Science & Technology, expected 2028.",
  },
] as const;
