import { NextResponse } from "next/server";

type RateEntry = { count: number; resetAt: number };

const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX = 5;
const rateBuckets = new Map<string, RateEntry>();

let ticketSeq = 0;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const VALID_TOPICS = new Set([
  "A project",
  "A job opportunity",
  "AI automation",
  "Just saying hello",
  "Quick message",
]);
const VALID_TIMELINES = new Set([
  "ASAP",
  "This month",
  "Just exploring",
  "Not specified",
]);

function nextTicketId() {
  ticketSeq = (ticketSeq % 999) + 1;
  return `SM-${String(ticketSeq).padStart(3, "0")}`;
}

function getClientIp(req: Request) {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function checkRateLimit(ip: string) {
  const now = Date.now();
  // Prune stale entries occasionally so memory stays bounded
  if (rateBuckets.size > 500) {
    for (const [k, v] of rateBuckets) {
      if (v.resetAt <= now) rateBuckets.delete(k);
    }
  }
  const cur = rateBuckets.get(ip);
  if (!cur || cur.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (cur.count >= RATE_MAX) return false;
  cur.count += 1;
  return true;
}

function cleanText(val: unknown, max: number) {
  if (typeof val !== "string") return "";
  return val.trim().slice(0, max);
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    const parsed = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: "Invalid request body." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Could not parse JSON body." }, { status: 400 });
  }

  // Honeypot trap: silently succeed for bots that fill the hidden field
  if (cleanText(body.website, 120).length > 0) {
    return NextResponse.json({ ok: true, ticketId: "SM-000" });
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { ok: false, error: "Too many notes sent from this device. Please try again in a few minutes." },
      { status: 429 },
    );
  }

  const name = cleanText(body.name, 100);
  const email = cleanText(body.email, 160);
  const topicRaw = cleanText(body.topic, 60);
  const timelineRaw = cleanText(body.timeline, 60);
  const message = cleanText(body.message, 1000);
  const mode = body.mode === "form" ? "form" : "chat";

  if (!name || name.length < 2) {
    return NextResponse.json({ ok: false, error: "Please include your name." }, { status: 400 });
  }
  if (!email || !EMAIL_RE.test(email)) {
    return NextResponse.json({ ok: false, error: "Please provide a valid email address." }, { status: 400 });
  }

  const topic = VALID_TOPICS.has(topicRaw) ? topicRaw : "Quick message";
  const timeline = VALID_TIMELINES.has(timelineRaw) ? timelineRaw : "Not specified";

  const webhookUrl = process.env.CONTACT_WEBHOOK_URL?.trim();
  if (!webhookUrl) {
    return NextResponse.json(
      {
        ok: false,
        error: "Contact webhook is not configured on the server yet.",
      },
      { status: 503 },
    );
  }

  const ticketId = nextTicketId();
  const payload = {
    ticketId,
    name,
    email,
    topic,
    timeline,
    message,
    mode,
    source: "mini-siyam",
    receivedAt: new Date().toISOString(),
  };

  try {
    const upstream = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    if (!upstream.ok) {
      return NextResponse.json(
        { ok: false, error: "Delivery failed upstream. Please retry or email directly." },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true, ticketId });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Could not reach the delivery service. Please retry or email directly." },
      { status: 502 },
    );
  }
}
