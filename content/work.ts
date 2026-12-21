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
    teaser: "Enrollment, subscription billing and student management for an online academy.",
    problem:
      "The academy teaches through Telegram and Zoom, but enrollment, payments and student records were managed manually. They needed one system for the business side.",
    built:
      "Built concurrency-safe enrollment, idempotent SSLCOMMERZ billing, role-based access, background jobs and automated email, with unit and end-to-end tests.",
    result: "Serving 3,000+ students, handling approximately BDT 300K in monthly subscription transactions.",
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
    teaser: "Rental management for garment machines across 40 to 50 factories.",
    problem:
      "Sewing Tech International rents garment machines to factories and tracked inventory, challans and payments in spreadsheets.",
    built:
      "Built machine inventory and in/out tracking, challans, invoicing, payment tracking and factory-wise statements.",
    result: "Managing 1,000+ machines with a complete rental and payment history per factory.",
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
    teaser: "Fashion e-commerce storefront with an admin dashboard.",
    problem:
      "The brand needed an online store and a dashboard to manage products, orders and revenue.",
    built:
      "Built the storefront, cart and checkout, plus an admin panel for orders, products and sales.",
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
    teaser: "Grocery marketplace with vendor and order management.",
    problem:
      "The marketplace needed a storefront for customers and tools to manage vendors, products and orders.",
    built:
      "Built category browsing and checkout, with an admin dashboard for revenue, orders, products and vendors.",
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
