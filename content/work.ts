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

// Designed cover thumbnail for projects without local screenshots yet.
const ghShot = (slug: string, label: string): Shot => ({
  src: `/img/work/${slug}.svg`,
  width: 1200,
  height: 675,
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

  {
    id: "mettalix",
    slug: "mettalix",
    name: "mettaliX",
    kind: "Commerce",
    timeline: "Client project",
    teaser: "A metal atelier storefront for furniture, lighting and homeware built to outlast trends.",
    problem:
      "Forged metal pieces deserve better than a generic shop template. The brand needed a store that feels as crafted as the work.",
    built:
      "A Next.js storefront with product management, authentication and an admin side the team can run without a developer.",
    stack: ["Next.js", "TypeScript", "Prisma", "NextAuth", "Tailwind", "Framer Motion"],
    cover: ghShot("mettalix", "Storefront"),
    shots: [ghShot("mettalix", "Storefront")],
    liveUrl: "https://mettalix.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/mettalix",
  },
  {
    id: "obohiti-media",
    slug: "obohiti-media",
    name: "Obohiti Media",
    kind: "Platform",
    timeline: "Personal project",
    teaser: "Ebooks, blogs and videos gathered into one reading platform.",
    problem:
      "Good Bangla content is scattered across platforms. Readers needed one calm place to discover and read.",
    built:
      "A publishing platform with a rich text editor, ebook and blog management, and a reading experience that stays out of the way.",
    stack: ["Next.js", "TypeScript", "Tiptap", "Tailwind", "Radix UI"],
    cover: ghShot("obohiti-media", "Reading platform"),
    shots: [ghShot("obohiti-media", "Reading platform")],
    liveUrl: "https://obohiti-media.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/obohiti-media",
  },
  {
    id: "selite-dashboard",
    slug: "selite-dashboard",
    name: "Selite Dashboard",
    kind: "Dashboard",
    timeline: "Client project",
    teaser: "The admin dashboard behind the Selite Lifestyle ecommerce store.",
    problem:
      "Running a store from scattered spreadsheets slows every decision down.",
    built:
      "A full admin dashboard for products, orders and store operations, with authentication and a typed database layer.",
    stack: ["Next.js", "TypeScript", "Drizzle ORM", "MySQL", "Tailwind"],
    cover: ghShot("selite-dashboard", "Admin dashboard"),
    shots: [ghShot("selite-dashboard", "Admin dashboard")],
    liveUrl: "https://selite-dashboard.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/selite-dashboard",
  },
  {
    id: "wenexus-booking",
    slug: "wenexus-booking",
    name: "WeNexus Booking",
    kind: "Platform",
    timeline: "Engineering project",
    teaser: "Event booking that can never oversell, even under load.",
    problem:
      "When many people book the same event at once, naive systems oversell seats and break trust.",
    built:
      "A NestJS API that processes bookings asynchronously through a Redis queue, guaranteeing no event is ever overbooked, with a React dashboard and tests around the booking logic.",
    stack: ["NestJS", "TypeScript", "PostgreSQL", "TypeORM", "Redis", "BullMQ", "React", "Docker"],
    cover: ghShot("wenexus-booking", "Booking dashboard"),
    shots: [ghShot("wenexus-booking", "Booking dashboard")],
    codeUrl: "https://github.com/Siyammahdi/wenexus-booking",
  },
  {
    id: "chinamati",
    slug: "chinamati",
    name: "Chinamati",
    kind: "Commerce",
    timeline: "Client project",
    teaser: "A gadget shop with smooth browsing and a backend the team controls.",
    problem:
      "A gadget store lives or dies on how fast customers find what they came for.",
    built:
      "A React storefront with category browsing and product pages, backed by Supabase for data and storage.",
    stack: ["React", "TypeScript", "Supabase", "Tailwind", "Swiper"],
    cover: ghShot("chinamati", "Gadget storefront"),
    shots: [ghShot("chinamati", "Gadget storefront")],
    codeUrl: "https://github.com/Siyammahdi/chinamati",
  },
  {
    id: "digiskyp",
    slug: "digiskyp",
    name: "Digiskyp",
    kind: "Agency site",
    timeline: "Client project",
    teaser: "A design agency site that has to look as good as the work it sells.",
    problem:
      "An agency portfolio is judged in seconds. It needed polish without slowing down.",
    built:
      "A fast Next.js marketing site with careful typography, motion and SEO-ready metadata.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Radix UI"],
    cover: ghShot("digiskyp", "Agency homepage"),
    shots: [ghShot("digiskyp", "Agency homepage")],
    codeUrl: "https://github.com/Siyammahdi/digiskyp-portfolio",
  },
  {
    id: "jeysol",
    slug: "jeysol",
    name: "JeySol",
    kind: "Agency site",
    timeline: "Client project",
    teaser: "A software company landing page built to turn visitors into conversations.",
    problem:
      "Software services are hard to explain quickly. The page had to make the offer clear at a glance.",
    built:
      "An animated Next.js landing page presenting services, process and contact paths with a confident, modern feel.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Framer Motion"],
    cover: ghShot("jeysol", "Landing page"),
    shots: [ghShot("jeysol", "Landing page")],
    liveUrl: "https://jeysol.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/jeysol-landing",
  },

  {
    id: "saferoute-ai",
    slug: "saferoute-ai",
    name: "SafeRoute AI",
    kind: "AI product",
    timeline: "Personal project",
    teaser: "Navigation that chooses safer routes, not just faster ones.",
    problem: "Most maps optimize for time and ignore whether a route feels safe at night.",
    built: "I built a Mapbox-based route planner that weighs risk zones and nearby police presence when suggesting a path.",
    stack: ["Next.js", "TypeScript", "Mapbox GL", "Tailwind"],
    cover: ghShot("saferoute-ai", "SafeRoute AI cover"),
    shots: [ghShot("saferoute-ai", "SafeRoute AI cover")],
    liveUrl: "https://saferoute-ai.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/saferoute-ai",
  },
  {
    id: "taskify",
    slug: "taskify",
    name: "Taskify",
    kind: "AI product",
    timeline: "Personal project",
    teaser: "Task management with an AI assistant that helps plan the work.",
    problem: "Task lists grow faster than people can organize them.",
    built: "I built a task manager where AI helps break work down and keep priorities clear, with smooth animated interactions.",
    stack: ["Next.js", "TypeScript", "AI assistance", "Framer Motion", "Tailwind"],
    cover: ghShot("taskify", "Taskify cover"),
    shots: [ghShot("taskify", "Taskify cover")],
    codeUrl: "https://github.com/Siyammahdi/ai-task-management-taskify",
  },
  {
    id: "quick-hire",
    slug: "quick-hire",
    name: "Quick Hire",
    kind: "Platform",
    timeline: "Personal project",
    teaser: "A job portal where posting and applying stay simple for both sides.",
    problem: "Small teams need hiring tools without enterprise complexity.",
    built: "I built job posting, application management and a dashboard to track candidates through the process.",
    stack: ["Next.js", "TypeScript", "Tailwind"],
    cover: ghShot("quick-hire", "Quick Hire cover"),
    shots: [ghShot("quick-hire", "Quick Hire cover")],
    liveUrl: "https://quick-hire.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/quick-hire",
  },
  {
    id: "selite-lifestyle",
    slug: "selite-lifestyle",
    name: "Selite Lifestyle",
    kind: "Commerce",
    timeline: "Client project",
    teaser: "Bags, accessories and baby essentials in one calm storefront.",
    problem: "A lifestyle brand needs a store as considered as its products.",
    built: "I built the storefront customers shop from, paired with the Selite admin dashboard behind it.",
    stack: ["Next.js", "TypeScript", "Tailwind"],
    cover: ghShot("selite-lifestyle", "Selite Lifestyle cover"),
    shots: [ghShot("selite-lifestyle", "Selite Lifestyle cover")],
    liveUrl: "https://selite-lifestyle.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/selite-lifestyle",
  },
  {
    id: "moneyolla",
    slug: "moneyolla",
    name: "Moneyolla",
    kind: "Mobile app",
    timeline: "Personal project",
    teaser: "A local-first money manager for income, expenses, accounts and dues.",
    problem: "Money apps demand accounts and subscriptions before they help.",
    built: "I built an Expo app that works local-first across iOS, Android and web, with optional sync to your own Google Sheet.",
    stack: ["React Native", "Expo", "TypeScript", "Expo Router"],
    cover: ghShot("moneyolla", "Moneyolla cover"),
    shots: [ghShot("moneyolla", "Moneyolla cover")],
    codeUrl: "https://github.com/Siyammahdi/moneyolla",
  },
  {
    id: "goli-tracker",
    slug: "goli-tracker",
    name: "Goli Fund",
    kind: "Platform",
    timeline: "Community project",
    teaser: "A transparent fund tracker for a lane society, with approvals built in.",
    problem: "Community funds run on trust, and paper ledgers erode it.",
    built: "I built a phone-first system where members see the balance, the accountant records entries, and the chairman approves them before they count.",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Tailwind"],
    cover: ghShot("goli-tracker", "Goli Fund cover"),
    shots: [ghShot("goli-tracker", "Goli Fund cover")],
    liveUrl: "https://goli-tracker.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/goli-tracker",
  },
  {
    id: "resort-rumaya",
    slug: "resort-rumaya",
    name: "Resort Rumaya",
    kind: "Hospitality site",
    timeline: "Client project",
    teaser: "A boutique resort site selling the stay before the booking.",
    problem: "Resorts sell feelings first and rooms second.",
    built: "I built an immersive site with rooms, experiences and a reservation path, backed by an Express API.",
    stack: ["React", "TypeScript", "Express", "Motion", "Tailwind"],
    cover: ghShot("resort-rumaya", "Resort Rumaya cover"),
    shots: [ghShot("resort-rumaya", "Resort Rumaya cover")],
    liveUrl: "https://resort-rumaya.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/resort-rumaya",
  },
  {
    id: "flowmind",
    slug: "flowmind",
    name: "Flowmind",
    kind: "AI product",
    timeline: "Engineering project",
    teaser: "Edit a Webflow site by describing the change in plain language.",
    problem: "Small site edits still need a designer, a login and manual clicking.",
    built: "I built an MVP where a prompt drives a Cursor agent through the official Webflow MCP server, streaming a clean activity log while it inspects and updates the site.",
    stack: ["Next.js", "TypeScript", "Cursor Agent SDK", "Webflow MCP", "AI agents"],
    cover: ghShot("flowmind", "Flowmind cover"),
    shots: [ghShot("flowmind", "Flowmind cover")],
    liveUrl: "https://flowmind-xi.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/flowmind",
  },
  {
    id: "interval",
    slug: "interval",
    name: "Interval",
    kind: "Travel platform",
    timeline: "Client project",
    teaser: "A travel platform for discovering trips and planning the journey.",
    problem: "Travel planning scatters across tabs, chats and screenshots.",
    built: "I built a Next.js travel experience that gathers discovery and trip details into one flow.",
    stack: ["Next.js", "TypeScript", "Tailwind"],
    cover: ghShot("interval", "Interval cover"),
    shots: [ghShot("interval", "Interval cover")],
    liveUrl: "https://interval-sub.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/interval-sub",
  },
  {
    id: "wahuu-screen",
    slug: "wahuu-screen",
    name: "Wahuu Screen",
    kind: "Platform",
    timeline: "Personal project",
    teaser: "A job portal, resource hub and personal branding platform in one.",
    problem: "Job seekers juggle portals, resources and profiles across sites.",
    built: "I built a platform combining job discovery, learning resources and a personal brand presence.",
    stack: ["Next.js", "TypeScript", "Framer Motion", "Tailwind"],
    cover: ghShot("wahuu-screen", "Wahuu Screen cover"),
    shots: [ghShot("wahuu-screen", "Wahuu Screen cover")],
    liveUrl: "https://wahuu-screen.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/wahuu-screen",
  },
  {
    id: "fahim-zaman",
    slug: "fahim-zaman",
    name: "Fahim Zaman Portfolio",
    kind: "Portfolio site",
    timeline: "Client project",
    teaser: "A portfolio studio site for a creative professional.",
    problem: "Creative work needs presentation that matches its quality.",
    built: "I built a Next.js portfolio with work presentation and a studio feel.",
    stack: ["Next.js", "TypeScript", "Tailwind"],
    cover: ghShot("fahim-zaman", "Fahim Zaman Portfolio cover"),
    shots: [ghShot("fahim-zaman", "Fahim Zaman Portfolio cover")],
    liveUrl: "https://fahim-zaman.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/fahim-zaman",
  },
  {
    id: "sewing-tech",
    slug: "sewing-tech",
    name: "Sewing Tech",
    kind: "Company site",
    timeline: "Client project",
    teaser: "The company site for the machine rental business behind my ERP.",
    problem: "The ERP runs operations, but customers first meet the company online.",
    built: "I built a Next.js company site with a typed database layer for content and enquiries.",
    stack: ["Next.js", "TypeScript", "Drizzle ORM", "PostgreSQL", "Tailwind"],
    cover: ghShot("sewing-tech", "Sewing Tech cover"),
    shots: [ghShot("sewing-tech", "Sewing Tech cover")],
    liveUrl: "https://sewing-tech.vercel.app",
    codeUrl: "https://github.com/Siyammahdi/sewing-tech",
  },
];
