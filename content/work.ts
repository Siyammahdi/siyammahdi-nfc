export type Shot = {
  src: string;
  width: number;
  height: number;
  label: string;
};

export type Work = {
  id: string;
  name: string;
  kind: string;
  year: string;
  timeline: string;
  client?: string;
  teaser: string;
  problem: string;
  built: string;
  result?: string;
  stack: readonly string[];
  cover: Shot;
  shots: readonly Shot[];
  liveUrl?: string;
  codeUrl?: string;
};

const shot = (src: string, label: string, height = 787): Shot => ({
  src: `/img/work/${src}.webp`,
  width: 1400,
  height,
  label,
});

export const work: readonly Work[] = [
  {
    id: "an-nahda-academy",
    name: "An Nahda Academy",
    kind: "Platform",
    year: "2025",
    timeline: "6 weeks",
    teaser: "Classes run on Telegram and Zoom. Everything else runs here.",
    problem:
      "Enrollment lived in chats, payments in screenshots, student records in someone's head. The academy needed one place for all of it, without pretending to be an LMS.",
    built:
      "Seats that cannot be oversold, billing that cannot charge twice, separate doors for admins, teachers and students, and background jobs quietly handling penalties, invoices and email.",
    result: "Thousands of students enroll and pay through it now. A few lakh taka of subscriptions pass through every month without anyone reconciling by hand.",
    stack: ["Next.js", "TypeScript", "Node.js", "Prisma", "PostgreSQL", "Redis", "BullMQ", "SSLCOMMERZ"],
    cover: shot("academy", "Product overview"),
    shots: [
      shot("academy-2", "Super Admin dashboard", 933),
      shot("academy-3", "Payments, roles and access", 933),
    ],
    liveUrl: "https://annahda-omega.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/academy-management",
  },
  {
    id: "machine-rental-erp",
    name: "Machine Rental ERP",
    kind: "ERP",
    year: "2025",
    timeline: "10 weeks",
    client: "Sewing Tech International",
    teaser: "A thousand machines, dozens of factories, zero spreadsheets.",
    problem:
      "Sewing Tech rents sewing machines to garment factories. Which machine is where, and who owes what, used to live in spreadsheets and memory. Memory loses.",
    built:
      "Every machine tracked through rent, stock and maintenance. Challans, invoices, payments and a statement per factory, generated instead of assembled.",
    result: "The office stopped asking around. The system answers: where it is, when it went, what is due.",
    stack: ["Next.js", "TypeScript", "Express", "PostgreSQL", "Redis", "Docker"],
    cover: shot("rental", "Fleet overview", 788),
    shots: [
      shot("rental-2", "Dashboard and recent activity", 788),
      shot("rental-3", "Machines, challans and statements", 933),
    ],
  },
  {
    id: "nahda-shop",
    name: "Nahda Shop",
    kind: "Commerce",
    year: "2025",
    timeline: "5 weeks",
    teaser: "A shop that looks expensive, and an admin that stays out of the way.",
    problem:
      "The brand wanted a storefront with some taste, and a back office the team could run without calling a developer.",
    built:
      "Editorial product pages, cart and checkout up front. Revenue, orders and catalog behind a login.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind"],
    cover: shot("nahda", "Storefront"),
    shots: [
      shot("nahda-2", "Nahda Admin overview", 788),
      shot("nahda-3", "Product pages"),
    ],
    liveUrl: "https://nahdalife.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/nahda-lifestyle",
  },
  {
    id: "nest-mart",
    name: "Nest Mart",
    kind: "Commerce",
    year: "2024",
    timeline: "4 weeks",
    teaser: "Groceries up front, operations in the back.",
    problem:
      "A grocery marketplace with more vendors than the team could track in a notebook.",
    built:
      "Category browsing and checkout for shoppers. Revenue, orders, products and vendors for the people running it.",
    stack: ["React", "Node.js", "MongoDB", "Tailwind"],
    cover: shot("nest", "Storefront"),
    shots: [
      shot("nest-2", "Admin and sales overview", 788),
      shot("nest-3", "Desktop and mobile storefront", 788),
    ],
    liveUrl: "https://nest-mart-livid.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/nest-mart",
  },
];
