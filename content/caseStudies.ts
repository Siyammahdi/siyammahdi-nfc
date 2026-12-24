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

type ExtraConfig = {
  slug: string;
  stamp: string;
  problems: readonly PainPoint[];
  roles: readonly { role: string; summary: string; features: readonly string[] }[];
  hard: readonly HardDecision[];
  flow: readonly FlowStep[];
  result: string;
};

const extraConfigs: readonly ExtraConfig[] = [
{ slug: "mettalix", stamp: "Live", problems: [{"title": "Craft deserves better than a template", "body": "Forged furniture and lighting lose their story in a generic shop."}, {"title": "Admin work piles up", "body": "Products and orders need daily management without a developer."}, {"title": "Trust at premium prices", "body": "Buyers need confidence before paying for crafted pieces."}], roles: [{"role": "Customers", "summary": "Browse forged pieces with the brand story intact.", "features": ["Product catalogue", "Craft-focused presentation", "Smooth checkout path"]}, {"role": "Team", "summary": "Run products and orders from an admin side.", "features": ["Product management", "Authentication", "Order handling"]}], hard: [{"title": "Brand and system together", "problem": "Beautiful storefronts often hide messy operations.", "decision": "Built storefront and admin on one Next.js and Prisma foundation.", "result": "The shop looks crafted and runs cleanly."}, {"title": "Auth without friction", "problem": "Accounts add trust but also drop-off.", "decision": "Used NextAuth for dependable sign-in.", "result": "Customers and team get secure access."}], flow: [{"label": "Discover", "detail": "Pieces and story"}, {"label": "Product", "detail": "Details and craft"}, {"label": "Order", "detail": "Checkout"}, {"label": "Admin", "detail": "Team fulfils"}], result: "A premium storefront with real operations behind it." },
{ slug: "obohiti-media", stamp: "Live", problems: [{"title": "Content is scattered", "body": "Ebooks, blogs and videos live on separate platforms."}, {"title": "Publishing is painful", "body": "Writers need an editor that does not fight them."}, {"title": "Reading needs calm", "body": "Cluttered pages push readers away."}], roles: [{"role": "Readers", "summary": "Discover and read in one calm place.", "features": ["Ebooks and blogs", "Video content", "Clean reading pages"]}, {"role": "Publishers", "summary": "Write and manage content easily.", "features": ["Rich text editor", "Content management", "Structured publishing"]}], hard: [{"title": "Editor quality decides adoption", "problem": "A weak editor kills a publishing platform.", "decision": "Built on Tiptap for a proper writing experience.", "result": "Publishing feels like writing, not form-filling."}, {"title": "One platform, many formats", "problem": "Ebooks, blogs and video need shared structure.", "decision": "Modelled content types on one Next.js foundation.", "result": "Everything is discoverable in one place."}], flow: [{"label": "Discover", "detail": "Ebooks and blogs"}, {"label": "Read", "detail": "Calm pages"}, {"label": "Publish", "detail": "Editor workflow"}, {"label": "Grow", "detail": "Library expands"}], result: "A knowledge platform bringing ebooks, blogs and videos together." },
{ slug: "selite-dashboard", stamp: "Live", problems: [{"title": "Spreadsheets slow decisions", "body": "Store data scattered across sheets hides the truth."}, {"title": "Daily ops need speed", "body": "Products and orders change every day."}, {"title": "Access must be controlled", "body": "Not everyone should touch everything."}], roles: [{"role": "Store team", "summary": "Manage products, orders and operations daily.", "features": ["Product management", "Order handling", "Store overview"]}, {"role": "System", "summary": "Typed data layer keeps records clean.", "features": ["Drizzle ORM", "MySQL storage", "Authentication"]}], hard: [{"title": "Typed database layer", "problem": "Loose queries rot as dashboards grow.", "decision": "Used Drizzle ORM for type-safe data access.", "result": "Changes stay safe and predictable."}, {"title": "Built for daily use", "problem": "Dashboards fail when they are slow or confusing.", "decision": "Kept workflows short and focused.", "result": "The team runs the store without friction."}], flow: [{"label": "Sign in", "detail": "Secure access"}, {"label": "Manage", "detail": "Products and orders"}, {"label": "Track", "detail": "Store overview"}, {"label": "Decide", "detail": "Data guides"}], result: "The operational dashboard behind the Selite store." },
{ slug: "wenexus-booking", stamp: "Built", problems: [{"title": "Overselling breaks trust", "body": "Concurrent bookings can exceed capacity."}, {"title": "Requests spike", "body": "Event launches create sudden load."}, {"title": "Proof matters", "body": "Booking logic needs tests, not hope."}], roles: [{"role": "Attendees", "summary": "Book seats with a clear dashboard.", "features": ["Event browsing", "Booking requests", "Status visibility"]}, {"role": "System", "summary": "Processes bookings safely in the background.", "features": ["Redis queue", "BullMQ worker", "PostgreSQL records"]}], hard: [{"title": "Queue the rush", "problem": "Handling bookings inline invites race conditions.", "decision": "Processed requests asynchronously through BullMQ.", "result": "Capacity checks stay serialized and safe."}, {"title": "Tests around the hard part", "problem": "Overselling logic is exactly where bugs hide.", "decision": "Wrote Jest tests for booking service and processor.", "result": "The guarantee is verified, not assumed."}], flow: [{"label": "Request", "detail": "Booking submitted"}, {"label": "Queue", "detail": "Redis holds the rush"}, {"label": "Process", "detail": "Capacity checked"}, {"label": "Confirmed", "detail": "Seat secured"}], result: "An event booking system that guarantees no overselling." },
{ slug: "chinamati", stamp: "Live", problems: [{"title": "Gadget shoppers compare fast", "body": "Slow browsing loses sales."}, {"title": "Catalogue changes often", "body": "Prices and stock need easy updates."}, {"title": "Mobile first", "body": "Most shoppers arrive by phone."}], roles: [{"role": "Customers", "summary": "Find gadgets quickly and buy with confidence.", "features": ["Category browsing", "Product pages", "Smooth sliders and motion"]}, {"role": "Team", "summary": "Manage catalogue through Supabase.", "features": ["Supabase data", "Easy updates", "Structured products"]}], hard: [{"title": "Speed as a feature", "problem": "Heavy storefronts lose impatient shoppers.", "decision": "Built a lean React and Vite storefront.", "result": "Pages feel instant."}, {"title": "Backend without the burden", "problem": "Small teams cannot maintain custom servers.", "decision": "Used Supabase for data and storage.", "result": "Operations stay simple."}], flow: [{"label": "Browse", "detail": "Categories"}, {"label": "Compare", "detail": "Product details"}, {"label": "Buy", "detail": "Checkout path"}, {"label": "Manage", "detail": "Supabase backend"}], result: "A fast gadget storefront with a manageable backend." },
{ slug: "digiskyp", stamp: "Live", problems: [{"title": "Agencies are judged in seconds", "body": "The site itself is the portfolio piece."}, {"title": "Polish versus speed", "body": "Rich design often means slow pages."}, {"title": "Enquiries must flow", "body": "Admiration should become contact."}], roles: [{"role": "Visitors", "summary": "See the agency quality immediately.", "features": ["Design-led presentation", "Clear services", "Contact path"]}, {"role": "Team", "summary": "Update content on a typed foundation.", "features": ["Next.js structure", "Reusable sections", "SEO metadata"]}], hard: [{"title": "Design with discipline", "problem": "Agency sites easily become effect showcases.", "decision": "Let typography and spacing carry the design.", "result": "The work stays centre stage."}, {"title": "Fast by default", "problem": "Slow agency sites undermine their pitch.", "decision": "Built lean with Next.js.", "result": "First impressions load instantly."}], flow: [{"label": "Arrive", "detail": "Quality signal"}, {"label": "Explore", "detail": "Services and work"}, {"label": "Trust", "detail": "Design proof"}, {"label": "Contact", "detail": "Enquiry sent"}], result: "A design agency site that practices what it sells." },
{ slug: "jeysol", stamp: "Live", problems: [{"title": "Software services are abstract", "body": "Visitors need the offer in plain terms."}, {"title": "Trust needs proof", "body": "Claims without structure sound empty."}, {"title": "Contact friction", "body": "Long forms kill enquiries."}], roles: [{"role": "Visitors", "summary": "Understand services and start a conversation.", "features": ["Service presentation", "Animated sections", "Clear contact paths"]}, {"role": "Team", "summary": "A landing page that supports sales.", "features": ["Reusable sections", "Fast loads", "Typed content"]}], hard: [{"title": "Motion that explains", "problem": "Animation should guide, not distract.", "decision": "Used Framer Motion to pace the story.", "result": "Visitors follow the offer naturally."}, {"title": "Clarity over cleverness", "problem": "Jargon loses non-technical buyers.", "decision": "Wrote the page around outcomes.", "result": "The value is obvious quickly."}], flow: [{"label": "Land", "detail": "Offer clear"}, {"label": "Services", "detail": "What they build"}, {"label": "Proof", "detail": "Why trust them"}, {"label": "Contact", "detail": "Conversation starts"}], result: "A software company landing page built to convert." },
{ slug: "saferoute-ai", stamp: "Live", problems: [{"title": "Fastest is not safest", "body": "A short route through a risky area is a bad recommendation after dark."}, {"title": "Safety data is messy", "body": "Risk zones and police locations need to become one clear signal."}, {"title": "Trust needs explanation", "body": "People follow a route when they understand why it was chosen."}], roles: [{"role": "Travellers", "summary": "See safer route options on a live map.", "features": ["Risk-aware route suggestions", "Map-first interface", "Clear route comparison"]}, {"role": "System", "summary": "Turns safety signals into routing decisions.", "features": ["Risk zone scoring", "Police presence weighting", "Mapbox rendering"]}], hard: [{"title": "Scoring safety, not just distance", "problem": "Shortest-path logic ignores how a route feels.", "decision": "Combined distance with risk-zone and police-presence signals in the route score.", "result": "Suggestions balance speed with safety instead of chasing minutes."}, {"title": "Keeping the map readable", "problem": "Too many overlays bury the decision.", "decision": "Kept the interface map-first with the recommendation front and centre.", "result": "The safer choice is obvious at a glance."}], flow: [{"label": "Pick a route", "detail": "Start and destination"}, {"label": "Safety scoring", "detail": "Risk zones weighed"}, {"label": "Police presence", "detail": "Nearby stations counted"}, {"label": "Safer path", "detail": "Recommendation shown"}], result: "A working AI-assisted navigation concept that treats safety as a first-class routing signal." },
{ slug: "taskify", stamp: "Live", problems: [{"title": "Lists become noise", "body": "Unsorted tasks hide what actually matters today."}, {"title": "Planning takes effort", "body": "Breaking big work into steps is where people stall."}, {"title": "Tools feel heavy", "body": "Slow, cluttered interfaces get abandoned."}], roles: [{"role": "Users", "summary": "Capture tasks and let AI help organize them.", "features": ["AI-assisted planning", "Priority views", "Animated task flows"]}, {"role": "System", "summary": "Keeps task state fast and predictable.", "features": ["Typed task model", "Responsive updates", "Clean component structure"]}], hard: [{"title": "AI that helps, not distracts", "problem": "AI features often add noise instead of clarity.", "decision": "Scoped the assistant to planning and prioritization, where it earns its place.", "result": "The product stays a task manager first, smarter second."}, {"title": "Motion with purpose", "problem": "Animation can make productivity tools feel slow.", "decision": "Used Framer Motion for feedback, not decoration.", "result": "Interactions feel alive without getting in the way."}], flow: [{"label": "Add a task", "detail": "Capture in seconds"}, {"label": "AI planning", "detail": "Breaks work down"}, {"label": "Priorities", "detail": "What matters first"}, {"label": "Done", "detail": "Progress stays visible"}], result: "A live AI task manager that keeps planning light and priorities clear." },
{ slug: "quick-hire", stamp: "Live", problems: [{"title": "Hiring tools are bloated", "body": "Small teams drown in features they never use."}, {"title": "Applications get lost", "body": "Email inboxes are not a hiring pipeline."}, {"title": "Posting takes too long", "body": "Every extra field costs applicants."}], roles: [{"role": "Employers", "summary": "Post jobs and manage applications in one dashboard.", "features": ["Job posting flow", "Application tracking", "Candidate overview"]}, {"role": "Candidates", "summary": "Find roles and apply without friction.", "features": ["Job browsing", "Simple application flow", "Clear job details"]}], hard: [{"title": "Two audiences, one product", "problem": "Employers and candidates need opposite things.", "decision": "Separated employer dashboard flows from the candidate experience.", "result": "Each side gets a focused interface."}, {"title": "Keeping the pipeline visible", "problem": "Applications disappear without status.", "decision": "Made application state explicit in the dashboard.", "result": "Nothing falls through the cracks."}], flow: [{"label": "Post a job", "detail": "Employer publishes"}, {"label": "Candidates apply", "detail": "Simple form"}, {"label": "Dashboard", "detail": "Applications tracked"}, {"label": "Hire", "detail": "Decision made"}], result: "A complete job portal with posting, applications and pipeline tracking." },
{ slug: "techwitpro", stamp: "Live", problems: [{"title": "Agencies are judged fast", "body": "Visitors decide credibility in seconds."}, {"title": "Services blur together", "body": "Generic claims sound like every other agency."}, {"title": "Motion can hurt", "body": "Heavy animation kills performance and patience."}], roles: [{"role": "Visitors", "summary": "Understand the offer and see proof quickly.", "features": ["Clear service story", "Animated sections", "Fast page loads"]}, {"role": "Team", "summary": "A site that matches the quality they sell.", "features": ["Reusable sections", "Typed content", "Easy updates"]}], hard: [{"title": "Animation with restraint", "problem": "GSAP makes it easy to overdo motion.", "decision": "Used animation to guide attention through the story.", "result": "The site feels premium without feeling slow."}, {"title": "Performance on a marketing page", "problem": "Rich visuals often mean heavy pages.", "decision": "Kept the build lean with Next.js optimization.", "result": "Fast loads protect the first impression."}], flow: [{"label": "Land", "detail": "Hero makes the offer clear"}, {"label": "Explore", "detail": "Services and proof"}, {"label": "Trust", "detail": "Work speaks"}, {"label": "Contact", "detail": "Conversation starts"}], result: "The live marketing site for Techwitpro, built to the standard the agency sells." },
{ slug: "selite-lifestyle", stamp: "Live", problems: [{"title": "Brand feel matters", "body": "A generic template cheapens a lifestyle brand."}, {"title": "Categories span audiences", "body": "Bags and baby essentials need clear paths."}, {"title": "Operations need control", "body": "The team needs its own dashboard to run the store."}], roles: [{"role": "Customers", "summary": "Browse and buy with a calm, clear storefront.", "features": ["Category browsing", "Product pages", "Mobile-first shopping"]}, {"role": "Team", "summary": "Run the store from the Selite dashboard.", "features": ["Product management", "Order handling", "Store operations"]}], hard: [{"title": "Storefront and dashboard as one system", "problem": "Separate builds drift apart.", "decision": "Built both sides on the same Next.js foundation.", "result": "Changes stay consistent across shop and admin."}, {"title": "Calm commerce", "problem": "Loud design fights lifestyle products.", "decision": "Let typography and spacing carry the brand.", "result": "Products stay the focus."}], flow: [{"label": "Browse", "detail": "Categories guide"}, {"label": "Product", "detail": "Details decide"}, {"label": "Checkout", "detail": "Simple purchase"}, {"label": "Dashboard", "detail": "Team fulfils"}], result: "A live lifestyle store with its own admin dashboard behind it." },
{ slug: "moneyolla", stamp: "Built", problems: [{"title": "Finance data is private", "body": "People hesitate to hand money data to another cloud."}, {"title": "Accounts are scattered", "body": "Cash, bank, wallet and dues live in different places."}, {"title": "Currencies mix", "body": "BDT and USD spending needs one honest total."}], roles: [{"role": "Users", "summary": "Track every account and due in one place.", "features": ["Income and expense entries", "Multi-currency accounts", "Budgets and reports"]}, {"role": "System", "summary": "Local-first storage with optional personal sync.", "features": ["Offline-first data", "Google Sheet sync", "Cross-platform Expo build"]}], hard: [{"title": "Local-first by design", "problem": "Cloud-first finance apps create trust and cost problems.", "decision": "Stored data on device first, syncing only to the user's own sheet.", "result": "Privacy and ownership stay with the user."}, {"title": "Transfers across currencies", "problem": "Moving money between accounts breaks naive balances.", "decision": "Modelled transfers with arrived amount and fees included.", "result": "Balances stay truthful."}], flow: [{"label": "Add entry", "detail": "Income, expense, transfer"}, {"label": "Accounts update", "detail": "Balances stay true"}, {"label": "Reports", "detail": "Charts and breakdowns"}, {"label": "Sync", "detail": "Your own Google Sheet"}], result: "A cross-platform money manager that respects ownership of financial data." },
{ slug: "goli-tracker", stamp: "Live", problems: [{"title": "Trust needs visibility", "body": "Members cannot see where fund money goes."}, {"title": "One person, no checks", "body": "A single ledger keeper invites mistakes and suspicion."}, {"title": "Phone-first reality", "body": "Members will only use what works on their phones."}], roles: [{"role": "Members", "summary": "See balance, spending and who has not paid.", "features": ["Mobile number and PIN sign-in", "Approved ledger only", "English and Bangla"]}, {"role": "Accountant and Chairman", "summary": "Record and approve with clear separation.", "features": ["Entry recording", "Approval workflow", "Backups and settings"]}], hard: [{"title": "Rules enforced by the database", "problem": "UI-only permissions can be bypassed.", "decision": "Enforced roles with Supabase row-level security and database functions.", "result": "The rules hold even outside the screens."}, {"title": "Approval before counting", "problem": "Unreviewed entries pollute the balance.", "decision": "Only chairman-approved entries affect the fund.", "result": "The balance is always trustworthy."}], flow: [{"label": "Member pays", "detail": "Accountant records"}, {"label": "Chairman approves", "detail": "Entry reviewed"}, {"label": "Ledger updates", "detail": "Balance counts it"}, {"label": "Members see", "detail": "Full transparency"}], result: "A live community fund system where transparency is enforced by design." },
{ slug: "maxxing-clinic", stamp: "Live", problems: [{"title": "Trust comes first", "body": "Healthcare choices start with credibility."}, {"title": "Services need clarity", "body": "Patients must find their treatment fast."}, {"title": "Booking friction loses people", "body": "Every extra step costs appointments."}], roles: [{"role": "Patients", "summary": "Understand services and book with confidence.", "features": ["Service presentation", "Clear booking path", "Mobile-friendly pages"]}, {"role": "Clinic", "summary": "A site that supports growth.", "features": ["Reusable sections", "Fast loads", "Easy content updates"]}], hard: [{"title": "Calm, confident motion", "problem": "Healthcare design should reassure, not shout.", "decision": "Used GSAP for gentle, guiding animation.", "result": "The site feels modern and trustworthy."}, {"title": "Speed on mobile", "problem": "Most patients arrive by phone.", "decision": "Kept the Vite build light and responsive.", "result": "Pages load before patience runs out."}], flow: [{"label": "Discover", "detail": "Services explained"}, {"label": "Trust", "detail": "Clinic story"}, {"label": "Book", "detail": "Appointment path"}, {"label": "Visit", "detail": "Patient arrives"}], result: "A live clinic website built around trust and booking clarity." },
{ slug: "resort-rumaya", stamp: "Live", problems: [{"title": "Feelings sell stays", "body": "Plain room lists do not create desire."}, {"title": "Booking must be easy", "body": "Interest dies in complicated forms."}, {"title": "Mobile guests", "body": "Most browsing happens on phones."}], roles: [{"role": "Guests", "summary": "Explore the resort and reserve a stay.", "features": ["Immersive presentation", "Room and experience pages", "Reservation flow"]}, {"role": "Resort team", "summary": "Manage enquiries behind the scenes.", "features": ["Express API backend", "Structured requests", "Content sections"]}], hard: [{"title": "Immersive but fast", "problem": "Rich visuals can sink performance.", "decision": "Balanced motion and imagery with a lean React build.", "result": "The site feels luxurious and loads quickly."}, {"title": "From browsing to booking", "problem": "Beautiful sites often forget the conversion.", "decision": "Kept the reservation path visible throughout.", "result": "Interest turns into enquiries."}], flow: [{"label": "Arrive", "detail": "First impression"}, {"label": "Explore", "detail": "Rooms and experiences"}, {"label": "Reserve", "detail": "Booking request"}, {"label": "Stay", "detail": "Guest welcomed"}], result: "A live boutique resort site that sells the experience and captures bookings." },
{ slug: "flowmind", stamp: "Live", problems: [{"title": "Tiny edits, big friction", "body": "Moving a hero section should not need a full design session."}, {"title": "Agents need guardrails", "body": "An unrestricted agent can change anything on a live site."}, {"title": "Black boxes scare users", "body": "People will not let AI edit their site unseen."}], roles: [{"role": "Site owners", "summary": "Describe the change and watch it happen.", "features": ["Natural-language instructions", "Live activity log", "Real Webflow updates"]}, {"role": "System", "summary": "Runs the agent safely on the server.", "features": ["Cursor Agent SDK", "Webflow MCP tools only", "Server-side API keys"]}], hard: [{"title": "Restricting the agent to MCP tools", "problem": "A general agent is unpredictable on a live site.", "decision": "Limited the agent to official Webflow MCP operations.", "result": "Changes stay scoped and auditable."}, {"title": "Streaming trust", "problem": "Silent automation feels risky.", "decision": "Streamed a clean activity log during execution.", "result": "Users see exactly what the agent does."}], flow: [{"label": "Prompt", "detail": "Describe the change"}, {"label": "Agent plans", "detail": "Cursor SDK runs"}, {"label": "Webflow MCP", "detail": "Real site operations"}, {"label": "Log", "detail": "Every step visible"}], result: "A working proof that AI agents can edit real websites through MCP, with guardrails." },
{ slug: "interval", stamp: "Live", problems: [{"title": "Planning is scattered", "body": "Trips live across too many tools."}, {"title": "Discovery needs inspiration", "body": "Lists of places do not spark journeys."}, {"title": "Details decide", "body": "Dates, routes and stays must stay clear."}], roles: [{"role": "Travellers", "summary": "Discover trips and plan in one place.", "features": ["Destination discovery", "Trip presentation", "Clear journey details"]}, {"role": "Team", "summary": "Publish and manage travel content.", "features": ["Structured content", "Reusable layouts", "Fast pages"]}], hard: [{"title": "Inspiration with structure", "problem": "Travel sites swing between pretty and useful.", "decision": "Paired rich presentation with clear trip structure.", "result": "Browsing feels exciting and stays organized."}, {"title": "Performance with imagery", "problem": "Travel content is image-heavy.", "decision": "Used Next.js image handling and lean pages.", "result": "Rich pages stay fast."}], flow: [{"label": "Discover", "detail": "Destinations inspire"}, {"label": "Plan", "detail": "Trip takes shape"}, {"label": "Details", "detail": "Dates and stays clear"}, {"label": "Travel", "detail": "Journey begins"}], result: "A live travel platform built for discovery and planning." },
{ slug: "wahuu-screen", stamp: "Live", problems: [{"title": "Career tools are fragmented", "body": "Jobs, resources and profiles live apart."}, {"title": "Personal brand matters", "body": "A resume alone no longer stands out."}, {"title": "Discovery is noisy", "body": "Irrelevant listings waste attention."}], roles: [{"role": "Job seekers", "summary": "Find roles, resources and build a presence.", "features": ["Job discovery", "Resource hub", "Personal branding pages"]}, {"role": "System", "summary": "One platform, three connected surfaces.", "features": ["Shared design system", "Animated interactions", "Typed content"]}], hard: [{"title": "Three products, one feel", "problem": "Combined platforms often feel stitched together.", "decision": "Built on one design system with consistent motion.", "result": "The platform feels like one product."}, {"title": "Keeping it fast", "problem": "Rich sections can bloat pages.", "decision": "Kept components lean and typed.", "result": "Pages stay responsive."}], flow: [{"label": "Discover", "detail": "Jobs and resources"}, {"label": "Build", "detail": "Personal brand"}, {"label": "Apply", "detail": "Roles matched"}, {"label": "Grow", "detail": "Career moves"}], result: "A live career platform joining jobs, resources and personal branding." },
{ slug: "fahim-zaman", stamp: "Live", problems: [{"title": "Work must lead", "body": "Portfolios fail when decoration outshines the work."}, {"title": "Clients scan fast", "body": "The best pieces must surface immediately."}, {"title": "Contact must be easy", "body": "Interest should become a conversation."}], roles: [{"role": "Visitors", "summary": "See the work and reach out easily.", "features": ["Work presentation", "Studio story", "Clear contact path"]}, {"role": "Owner", "summary": "Update content without friction.", "features": ["Structured sections", "Reusable layouts", "Fast loads"]}], hard: [{"title": "Restraint as design", "problem": "Portfolio sites easily become showcases of effects.", "decision": "Let the work carry the page with quiet design.", "result": "Attention stays on the pieces."}, {"title": "Speed with rich media", "problem": "Portfolios are image-heavy by nature.", "decision": "Used Next.js optimization throughout.", "result": "Rich pages load fast."}], flow: [{"label": "Arrive", "detail": "First impression"}, {"label": "Browse", "detail": "Selected work"}, {"label": "Trust", "detail": "Studio story"}, {"label": "Contact", "detail": "Project enquiry"}], result: "A live portfolio site that puts the work first." },
{ slug: "sewing-tech", stamp: "Live", problems: [{"title": "Credibility online", "body": "Factories judge suppliers by their presence."}, {"title": "Services need clarity", "body": "Rental offerings must be easy to grasp."}, {"title": "Enquiries need structure", "body": "Loose messages get lost."}], roles: [{"role": "Customers", "summary": "Understand services and enquire easily.", "features": ["Service presentation", "Company story", "Enquiry path"]}, {"role": "Team", "summary": "Manage content and enquiries.", "features": ["Drizzle and PostgreSQL backend", "Typed data layer", "Structured records"]}], hard: [{"title": "Site and ERP, one ecosystem", "problem": "The website and operations should reinforce each other.", "decision": "Built the site on the same typed stack as the ERP.", "result": "The business presents one coherent system."}, {"title": "Typed from the start", "problem": "Content and enquiry data rot without structure.", "decision": "Modelled data with Drizzle ORM.", "result": "Records stay clean and queryable."}], flow: [{"label": "Discover", "detail": "Company found"}, {"label": "Services", "detail": "Rental offer clear"}, {"label": "Enquire", "detail": "Structured request"}, {"label": "Rent", "detail": "ERP takes over"}], result: "A live company site connected to the same business my ERP runs." }
];

const extraCaseStudies: readonly CaseStudy[] = extraConfigs.map((config) => {
  const item = getWork(config.slug);
  return {
    work: item,
    role: "Full-Stack Developer",
    stamp: config.stamp,
    problems: config.problems,
    roleGroups: config.roles.map((group) => ({ ...group, shot: item.cover })),
    hardParts: config.hard,
    flow: config.flow,
    resultSummary: config.result,
    resultPoints: [item.built],
  };
});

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
  ...extraCaseStudies,
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return caseStudies.find((item) => item.work.slug === slug);
}

export function getNextCaseStudy(slug: string): CaseStudy {
  const index = caseStudies.findIndex((item) => item.work.slug === slug);
  if (index === -1) return caseStudies[0];
  return caseStudies[(index + 1) % caseStudies.length];
}
