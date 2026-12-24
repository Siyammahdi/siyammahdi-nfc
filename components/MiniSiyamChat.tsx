"use client";

import Image from "next/image";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type PointerEvent,
} from "react";
import { contact } from "@/content/profile";
import { haptic } from "@/lib/feedback";
import { ArrowLeft, ArrowRight, Check, Copy, Mail } from "./icons";

type Topic = "A project" | "A job opportunity" | "AI automation" | "Just saying hello";
type Timeline = "ASAP" | "This month" | "Just exploring";
type Step = 1 | 2 | 3 | 4 | 5 | 6; // 6 = summary card
type Status = "idle" | "sending" | "success" | "error";

type Msg = { id: string; from: "bot" | "user"; text: string };

const TOPICS: readonly Topic[] = [
  "A project",
  "A job opportunity",
  "AI automation",
  "Just saying hello",
];

const TOPIC_REPLY: Record<Topic, string> = {
  "A project": "Nice. Real Siyam likes building things people actually depend on.",
  "A job opportunity": "Interesting. He does his best work when he owns the whole thing.",
  "AI automation": "Good call. If it can be automated safely, he'd rather save you the clicks.",
  "Just saying hello": "Always appreciated. He likes talking to humans too, not just compilers.",
};

const TIMELINES: readonly Timeline[] = ["ASAP", "This month", "Just exploring"];

const TIMELINE_REPLY: Record<Timeline, string> = {
  ASAP: "Got it — moving coffee to the front of the queue.",
  "This month": "Solid window. Enough time to build it right the first time.",
  "Just exploring": "No rush. Good products usually start with a calm conversation.",
};

const PIPELINE_STEPS = ["Note received", "Siyam notified", "Auto-reply sent"] as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

type Draft = {
  topic: Topic | "";
  timeline: Timeline | "";
  name: string;
  email: string;
  message: string;
  website: string; // honeypot
};

const EMPTY_DRAFT: Draft = {
  topic: "",
  timeline: "",
  name: "",
  email: "",
  message: "",
  website: "",
};

const INITIAL_MSGS: Msg[] = [
  { id: "init-1", from: "bot", text: "Hello! I'm Mini Siyam. What are we talking about today?" },
];

/**
 * Modern scripted "Mini Siyam" console with zero visible scrollbars,
 * cursor-tracking ambient glare, tactile pill chips, and fluid micro-interactions.
 * Posts server-side to /api/contact (which forwards to process.env.CONTACT_WEBHOOK_URL).
 */
