import { work, type Shot, type Work } from "./work";

export type ProofMetric = {
  /** Exact target number to animate to (e.g. 3000, 300, 1000, 50). */
  value: number;
  /** Optional prefix such as "BDT " */
  prefix?: string;
  /** Optional suffix such as "+", "K", " weeks" */
  suffix?: string;
  /** Optional secondary range display (overrides animated end label when set, e.g. "40–50") */
  display?: string;
  label: string;
  detail: string;
};

export type PainPoint = {
  title: string;
  body: string;
};

export type RoleFeatureGroup = {
  role: string;
  summary: string;
  features: readonly string[];
  shot: Shot;
};

export type HardDecision = {
  title: string;
  problem: string;
  decision: string;
  result: string;
  /** True when the entry still needs deeper engineering specifics from Siyam */
  todo?: boolean;
};

export type FlowStep = {
  label: string;
  detail: string;
};

export type CaseStudy = {
  work: Work;
  role: string;
  /** Stamp label displayed on hero & result when deployed/live */
  stamp: string;
  /** Optional proof strip (omitted cleanly for smaller projects without verified metrics) */
  proof?: readonly ProofMetric[];
  /** Optional note if extra proof metrics can be supplied later */
  proofTodo?: string;
  /** Three short pain-point cards */
  problems: readonly PainPoint[];
  /** Features grouped by user role, paired with real screenshots */
  roleGroups: readonly RoleFeatureGroup[];
  /** Two to three engineering decisions in Problem -> Decision -> Result format */
  hardParts: readonly HardDecision[];
  /** Optional system flow diagram (omitted cleanly for smaller projects) */
  flow?: readonly FlowStep[];
  /** Result section — real verified facts only */
  resultSummary?: string;
  resultPoints?: readonly string[];
  resultTodo?: string;
};

function getWork(slug: string): Work {
  const item = work.find((w) => w.slug === slug);
  if (!item) {
    throw new Error(`Missing base work entry for slug: ${slug}`);
  }
  return item;
}

const anNahda = getWork("an-nahda-academy");
const rentalErp = getWork("garment-machine-rental-erp");
const nahdaShop = getWork("nahda-shop");
const nestMart = getWork("nest-mart-grocery");

/**
 * Single source of truth for all /works/[slug] Project File case studies.
 * Strictly grounded in facts from content/work.ts.
 * Missing details are explicitly marked with TODO instead of inventing metrics or features.
 */
