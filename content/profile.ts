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
  timezone: "Asia/Dhaka",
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
  { label: "Currently", value: "Full-Stack Developer", detail: "Techwitpro, Dhaka" },
  { label: "Experience", value: "2+ years", detail: "Production web development" },
  { label: "Location", value: "Dhaka, Bangladesh", detail: "GMT+6, remote" },
] as const;

export type Layer = {
  id: string;
  name: string;
  line: string;
  tools: readonly string[];
};

/** What working with Siyam actually gives a team. */
export const layers: readonly Layer[] = [
  {
    id: "ownership",
    name: "End-to-end ownership",
    line: "I take responsibility for the full product: planning, development, deployment and ongoing fixes. Nothing falls between people.",
    tools: [],
  },
  {
    id: "stacks",
    name: "Comfortable across stacks",
    line: "TypeScript and web are my core, but I adapt quickly to new tools and skills when a project requires it.",
    tools: [],
  },
  {
    id: "reliability",
    name: "Reliability by design",
    line: "I plan for edge cases early, from duplicate payments to race conditions, so the system stays stable under real use.",
    tools: [],
  },
  {
    id: "ai",
    name: "AI-assisted, human-verified",
    line: "AI writes my first drafts. I review, test, and take responsibility for what actually ships before it reaches production.",
    tools: [],
  },
  {
    id: "business",
    name: "Business understanding first",
    line: "I start by understanding how the business operates and where it loses time. The technology decisions come after that.",
    tools: [],
  },
  {
    id: "automation",
    name: "Practical automation",
    line: "Where a repetitive process can be automated safely, I automate it. Where it cannot, I will tell you honestly.",
    tools: [],
  },
];

export const path = [
  {
    id: "techwitpro",
    kind: "Experience",
    stamp: "Active",
    when: "Currently",
    role: "Full-Stack Developer",
    place: "Techwitpro",
    note: "Client and internal products, owned from planning to deployment.",
  },
  {
    id: "uqidev",
    kind: "Experience",
    stamp: "Completed",
    when: "Feb 2024 – Jan 2025",
    role: "Web Developer",
    place: "UQIDEV, Remote",
    note: "Frontend work on client projects, learning production standards.",
  },
  {
    id: "programming-hero",
    kind: "Training",
    stamp: "Completed",
    when: "Coursework",
    role: "Web Development",
    place: "Programming Hero",
    note: "Structured full-stack web development training focused on real builds.",
  },
  {
    id: "study",
    kind: "Education",
    stamp: "In Progress",
    when: "Ongoing",
    role: "Diploma in CST",
    place: "Habiganj Polytechnic Institute",
    note: "Computer Science & Technology, expected 2028.",
  },
] as const;
