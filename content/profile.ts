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
    "Full-stack developer in Dhaka. I build software that holds up after launch, and adapt to any stack the project needs.",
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
    line: "Fast, clear interfaces people do not need training for.",
    tools: ["React", "Next.js", "TypeScript", "Tailwind", "Webflow"],
  },
  {
    id: "api",
    name: "API",
    line: "Simple APIs with clear rules, so the frontend never guesses.",
    tools: ["Node.js", "Express", "NestJS", "Python", "Django"],
  },
  {
    id: "data",
    name: "Data",
    line: "Data modeled around how the business really works.",
    tools: ["PostgreSQL", "Prisma", "MongoDB", "Supabase", "Redis"],
  },
  {
    id: "auth",
    name: "Auth & money",
    line: "Payments and access handled carefully, because mistakes here cost trust.",
    tools: ["JWT", "Resend", "SSLCOMMERZ", "BullMQ"],
  },
  {
    id: "ai",
    name: "AI & automation",
    line: "Automation where it saves real hours, not where it looks fancy.",
    tools: ["Cursor", "Claude", "LLM APIs", "n8n", "Zapier"],
  },
  {
    id: "ship",
    name: "Ship",
    line: "Deployed properly, with a way to fix things fast when needed.",
    tools: ["Docker", "Vercel", "Render", "Linux", "Git"],
  },
];

export const path = [
  {
    id: "techwitpro",
    when: "Now",
    role: "Full-Stack Developer",
    place: "Techwitpro",
    note: "Client and internal products, owned from planning to deployment.",
  },
  {
    id: "uqidev",
    when: "Feb 2024 – Jan 2025",
    role: "Web Developer",
    place: "UQIDEV, Remote",
    note: "Frontend work on client projects, learning production standards.",
  },
  {
    id: "study",
    when: "Ongoing",
    role: "Diploma in CST",
    place: "Habiganj Polytechnic Institute",
    note: "Computer Science & Technology, expected 2028.",
  },
] as const;