export const caseStudies: readonly CaseStudy[] = [
  {
    work: anNahda,
    role: "Full-Stack Developer",
    stamp: "Live",
    proof: [
      {
        value: 3000,
        suffix: "+",
        label: "Active students",
        detail: "Using the platform daily",
      },
      {
        value: 300,
        prefix: "BDT ",
        suffix: "K",
        label: "Monthly subscriptions",
        detail: "Processed through SSLCOMMERZ",
      },
      {
        value: 6,
        suffix: " weeks",
        label: "Build time",
        detail: "From planning to live rollout",
      },
    ],
    proofTodo: "TODO: Add a 4th verified metric if available (e.g. failed-payment recovery rate or admin hours saved).",
    problems: [
      {
        title: "Manual enrollment breaks at scale",
        body: "Live classes run on Telegram and Zoom, but signing students up by hand stopped keeping pace once demand grew.",
      },
      {
        title: "Billing needs strict guardrails",
        body: "Handling real subscription money manually risked missed fees, confusion, or charging a student twice.",
      },
      {
        title: "Scattered student records",
        body: "Invoices, late penalties, and follow-up emails took repeated manual work instead of running reliably on their own.",
      },
    ],
    roleGroups: [
      {
        role: "Students",
        summary: "Clear enrollment and dependable subscription payments without oversold seats.",
        features: [
          "Seat-safe enrollment flow",
          "Subscription checkout via SSLCOMMERZ",
          "Automated invoices and email updates",
        ],
        shot: anNahda.cover,
      },
      {
        role: "Super Admin",
        summary: "Central operational control over enrollment, batches, and day-to-day student records.",
        features: [
          "Unified student and enrollment overview",
          "Structured records instead of scattered sheets",
          "Built for steady daily usage",
        ],
        shot: anNahda.shots[0] ?? anNahda.cover,
      },
      {
        role: "Finance & Access",
        summary: "Role-scoped access, payment tracking, and background jobs handling routine billing.",
        features: [
          "Payments view with clear transaction records",
          "Role-based permissions for the academy team",
          "Background jobs for invoices, penalties, and emails",
        ],
        shot: anNahda.shots[1] ?? anNahda.cover,
      },
    ],
    hardParts: [
      {
        title: "Preventing seat overselling",
        problem: "When multiple students try to grab the last open spot at the same time, naive checks let both enroll.",
        decision: "Built enrollment checks designed so seats cannot be oversold under concurrent requests using PostgreSQL and Prisma.",
        result: "Seat counts stay accurate under real enrollment bursts. TODO: add exact locking/transaction note if you want code-level detail.",
        todo: true,
      },
      {
        title: "Stopping duplicate subscription charges",
        problem: "Payment callbacks, slow networks, and retries can easily trigger the same fee more than once when real money is involved.",
        decision: "Designed the SSLCOMMERZ billing path so a student cannot be charged twice for the same cycle, backed by automated tests.",
        result: "Subscription billing runs safely every month without double charges. TODO: add exact idempotency mechanism if you want to publish it.",
        todo: true,
      },
      {
        title: "Moving billing work off the request path",
        problem: "Generating invoices, applying penalties, and sending emails during user requests slows pages down and leaves half-finished work on errors.",
        decision: "Offloaded invoices, penalties, and email delivery to Redis and BullMQ background jobs.",
        result: "Heavy routine work runs reliably in the background instead of blocking students or admins.",
      },
    ],
    flow: [
      { label: "Student enrolls", detail: "Checks open seat" },
      { label: "SSLCOMMERZ", detail: "Single safe charge" },
      { label: "PostgreSQL", detail: "Record saved via Prisma" },
      { label: "BullMQ queue", detail: "Redis-backed jobs" },
      { label: "Invoice & email", detail: "Penalties & notices" },
    ],
    resultSummary: "Now runs daily for 3,000+ students, with around BDT 300K in subscription payments every month.",
    resultPoints: [
      "Enrollment no longer risks overselling seats during busy batches.",
      "Billing guards protect students from duplicate charges.",
      "Invoices, penalties, and emails run automatically in the background.",
    ],
  },

  {
    work: rentalErp,
    role: "Full-Stack Developer",
    stamp: "In Use",
    proof: [
      {
        value: 1000,
        suffix: "+",
        label: "Machines tracked",
        detail: "Across active factory rentals",
      },
      {
        value: 50,
        display: "40–50",
        label: "Garment factories",
        detail: "Managed in one system",
      },
      {
        value: 10,
        suffix: " weeks",
        label: "Build time",
        detail: "End-to-end ERP delivery",
      },
    ],
    proofTodo: "TODO: Add a 4th verified metric if Sewing Tech shares one (e.g. billing turnaround time).",
    problems: [
      {
        title: "Spreadsheets eroded trust",
        body: "Keeping rental fleets in spreadsheets meant nobody on the team fully trusted which machine count was actually current.",
      },
      {
        title: "Hard-to-trace machine movement",
        body: "Machines constantly move in and out of garment factories, making manual tracking slow and prone to missed updates.",
      },
      {
        title: "Unclear factory dues",
        body: "Without one clear statement per factory, matching challans, invoices, and pending payments took extra digging.",
      },
    ],
    roleGroups: [
      {
        role: "Fleet Operations",
        summary: "Full visibility into which rental machines are out, returned, or available.",
        features: [
          "Central machine inventory",
          "Structured in/out movement tracking",
          "History tied to each factory",
        ],
        shot: rentalErp.cover,
      },
      {
        role: "Management",
        summary: "A live operational overview showing fleet activity at a glance.",
        features: [
          "Dashboard summary of recent activity",
          "Single place instead of multiple spreadsheets",
          "Containerized deployment with Docker",
        ],
        shot: rentalErp.shots[0] ?? rentalErp.cover,
      },
      {
        role: "Accounts & Billing",
        summary: "Clear paperwork from delivery challan through final factory statement.",
        features: [
          "Challan generation for dispatches",
          "Invoicing linked to active rentals",
          "Clear payment statements per factory",
        ],
        shot: rentalErp.shots[1] ?? rentalErp.cover,
      },
    ],
    hardParts: [
      {
        title: "Replacing spreadsheet drift with one source of truth",
        problem: "Separate sheets for machines, deliveries, and dues drifted out of sync as machines moved between factories.",
        decision: "Modeled inventory, in/out tracking, challans, and invoices inside one relational PostgreSQL database behind an Express API.",
        result: "Every factory statement pulls directly from the same recorded history. TODO: add exact schema or ledger invariant details if desired.",
        todo: true,
      },
      {
        title: "Keeping statements readable for real rental floors",
        problem: "Factory teams need fast answers on what is currently rented and what is still due without decoding accounting jargon.",
        decision: "Built dedicated per-factory statements paired directly with machine history and challan records.",
        result: "The team can review a factory's full rental and payment timeline in one view. TODO: add billing edge-case example (e.g. partial returns or mid-month swaps).",
        todo: true,
      },
    ],
    flow: [
      { label: "Factory rental", detail: "Assigned machine set" },
      { label: "Challan", detail: "Dispatch logged" },
      { label: "In / Out log", detail: "Active fleet state" },
      { label: "Invoice", detail: "Linked to rental" },
      { label: "Statement", detail: "Clear factory dues" },
    ],
    resultSummary: "1,000+ machines across 40 to 50 factories, with full rental and payment history.",
    resultPoints: [
      "Moved fleet tracking out of disconnected spreadsheets into one reliable ERP.",
      "Challans, invoices, and factory dues connect directly to machine history.",
      "Full rental and payment history stays searchable per factory.",
    ],
  },

  {
    work: nahdaShop,
    role: "Full-Stack Developer",
    stamp: "Live",
    proofTodo: "TODO: Add verified business metrics (orders, load time, or conversion) before enabling the proof strip.",
    problems: [
      {
        title: "Shopping needed to feel effortless",
        body: "The fashion brand needed a clean storefront customers actually enjoy browsing on any screen.",
      },
      {
        title: "Self-sufficient daily operations",
        body: "The team needed an admin panel they could run on their own without calling a developer for routine updates.",
      },
      {
        title: "Disconnected front and back office",
        body: "Orders, products, and revenue needed to sit cleanly behind the same system serving customers.",
      },
    ],
    roleGroups: [
      {
        role: "Customers",
        summary: "Clean fashion storefront focused on browsing products, cart, and checkout.",
        features: [
          "Editorial storefront built with Next.js and Tailwind",
          "Straightforward cart and checkout flow",
          "Dedicated product detail pages",
        ],
        shot: nahdaShop.cover,
      },
      {
        role: "Store Team",
        summary: "Admin dashboard covering orders, products, and revenue in one place.",
        features: [
          "Order tracking and status overview",
          "Product catalog management",
          "Revenue visibility for the team",
        ],
        shot: nahdaShop.shots[0] ?? nahdaShop.cover,
      },
      {
        role: "Merchandising",
        summary: "Focused product pages tailored to showcase fashion items clearly.",
        features: [
          "Clean visual hierarchy for catalog items",
          "Consistent responsive layout",
        ],
        shot: nahdaShop.shots[1] ?? nahdaShop.cover,
      },
    ],
    hardParts: [
      {
        title: "Balancing storefront polish with easy admin control",
        problem: "Many small commerce builds either look nice for shoppers or work well for admins, rarely both.",
        decision: "Built both the customer storefront and the team admin dashboard together in one cohesive Next.js, React, and TypeScript codebase.",
        result: "Shoppers get a calm buying experience while the team manages orders, products, and revenue directly. TODO: add a specific engineering challenge (e.g. backend, payments, or state sync).",
        todo: true,
      },
    ],
    resultTodo: "TODO: Add verified launch outcomes (order count, revenue, or team feedback) when available.",
  },

  {
    work: nestMart,
    role: "Full-Stack Developer",
    stamp: "Live",
    proofTodo: "TODO: Add verified metrics (vendors, products, or orders) before enabling the proof strip.",
    problems: [
      {
        title: "More than a storefront",
        body: "A marketplace with multiple vendors needs operational control behind the scenes, not just good-looking product cards.",
      },
      {
        title: "Fast category browsing",
        body: "Grocery shoppers browse quickly across categories and need a direct path to checkout.",
      },
      {
        title: "Vendor and order clarity",
        body: "The team needed one place to monitor vendors, incoming orders, and sales activity.",
      },
    ],
    roleGroups: [
      {
        role: "Shoppers",
        summary: "Grocery browsing and checkout designed to stay clear across desktop and mobile.",
        features: [
          "Category-first grocery browsing",
          "Direct checkout experience",
          "Responsive desktop and mobile layout",
        ],
        shot: nestMart.cover,
      },
      {
        role: "Admin & Vendors",
        summary: "Control panel backing the storefront with vendor, order, and sales oversight.",
        features: [
          "Sales and admin overview",
          "Vendor management workflow",
          "Order tracking backed by MongoDB and Node.js",
        ],
        shot: nestMart.shots[0] ?? nestMart.cover,
      },
      {
        role: "Mobile Shoppers",
        summary: "Storefront screens adapted cleanly for phone and desktop viewports.",
        features: [
          "Consistent Tailwind layout across breakpoints",
          "Accessible browsing on smaller screens",
        ],
        shot: nestMart.shots[1] ?? nestMart.cover,
      },
    ],
    hardParts: [
      {
        title: "Structuring multi-vendor control behind one storefront",
        problem: "Adding multiple vendors introduces coordination overhead between catalog browsing, order tracking, and sales oversight.",
        decision: "Paired the React storefront with a Node.js and MongoDB backend powering separate admin and vendor management workflows.",
        result: "Storefront browsing and backend operations run in one coordinated marketplace. TODO: add a specific engineering trade-off or database indexing decision.",
        todo: true,
      },
    ],
    resultTodo: "TODO: Add verified usage numbers or post-launch outcomes once available.",
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((item) => item.work.slug === slug);
}

export function getNextCaseStudy(slug: string): CaseStudy {
  const index = caseStudies.findIndex((item) => item.work.slug === slug);
  if (index === -1) return caseStudies[0];
  return caseStudies[(index + 1) % caseStudies.length];
}
