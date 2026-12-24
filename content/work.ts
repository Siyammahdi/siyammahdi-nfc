export type Shot = {
  src: string;
  width: number;
  height: number;
  label: string;
};

export type Work = {
  id: string;
  slug: string;
  featured?: boolean;
  showOnHome?: boolean;
  name: string;
  kind: string;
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
    slug: "an-nahda-academy",
    showOnHome: true,
    featured: true,
    name: "An Nahda Academy",
    kind: "Platform",
    timeline: "6 weeks",
    teaser: "The system behind an academy's enrollment, fees and student records.",
    problem:
      "Classes happen on Telegram and Zoom. But enrollment, fee collection and student records were manual work, and manual work breaks at scale.",
    built:
      "I built enrollment that cannot oversell seats, billing that cannot charge a student twice, and background jobs for invoices, penalties and email. Tested, because money is involved.",
    result: "Now runs daily for 3,000+ students, with around BDT 300K in subscription payments every month.",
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
    slug: "garment-machine-rental-erp",
    showOnHome: true,
    featured: true,
    name: "Machine Rental ERP",
    kind: "ERP",
    timeline: "10 weeks",
    client: "Sewing Tech International",
    teaser: "Every rental machine, every factory, every due payment, in one system.",
    problem:
      "Sewing Tech rents machines to garment factories. Tracking them in spreadsheets meant nobody fully trusted the numbers.",
    built:
      "I built inventory with in/out tracking, challans, invoicing and a clear statement for each factory.",
    result: "1,000+ machines across 40 to 50 factories, with full rental and payment history.",
    stack: ["Next.js", "TypeScript", "Express", "PostgreSQL", "Redis", "Docker"],
    cover: shot("rental", "Fleet overview", 788),
    shots: [
      shot("rental-2", "Dashboard and recent activity", 788),
      shot("rental-3", "Machines, challans and statements", 933),
    ],
  },
  {
    id: "nahda-shop",
    slug: "nahda-shop",
    showOnHome: true,
    name: "Nahda Shop",
    kind: "Commerce",
    timeline: "5 weeks",
    teaser: "A fashion store that is easy to shop, and easy to run.",
    problem:
      "The brand needed a storefront customers enjoy, and a dashboard the team can run alone.",
    built:
      "Storefront, cart and checkout for customers. Orders, products and revenue for the team.",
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
    slug: "nest-mart-grocery",
    showOnHome: true,
    name: "Nest Mart & Grocery",
    kind: "Commerce",
    timeline: "4 weeks",
    teaser: "Grocery shopping for customers, control for the team.",
    problem:
      "A marketplace with many vendors needs more than a pretty storefront. It needs control.",
    built:
      "Category browsing and checkout up front, vendor and order management behind it.",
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
