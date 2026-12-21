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
  availability: "Building at Techwitpro, Dhaka",
  summary:
    "Most of my work starts as a messy business problem. I turn it into software people can actually run their day on.",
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
  { label: "Shipped", value: "25+ projects", detail: "At Techwitpro alone" },
  { label: "Clock", value: "GMT+6", detail: "Dhaka, easy overlap with EU and Gulf" },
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
    line: "The part users judge first. I still sweat the details here.",
    tools: ["React", "Next.js", "TypeScript", "Tailwind", "Webflow"],
  },
  {
    id: "api",
    name: "API",
    line: "Boring in the right places, so the product can be interesting.",
    tools: ["Node.js", "Express", "NestJS", "Python", "Django"],
  },
  {
    id: "data",
    name: "Data",
    line: "Designed for the second year, not just launch day.",
    tools: ["PostgreSQL", "Prisma", "MongoDB", "Supabase", "Redis"],
  },
  {
    id: "auth",
    name: "Auth & money",
    line: "The unglamorous parts that decide whether people trust you.",
    tools: ["JWT", "Resend", "SSLCOMMERZ", "BullMQ"],
  },
  {
    id: "ai",
    name: "AI & automation",
    line: "I use AI every day. I also check its work like a reviewer.",
    tools: ["Cursor", "Claude", "LLM APIs", "n8n", "Zapier"],
  },
  {
    id: "ship",
    name: "Ship",
    line: "Launch is the middle of the job, not the end.",
    tools: ["Docker", "Vercel", "Render", "Linux", "Git"],
  },
];

export const path = [
  {
    id: "techwitpro",
    when: "Now",
    role: "Full-Stack Developer",
    place: "Techwitpro",
    note: "Whatever the project needs: Next.js, Django, Webflow, sometimes all three in one month.",
  },
  {
    id: "uqidev",
    when: "Feb 2024 – Jan 2025",
    role: "Web Developer",
    place: "UQIDEV, Remote",
    note: "Where I learned how production work actually moves: tickets, reviews, deadlines.",
  },
  {
    id: "study",
    when: "Ongoing",
    role: "Diploma in CST",
    place: "Habiganj Polytechnic Institute",
    note: "Studying alongside full-time work.",
  },
] as const;