export function MiniSiyamChat() {
  const reduce = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timersRef = useRef<number[]>([]);

  const [mode, setMode] = useState<"chat" | "form">("chat");
  const [step, setStep] = useState<Step>(1);
  const [typing, setTyping] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>(INITIAL_MSGS);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [inputVal, setInputVal] = useState("");
  const [shakeTick, setShakeTick] = useState(0);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [ticketId, setTicketId] = useState("");
  const [copiedTicket, setCopiedTicket] = useState(false);
  const [pipeStage, setPipeStage] = useState(0);

  // Cursor-following soft surface spotlight matching the Hero IdentityCard glare
  const spotX = useMotionValue(72);
  const spotY = useMotionValue(12);
  const smoothX = useSpring(spotX, { stiffness: 120, damping: 24, mass: 0.5 });
  const smoothY = useSpring(spotY, { stiffness: 120, damping: 24, mass: 0.5 });
  const spotlight = useMotionTemplate`radial-gradient(360px circle at ${smoothX}% ${smoothY}%, rgb(255 90 31 / 0.11), transparent 62%)`;

  const onSurfaceMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    spotX.set(((e.clientX - rect.left) / rect.width) * 100);
    spotY.set(((e.clientY - rect.top) / rect.height) * 100);
  };

  const onSurfaceLeave = () => {
    spotX.set(72);
    spotY.set(12);
  };

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  // Smooth auto-scroll inside the scrollbar-less chat viewport
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [msgs, typing, step, status, pipeStage, reduce]);

  // Focus text input automatically on steps 3, 4, 5
  useEffect(() => {
    if (mode !== "chat" || typing || status === "success") return;
    if (step === 3 || step === 4 || step === 5) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 140);
      return () => window.clearTimeout(id);
    }
  }, [step, typing, mode, status]);

  const queueBot = useCallback(
    (texts: string[], onDone?: () => void) => {
      if (reduce) {
        setMsgs((prev) => [
          ...prev,
          ...texts.map((text, idx) => ({ id: `b-${Date.now()}-${idx}`, from: "bot" as const, text })),
        ]);
        onDone?.();
        return;
      }

      setTyping(true);
      let elapsed = 0;
      texts.forEach((text, i) => {
        const delay = 620 + Math.floor(Math.random() * 240);
        elapsed += delay;
        const tid = window.setTimeout(() => {
          setMsgs((prev) => [...prev, { id: `b-${Date.now()}-${i}`, from: "bot", text }]);
          if (i === texts.length - 1) {
            setTyping(false);
            onDone?.();
          }
        }, elapsed);
        timersRef.current.push(tid);
      });
    },
    [reduce],
  );

  const pushUser = (text: string) => {
    setMsgs((prev) => [...prev, { id: `u-${Date.now()}`, from: "user", text }]);
  };

  const resetAll = () => {
    clearTimers();
    haptic(6);
    setStep(1);
    setTyping(false);
    setMsgs(INITIAL_MSGS);
    setDraft(EMPTY_DRAFT);
    setInputVal("");
    setStatus("idle");
    setErrorMsg("");
    setTicketId("");
    setCopiedTicket(false);
    setPipeStage(0);
  };

  const handleTopic = (topic: Topic) => {
    if (typing) return;
    haptic(8);
    setDraft((d) => ({ ...d, topic }));
    pushUser(topic);
    queueBot([TOPIC_REPLY[topic], "How soon are we looking to move?"], () => setStep(2));
  };

  const handleTimeline = (timeline: Timeline) => {
    if (typing) return;
    haptic(8);
    setDraft((d) => ({ ...d, timeline }));
    pushUser(timeline);
    queueBot([TIMELINE_REPLY[timeline], "What should I tell him your name is?"], () => setStep(3));
  };

  const triggerShake = () => {
    haptic(14);
    setShakeTick((t) => t + 1);
  };

  const handleTextSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (typing) return;
    const val = inputVal.trim();

    if (step === 3) {
      if (val.length < 2) {
        triggerShake();
        return;
      }
      haptic(8);
      setDraft((d) => ({ ...d, name: val }));
      setInputVal("");
      pushUser(val);
      queueBot([`Good to meet you, ${val}. What's the best email to reach you?`], () => setStep(4));
      return;
    }

    if (step === 4) {
      if (!val) {
        triggerShake();
        return;
      }
      haptic(8);
      pushUser(val);
      setInputVal("");
      if (!EMAIL_RE.test(val)) {
        triggerShake();
        queueBot(["That email looks a little broken. One more try?"]);
        return;
      }
      setDraft((d) => ({ ...d, email: val }));
      queueBot(["In one line, what do you want to build or discuss?"], () => setStep(5));
      return;
    }

    if (step === 5) {
      haptic(8);
      const note = val || "Skipped for now";
      setDraft((d) => ({ ...d, message: val }));
      setInputVal("");
      pushUser(note);
      queueBot(["Got everything. Give this a quick check before I hand it off:"], () => setStep(6));
    }
  };

  const handleSkip = () => {
    if (typing) return;
    haptic(6);
    setDraft((d) => ({ ...d, message: "" }));
    setInputVal("");
    pushUser("Skipped for now");
    queueBot(["No problem — here's your quick summary before I send it over:"], () => setStep(6));
  };

  const goBack = () => {
    if (typing || step <= 1) return;
    haptic(5);
    const prev = (step - 1) as Step;
    setStatus("idle");
    setErrorMsg("");
    setStep(prev);
    if (prev === 3) setInputVal(draft.name);
    else if (prev === 4) setInputVal(draft.email);
    else if (prev === 5) setInputVal(draft.message);
    else setInputVal("");
    queueBot([
      prev === 1
        ? "Sure — let's pick a different topic."
        : prev === 2
          ? "No problem, pick a new timeline."
          : prev === 3
            ? "Go ahead and update your name."
            : prev === 4
              ? "Drop the updated email below."
              : "Want to tweak your one-line note?",
    ]);
  };

  const copyTicket = async () => {
    if (!ticketId) return;
    try {
      await navigator.clipboard.writeText(ticketId);
      haptic(6);
      setCopiedTicket(true);
      const tid = window.setTimeout(() => setCopiedTicket(false), 1800);
      timersRef.current.push(tid);
    } catch {
      // Clipboard unavailable; leave ticket visible
    }
  };

  const submitPayload = async (submitMode: "chat" | "form") => {
    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: draft.name.trim(),
          email: draft.email.trim(),
          topic: draft.topic || "Quick message",
          timeline: draft.timeline || "Not specified",
          message: draft.message.trim(),
          website: draft.website,
          mode: submitMode,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        ticketId?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setStatus("error");
        setErrorMsg(data.error || "Something slipped on the way. Mind trying once more?");
        return;
      }

      haptic(14);
      setTicketId(data.ticketId || "SM-001");
      setStatus("success");
      setPipeStage(1);

      if (reduce) {
        setPipeStage(4);
        return;
      }

      const t1 = window.setTimeout(() => setPipeStage(2), 520);
      const t2 = window.setTimeout(() => setPipeStage(3), 1080);
      const t3 = window.setTimeout(() => setPipeStage(4), 1600);
      timersRef.current.push(t1, t2, t3);
    } catch {
      setStatus("error");
      setErrorMsg("Network hiccup. Your note is still safe here — retry whenever you're ready.");
    }
  };

  const handleShortForm = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim() || !EMAIL_RE.test(draft.email.trim())) {
      setStatus("error");
      setErrorMsg("Please enter your name and a valid email address.");
      return;
    }
    void submitPayload("form");
  };

  const inputReady =
    step === 3
      ? inputVal.trim().length >= 2
      : step === 4
        ? EMAIL_RE.test(inputVal.trim())
        : true;

  const statusText =
    status === "success"
      ? "Delivered"
      : mode === "form"
        ? "Short form"
        : typing
          ? "Typing..."
          : "Automated desk";

  const viewKey = status === "success" ? "success" : mode;
  const pipelineFill = pipeStage <= 1 ? 0 : Math.min((pipeStage - 1) / (PIPELINE_STEPS.length - 1), 1);

  return (
    <div className="relative mx-auto w-full max-w-[33.5rem] lg:ml-auto lg:mr-0">
      {/* Subtle outer signal halo */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-12 -top-12 size-60 rounded-full bg-signal/[0.11] blur-3xl"
      />

      {/* Modern studio console shell */}
      <div
        ref={cardRef}
        onPointerMove={onSurfaceMove}
        onPointerLeave={onSurfaceLeave}
        className="group/console relative flex h-[28.5rem] flex-col overflow-hidden rounded-[1.85rem] border border-line-strong bg-[linear-gradient(155deg,#1d1c19_0%,#121210_48%,#0b0b0a_100%)] shadow-[0_36px_90px_-24px_rgb(0_0_0/0.85),inset_0_1px_0_rgb(255_255_255/0.11)] sm:h-[30.5rem]"
      >
        {/* Fine architectural dot texture */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.045] [background-image:radial-gradient(rgb(236_232_223)_0.8px,transparent_0.8px)] [background-size:18px_18px]"
        />

        {/* Cursor-tracking warm surface spotlight */}
        {!reduce && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover/console:opacity-100"
            style={{ background: spotlight }}
          />
        )}

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between gap-3 border-b border-line bg-ink-2/60 px-5 py-3.5 backdrop-blur-md">
          <div className="flex min-w-0 items-center gap-3">
            <motion.div
              whileHover={reduce ? undefined : { scale: 1.07, rotate: -4 }}
              transition={{ type: "spring", stiffness: 420, damping: 20 }}
              className="relative size-9 shrink-0"
            >
              <Image
                src="/img/mini-siyam.png"
                alt="Mini Siyam"
                width={36}
                height={36}
                className="size-9 rounded-full bg-bone object-cover object-top ring-1 ring-line-strong"
              />
              <span aria-hidden className="absolute -bottom-0.5 -right-0.5 flex size-3 items-center justify-center">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400/50 motion-reduce:hidden" />
                <span
                  aria-label="Online"
                  className="relative size-2.5 rounded-full border-2 border-[#161513] bg-emerald-400"
                />
              </span>
            </motion.div>

            <div className="min-w-0">
              <p className="truncate text-[0.9375rem] font-semibold leading-none tracking-[-0.02em] text-bone">
                Mini Siyam
              </p>
              <div className="relative mt-1.5 h-3 overflow-hidden">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.p
                    key={statusText}
                    initial={reduce ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={`text-[0.72rem] leading-none ${
                      typing ? "text-signal" : "text-mute"
                    }`}
                  >
                    {statusText}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <AnimatePresence>
              {mode === "chat" && step > 1 && status !== "success" && (
                <motion.button
                  type="button"
                  onClick={resetAll}
                  aria-label="Restart conversation"
                  title="Restart"
                  initial={reduce ? false : { opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.7 }}
                  whileHover={reduce ? undefined : { rotate: -90, scale: 1.05 }}
                  whileTap={reduce ? undefined : { scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 380, damping: 22 }}
                  className="pill grid size-8 place-items-center rounded-full text-bone/75 transition-colors hover:text-bone"
                >
                  <svg
                    width={14}
                    height={14}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.8}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </motion.button>
              )}
            </AnimatePresence>

            <motion.button
              type="button"
              whileHover={reduce ? undefined : { y: -1 }}
              whileTap={reduce ? undefined : { scale: 0.96 }}
              onClick={() => {
                haptic(6);
                setStatus("idle");
                setErrorMsg("");
                setMode((m) => (m === "chat" ? "form" : "chat"));
              }}
              className="pill shrink-0 rounded-full px-3.5 py-1.5 text-[0.75rem] font-medium text-bone/85 transition hover:text-bone hover:shadow-[inset_0_0_0_1px_rgb(255_90_31/0.45),inset_0_1px_0_rgb(255_255_255/0.18)]"
            >
              {mode === "chat" ? "Short form" : "Back to chat"}
            </motion.button>
          </div>
        </div>

        {/* Body view transitions */}
        <AnimatePresence mode="wait" initial={false}>
          {viewKey === "success" ? (
            <motion.div
              key="success"
              aria-live="polite"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 py-5"
            >
              {/* Tactile archival dispatch slip emerging from the dark studio console */}
              <motion.div
                initial={reduce ? false : { y: 30, rotate: -1.8, opacity: 0, scale: 0.96 }}
                animate={{ y: 0, rotate: 0, opacity: 1, scale: 1 }}
                transition={{ type: "spring", stiffness: 250, damping: 24, mass: 0.9 }}
                className="relative w-full max-w-[22.5rem] rounded-[1.35rem] bg-[#f4efe6] text-[#141311] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.75),inset_0_1px_0_rgb(255_255_255/0.85)]"
              >
                {/* Top slip body */}
                <div className="px-6 pb-5 pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-[0.6875rem] font-medium uppercase tracking-[0.14em] text-[#7a746a]">
                        Dispatch note
                      </p>
                      <h3 className="mt-1.5 text-[1.65rem] font-semibold leading-[1.02] tracking-[-0.04em] text-[#141311]">
                        On Siyam&apos;s{" "}
                        <span className="font-serif font-normal italic text-signal">
                          desk.
                        </span>
                      </h3>
                    </div>

                    {/* Hand-drawn SVG check mark */}
                    <div className="grid size-10 shrink-0 place-items-center rounded-full bg-[#141311] text-[#f4efe6]">
                      <svg
                        width={18}
                        height={18}
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2.4}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden
                      >
                        <motion.path
                          d="m5 12.5 4.5 4.5L19 7.5"
                          initial={reduce ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ delay: 0.25, duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Clean hairline metadata */}
                  <div className="mt-5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-[#141311]/10 pt-3.5 text-[0.78rem]">
                    <span className="text-[#7a746a]">From</span>
                    <span className="truncate font-medium text-[#141311]">
                      {draft.name || "Friend"}
                    </span>
                    <span className="text-[#7a746a]">About</span>
                    <span className="truncate text-[#141311]">
                      {draft.topic || "Quick message"}
                      {draft.timeline ? ` · ${draft.timeline}` : ""}
                    </span>
                  </div>
                </div>

                {/* Perforated tear-line with recessed side notches matching console surface */}
                <div className="relative flex items-center" aria-hidden>
                  <span className="absolute -left-2.5 size-5 rounded-full bg-[#131210]" />
                  <div className="mx-3 w-full border-t border-dashed border-[#141311]/22" />
                  <span className="absolute -right-2.5 size-5 rounded-full bg-[#131210]" />
                </div>

                {/* Bottom stub: minimal horizontal delivery track + copyable reference */}
                <div className="px-6 pb-5 pt-4">
                  <div className="relative">
                    <div aria-hidden className="absolute inset-x-2 top-[5px] h-[1.5px] bg-[#141311]/12">
                      <motion.div
                        className="h-full origin-left bg-signal"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: pipelineFill }}
                        transition={{ duration: reduce ? 0 : 0.48, ease: [0.16, 1, 0.3, 1] }}
                      />
                    </div>
                    <div className="relative flex items-center justify-between text-[0.6875rem] font-medium">
                      {PIPELINE_STEPS.map((label, i) => {
                        const done = pipeStage >= i + 1;
                        return (
                          <div key={label} className="flex flex-col items-center gap-1.5 first:items-start last:items-end">
                            <span
                              className={`size-[11px] rounded-full border-2 transition-colors duration-300 ${
                                done
                                  ? "border-signal bg-signal"
                                  : "border-[#141311]/25 bg-[#f4efe6]"
                              }`}
                            />
                            <span
                              className={`transition-colors duration-300 ${
                                done ? "text-[#141311]" : "text-[#8e887d]"
                              }`}
                            >
                              {i === 0 ? "Received" : i === 1 ? "Notified" : "Replied"}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-[#141311]/10 pt-3">
                    <span className="text-[0.6875rem] text-[#7a746a]">Reference</span>
                    <motion.button
                      type="button"
                      whileTap={reduce ? undefined : { scale: 0.94 }}
                      onClick={() => void copyTicket()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#141311]/[0.06] px-2.5 py-1 font-mono text-[0.72rem] font-medium text-[#141311] transition hover:bg-[#141311]/[0.12]"
                    >
                      <span>{ticketId}</span>
                      {copiedTicket ? (
                        <Check size={11} strokeWidth={2.5} />
                      ) : (
                        <Copy size={11} strokeWidth={1.8} />
                      )}
                    </motion.button>
                  </div>
                </div>
              </motion.div>

              <p className="mt-4 max-w-[30ch] text-center text-[0.78rem] text-mute">
                A personal reply will head to{" "}
                <span className="text-bone/85">{draft.email}</span>.
              </p>

              <motion.button
                type="button"
                whileHover={reduce ? undefined : { y: -1.5 }}
                whileTap={reduce ? undefined : { scale: 0.96 }}
                onClick={resetAll}
                className="pill mt-3.5 rounded-full px-4 py-2 text-[0.78rem] font-medium text-bone/90 transition hover:text-bone hover:shadow-[inset_0_0_0_1px_rgb(255_90_31/0.45),inset_0_1px_0_rgb(255_255_255/0.18)]"
              >
                Send another note
              </motion.button>
            </motion.div>
          ) : viewKey === "form" ? (
            <motion.form
              key="form"
              onSubmit={handleShortForm}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="no-scrollbar relative z-10 flex flex-1 flex-col justify-between overflow-y-auto p-5"
            >
              <div className="space-y-3.5">
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={draft.website}
                  onChange={(e) => setDraft((d) => ({ ...d, website: e.target.value }))}
                  className="hidden"
                  aria-hidden
                />
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-[0.75rem] font-medium text-mute">Name</span>
                    <input
                      required
                      type="text"
                      value={draft.name}
                      onChange={(e) => setDraft((d) => ({ ...d, name: e.target.value }))}
                      placeholder="Your name"
                      className="w-full rounded-xl border border-line-strong bg-black/35 px-3.5 py-2.5 text-[0.875rem] text-bone placeholder:text-dim transition focus:border-signal/70 focus:shadow-[0_0_0_3px_rgb(255_90_31/0.12)] focus:outline-none"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block text-[0.75rem] font-medium text-mute">Email</span>
                    <input
                      required
                      type="email"
                      value={draft.email}
                      onChange={(e) => setDraft((d) => ({ ...d, email: e.target.value }))}
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-line-strong bg-black/35 px-3.5 py-2.5 text-[0.875rem] text-bone placeholder:text-dim transition focus:border-signal/70 focus:shadow-[0_0_0_3px_rgb(255_90_31/0.12)] focus:outline-none"
                    />
                  </label>
                </div>
                <label className="block">
                  <span className="mb-1.5 block text-[0.75rem] font-medium text-mute">
                    Message <span className="text-dim">(optional)</span>
                  </span>
                  <textarea
                    rows={5}
                    value={draft.message}
                    onChange={(e) => setDraft((d) => ({ ...d, message: e.target.value }))}
                    placeholder="What are we building or discussing?"
                    className="w-full resize-none rounded-xl border border-line-strong bg-black/35 px-3.5 py-2.5 text-[0.875rem] text-bone placeholder:text-dim transition focus:border-signal/70 focus:shadow-[0_0_0_3px_rgb(255_90_31/0.12)] focus:outline-none"
                  />
                </label>

                <AnimatePresence>
                  {status === "error" && (
                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0 }}
                      className="rounded-xl border border-signal/35 bg-signal/[0.08] p-3 text-[0.78rem] text-bone/90"
                    >
                      <p>{errorMsg}</p>
                      <a
                        href={`mailto:${contact.email}`}
                        className="mt-1 inline-flex items-center gap-1.5 text-signal transition hover:text-signal-soft"
                      >
                        <Mail size={13} />
                        <span>Email {contact.email}</span>
                      </a>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <SendCta
                sending={status === "sending"}
                label="Send to the real Siyam"
                className="mt-4"
              />
            </motion.form>
          ) : (
            <motion.div
              key="chat"
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={reduce ? undefined : { opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 flex min-h-0 flex-1 flex-col"
            >
              {/* Scrollbar-less message viewport with soft top/bottom dissolve */}
              <div
                ref={scrollRef}
                data-lenis-prevent
                aria-live="polite"
                className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-5 py-6 [mask-image:linear-gradient(to_bottom,transparent_0%,black_7%,black_93%,transparent_100%)]"
              >
                <AnimatePresence initial={false}>
                  {msgs.map((m, i) => {
                    const prevFrom = i > 0 ? msgs[i - 1]?.from : null;
                    const showBotAvatar = m.from === "bot" && prevFrom !== "bot";
                    return (
                      <motion.div
                        key={m.id}
                        layout="position"
                        initial={
                          reduce
                            ? false
                            : {
                                opacity: 0,
                                y: 10,
                                x: m.from === "user" ? 10 : -10,
                                scale: 0.96,
                              }
                        }
                        animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 390, damping: 28 }}
                        className={`flex items-end gap-2 ${
                          m.from === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        {m.from === "bot" && (
                          <div className="w-6 shrink-0">
                            {showBotAvatar && (
                              <Image
                                src="/img/mini-siyam.png"
                                alt=""
                                width={24}
                                height={24}
                                aria-hidden
                                className="size-6 rounded-full bg-bone object-cover object-top ring-1 ring-line-strong"
                              />
                            )}
                          </div>
                        )}
                        <motion.p
                          whileHover={reduce ? undefined : { y: -1 }}
                          transition={{ type: "spring", stiffness: 450, damping: 26 }}
                          className={`max-w-[82%] px-4 py-2.5 text-[0.875rem] leading-[1.5] ${
                            m.from === "user"
                              ? "pill-signal rounded-[1.2rem] rounded-br-[0.35rem] font-medium"
                              : "rounded-[1.2rem] rounded-bl-[0.35rem] border border-line bg-white/[0.05] text-bone/95 shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] backdrop-blur-sm"
                          }`}
                        >
                          {m.text}
                        </motion.p>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>

                <AnimatePresence>
                  {typing && (
                    <motion.div
                      key="typing"
                      initial={reduce ? false : { opacity: 0, y: 8, scale: 0.94 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? undefined : { opacity: 0, scale: 0.9 }}
                      transition={{ type: "spring", stiffness: 420, damping: 26 }}
                      className="flex items-end gap-2"
                      aria-label="Mini Siyam is typing"
                    >
                      <div className="w-6 shrink-0">
                        <Image
                          src="/img/mini-siyam.png"
                          alt=""
                          width={24}
                          height={24}
                          aria-hidden
                          className="size-6 rounded-full bg-bone object-cover object-top ring-1 ring-line-strong"
                        />
                      </div>
                      <div className="flex items-center gap-1.5 rounded-[1.2rem] rounded-bl-[0.35rem] border border-line bg-white/[0.05] px-4 py-3 backdrop-blur-sm">
                        {[0, 1, 2].map((d) => (
                          <motion.span
                            key={d}
                            className="size-1.5 rounded-full bg-signal/80"
                            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                            transition={{
                              repeat: Infinity,
                              duration: 0.8,
                              delay: d * 0.14,
                              ease: "easeInOut",
                            }}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Summary Card (Step 6) */}
                <AnimatePresence>
                  {step === 6 && !typing && (
                    <motion.div
                      key="summary"
                      initial={reduce ? false : { opacity: 0, y: 14, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={reduce ? undefined : { opacity: 0, y: 8 }}
                      transition={{ type: "spring", stiffness: 320, damping: 26 }}
                      className="ml-8 overflow-hidden rounded-2xl border border-line-strong bg-[linear-gradient(160deg,rgb(255_255_255/0.055)_0%,rgb(255_255_255/0.02)_100%)] p-4 text-[0.8125rem] shadow-[inset_0_1px_0_rgb(255_255_255/0.09),0_18px_40px_-20px_rgb(0_0_0/0.6)] backdrop-blur-md"
                    >
                      <div className="mb-3 flex items-center justify-between border-b border-line pb-2.5">
                        <span className="font-serif text-[1.1rem] italic text-signal">Summary</span>
                        <button
                          type="button"
                          onClick={goBack}
                          className="rounded-full px-2.5 py-0.5 text-[0.75rem] font-medium text-mute transition hover:bg-white/[0.06] hover:text-bone"
                        >
                          Edit
                        </button>
                      </div>
                      <dl className="space-y-1.5">
                        <SummaryRow label="Name" value={draft.name} />
                        <SummaryRow label="Topic" value={draft.topic} />
                        <SummaryRow label="Timeline" value={draft.timeline} />
                        <SummaryRow label="Email" value={draft.email} />
                        <SummaryRow
                          label="Note"
                          value={draft.message || "Skipped — will discuss on reply"}
                        />
                      </dl>

                      {status === "error" && (
                        <div className="mt-3 rounded-xl border border-signal/35 bg-signal/[0.08] p-2.5 text-[0.75rem] text-bone/90">
                          <p>{errorMsg}</p>
                          <a
                            href={`mailto:${contact.email}`}
                            className="mt-1 inline-flex items-center gap-1.5 text-signal transition hover:text-signal-soft"
                          >
                            <Mail size={12} />
                            <span>Email {contact.email}</span>
                          </a>
                        </div>
                      )}

                      <SendCta
                        sending={status === "sending"}
                        label="Send to the real Siyam"
                        onClick={() => void submitPayload("chat")}
                        className="mt-4"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Modern Action / Composer Tray */}
              <div className="relative border-t border-line bg-black/30 px-4 py-3.5 backdrop-blur-md">
                {/* Honeypot */}
                <input
                  type="text"
                  name="website"
                  tabIndex={-1}
                  autoComplete="off"
                  value={draft.website}
                  onChange={(e) => setDraft((d) => ({ ...d, website: e.target.value }))}
                  className="hidden"
                  aria-hidden
                />

                <AnimatePresence mode="wait" initial={false}>
                  {typing ? (
                    <motion.div
                      key="tray-typing"
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={reduce ? undefined : { opacity: 0 }}
                      className="flex h-10 items-center justify-center gap-2 text-[0.75rem] text-mute"
                    >
                      <span className="size-1.5 animate-pulse rounded-full bg-signal" />
                      <span>Mini Siyam is writing...</span>
                    </motion.div>
                  ) : step === 1 ? (
                    <motion.div
                      key="tray-step1"
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-wrap gap-2"
                    >
                      {TOPICS.map((t, idx) => (
                        <ChoiceChip
                          key={t}
                          label={t}
                          delay={reduce ? 0 : idx * 0.045}
                          onClick={() => handleTopic(t)}
                        />
                      ))}
                    </motion.div>
                  ) : step === 2 ? (
                    <motion.div
                      key="tray-step2"
                      initial={reduce ? false : { opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-wrap items-center gap-2"
                    >
                      {TIMELINES.map((tl, idx) => (
                        <ChoiceChip
                          key={tl}
                          label={tl}
                          delay={reduce ? 0 : idx * 0.05}
                          onClick={() => handleTimeline(tl)}
                        />
                      ))}
                      <BackChip onClick={goBack} />
                    </motion.div>
                  ) : step === 3 || step === 4 || step === 5 ? (
                    <motion.form
                      key={`tray-input-${step}-${shakeTick}`}
                      onSubmit={handleTextSubmit}
                      initial={
                        reduce
                          ? false
                          : shakeTick > 0
                            ? { x: 0 }
                            : { opacity: 0, y: 8 }
                      }
                      animate={
                        shakeTick > 0 && !reduce
                          ? { x: [0, -7, 7, -4, 4, 0] }
                          : { opacity: 1, y: 0, x: 0 }
                      }
                      transition={{ duration: shakeTick > 0 ? 0.32 : 0.22 }}
                      className="flex items-center gap-2 rounded-full border border-line-strong bg-black/40 p-1 pl-1.5 transition focus-within:border-signal/60 focus-within:shadow-[0_0_0_3px_rgb(255_90_31/0.12)]"
                    >
                      <motion.button
                        type="button"
                        onClick={goBack}
                        aria-label="Go back a step"
                        whileTap={reduce ? undefined : { scale: 0.9 }}
                        className="pill grid size-9 shrink-0 place-items-center rounded-full text-bone/75 transition hover:text-bone"
                      >
                        <ArrowLeft size={14} />
                      </motion.button>
                      <input
                        ref={inputRef}
                        type={step === 4 ? "email" : "text"}
                        value={inputVal}
                        onChange={(e) => setInputVal(e.target.value)}
                        placeholder={
                          step === 3
                            ? "Your name..."
                            : step === 4
                              ? "you@company.com"
                              : "One line about your idea..."
                        }
                        className="min-w-0 flex-1 bg-transparent px-1.5 py-2 text-[0.875rem] text-bone placeholder:text-dim focus:outline-none"
                      />
                      {step === 5 && (
                        <motion.button
                          type="button"
                          whileTap={reduce ? undefined : { scale: 0.94 }}
                          onClick={handleSkip}
                          className="shrink-0 rounded-full px-3 py-1.5 text-[0.75rem] font-medium text-mute transition hover:bg-white/[0.06] hover:text-bone"
                        >
                          Skip
                        </motion.button>
                      )}
                      <motion.button
                        type="submit"
                        aria-label="Send reply"
                        whileHover={reduce ? undefined : { scale: 1.06 }}
                        whileTap={reduce ? undefined : { scale: 0.92 }}
                        className={`pill-signal group/send grid size-9 shrink-0 place-items-center rounded-full transition ${
                          inputReady ? "opacity-100" : "opacity-55"
                        }`}
                      >
                        <ArrowRight
                          size={15}
                          className="transition-transform duration-200 group-hover/send:translate-x-0.5"
                        />
                      </motion.button>
                    </motion.form>
                  ) : (
                    <motion.div
                      key="tray-step6"
                      initial={reduce ? false : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex h-10 items-center justify-between px-1 text-[0.75rem] text-mute"
                    >
                      <button
                        type="button"
                        onClick={goBack}
                        className="inline-flex items-center gap-1.5 text-bone/75 transition hover:text-bone"
                      >
                        <ArrowLeft size={13} />
                        <span>Back</span>
                      </button>
                      <span>Ready when you are</span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ChoiceChip({
  label,
  delay,
  onClick,
}: {
  label: string;
  delay: number;
  onClick: () => void;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      initial={reduce ? false : { opacity: 0, y: 8, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay, type: "spring", stiffness: 380, damping: 24 }}
      whileHover={reduce ? undefined : { y: -2, scale: 1.02 }}
      whileTap={reduce ? undefined : { scale: 0.95 }}
      onClick={onClick}
      className="pill group/chip inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-[0.8125rem] font-medium text-bone/90 transition-colors hover:text-bone hover:shadow-[inset_0_0_0_1px_rgb(255_90_31/0.55),inset_0_1px_0_rgb(255_255_255/0.22),0_10px_24px_-12px_rgb(255_90_31/0.55)]"
    >
      <span
        aria-hidden
        className="size-1.5 rounded-full bg-bone/30 transition-all duration-200 group-hover/chip:scale-125 group-hover/chip:bg-signal group-hover/chip:shadow-[0_0_8px_rgb(255_90_31/0.8)]"
      />
      <span>{label}</span>
    </motion.button>
  );
}

function SendCta({
  sending,
  label,
  onClick,
  className = "",
}: {
  sending: boolean;
  label: string;
  onClick?: () => void;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type={onClick ? "button" : "submit"}
      disabled={sending}
      onClick={onClick}
      whileHover={reduce || sending ? undefined : { y: -1, scale: 1.01 }}
      whileTap={reduce || sending ? undefined : { scale: 0.98 }}
      className={`pill-signal group/cta relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-full px-5 py-2.5 text-[0.875rem] font-semibold transition disabled:opacity-60 ${className}`}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_30%,rgb(255_255_255/0.35)_50%,transparent_70%)] transition-transform duration-700 ease-out group-hover/cta:translate-x-full"
      />
      <span className="relative">{sending ? "Sending..." : label}</span>
      {!sending && (
        <ArrowRight
          size={15}
          className="relative transition-transform duration-200 group-hover/cta:translate-x-1"
        />
      )}
    </motion.button>
  );
}

function BackChip({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-full px-2.5 py-2 text-[0.75rem] font-medium text-mute transition hover:text-bone"
    >
      <ArrowLeft size={13} />
      <span>Back</span>
    </button>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="shrink-0 text-mute">{label}</dt>
      <dd className="min-w-0 break-words text-right text-bone">{value}</dd>
    </div>
  );
}
