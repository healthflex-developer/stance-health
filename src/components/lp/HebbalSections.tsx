"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import BookingCta from "@/components/BookingCta";
import { usePreviewProps } from "@/components/preview/usePreviewDraft";
import { previewAsset, previewJoinedPrefix, previewList, previewString } from "@/lib/preview-draft";
import {
  HEBBAL_AUDIENCE,
  HEBBAL_CENTRES,
  HEBBAL_FAQ,
  HEBBAL_FINAL_CTA,
  HEBBAL_HERO,
  HEBBAL_HOW_IT_WORKS,
  HEBBAL_PERFORMANCE,
  HEBBAL_TESTIMONIALS,
  HEBBAL_TOOLS,
  HEBBAL_WAITLIST,
  HEBBAL_WHY_STANCE,
} from "@/components/lp/hebbal-content";

// Saves sign-ups to the "Hebbal Waitlist Leads" Google Sheet (see src/lib/hebbal-waitlist-sheet.ts).
const WAITLIST_ENDPOINT = "/api/hebbal/waitlist";
const WAITLIST_ID = "waitlist";
const CONTAINER = "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8";
const SECTION = "py-14 sm:py-20";

// The Hebbal images live in public/assets/images/hebbal and are not on S3,
// so local paths are kept as they are (previewAsset would rewrite them).
// Other URLs (S3, Cloudinary) still go through previewAsset.
function localAsset(override: unknown, fallback: string): string {
  const raw = previewString(override, fallback);
  if (raw.startsWith("/assets/") || raw.startsWith("/placeholders/")) return raw;
  return previewAsset(override, fallback);
}

function percent(value: unknown, fallback: number): number {
  const n = Number.parseFloat(String(value));
  return Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : fallback;
}

function Heading({ prefix, highlight, suffix, className = "" }: { prefix?: string; highlight: string; suffix?: string; className?: string }) {
  return (
    <h2 className={`section-title leading-[1.15] mb-5 ${className}`}>
      {prefix ? <>{prefix} </> : null}
      <span>{highlight}</span>
      {suffix ? <> {suffix}</> : null}
    </h2>
  );
}

function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`text-xs font-bold uppercase tracking-[2px] text-[#cdfe71] mb-4 ${className}`}>{children}</p>;
}

function WaitlistLink({ label, className = "" }: { label: string; className?: string }) {
  return (
    <a href={`#${WAITLIST_ID}`} className={`btn-primary text-center ${className}`}>
      {label}
    </a>
  );
}

const ICON_PATHS: Record<string, ReactNode> = {
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </>
  ),
  users: (
    <>
      <path d="M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2" />
      <circle cx="9.5" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ),
  pulse: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  star: <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1Z" />,
  desk: (
    <>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M12 12h.01" />
    </>
  ),
  shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />,
  "check-circle": (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="m8 12 2 2 4-4" />
    </>
  ),
  bell: (
    <>
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </>
  ),
  heart: <path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z" />,
  "check-square": (
    <>
      <path d="M9 11l3 3 8-8" />
      <path d="M20 12v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.3-4.3" />
    </>
  ),
  home: (
    <>
      <path d="M3 11l9-8 9 8" />
      <path d="M5 10v10h14V10" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 11h18" />
    </>
  ),
  file: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </>
  ),
  trend: (
    <>
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M15 7h6v6" />
    </>
  ),
};

function Icon({ name, size = 22, strokeWidth = 2, className = "" }: { name: string; size?: number; strokeWidth?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {ICON_PATHS[name] ?? ICON_PATHS["check-circle"]}
    </svg>
  );
}

// ── 1. Hero ────────────────────────────────────────────────────────────────
export function HebbalHeroSection({ sourceType = "HebbalHero" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const video = previewAsset(props?.video, HEBBAL_HERO.video);
  const stats = previewList(props?.stats, HEBBAL_HERO.stats);
  return (
    <section className="relative flex min-h-[100svh] items-end overflow-hidden pt-20" data-preview-block={sourceType}>
      <video key={video} className="absolute inset-0 h-full w-full object-cover" muted autoPlay loop playsInline preload="auto" aria-hidden="true">
        <source src={video} type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-[rgba(27,36,64,0.55)]" />
      <div className="absolute inset-0 bg-gradient-to-t from-[rgba(12,27,48,0.85)] to-[rgba(12,27,48,0)] to-45%" />
      <div className={`relative w-full ${CONTAINER} py-12 lg:pt-16 lg:pb-[4.5rem]`}>
        <h1 className="mb-6 max-w-[14ch] text-[clamp(1.9rem,9vw,2.5rem)] leading-[1.1] text-white sm:mb-7 sm:max-w-[16ch] sm:text-[clamp(2.5rem,6vw,60px)] sm:leading-[1.05] min-[900px]:text-[clamp(2.5rem,4.4vw,60px)]">
          {previewJoinedPrefix(props?.headingPrefix, HEBBAL_HERO.headingPrefix)}{" "}
          <span className="text-[#cdfe71]">{previewString(props?.headingHighlight, HEBBAL_HERO.headingHighlight)}</span>
        </h1>
        <WaitlistLink label={previewString(props?.ctaLabel, HEBBAL_HERO.ctaLabel)} className="mb-9 px-8 py-3 text-sm" />
        <p className="mb-3.5 text-xs uppercase leading-snug tracking-[0.12em] text-white/65 sm:text-[0.8rem]">
          {previewString(props?.trustLabel, HEBBAL_HERO.trustLabel)}
        </p>
        <ul className="flex flex-col gap-3 min-[560px]:flex-row min-[560px]:flex-wrap min-[560px]:gap-x-8">
          {stats.map((stat, i) => (
            <li key={`${stat.label}-${i}`} className="flex items-center gap-2 text-[0.95rem] font-semibold leading-tight text-white sm:text-base">
              <Icon name={stat.icon} size={18} className="shrink-0 text-[#cdfe71]" />
              <span>{stat.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

// ── 2. Testimonials ────────────────────────────────────────────────────────
function QuoteMark() {
  return (
    <svg className="absolute -top-10 left-[7.25rem] z-[1]" width="46" height="36" viewBox="0 0 46 36" aria-hidden="true">
      <path fill="#cdfe71" d="M0 36V20C0 8 7 1 19 0v8c-6 1-9 4-9 9h9v19zm25 0V20C25 8 32 1 44 0v8c-6 1-9 4-9 9h9v19z" />
    </svg>
  );
}

function Chevron({ dir }: { dir: "left" | "right" }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={dir === "left" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6"} />
    </svg>
  );
}

export function HebbalTestimonialsSection({ sourceType = "HebbalTestimonials" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const items = previewList(props?.testimonials, HEBBAL_TESTIMONIALS.testimonials);
  const track = useRef<HTMLDivElement>(null);

  const scroll = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("article");
    const step = (card?.getBoundingClientRect().width ?? el.clientWidth) + 24;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    const atStart = el.scrollLeft <= 4;
    const left = dir === 1 ? (atEnd ? 0 : el.scrollLeft + step) : atStart ? el.scrollWidth : el.scrollLeft - step;
    el.scrollTo({ left, behavior: "smooth" });
  };

  return (
    <section className={`bg-[#132644] ${SECTION}`} data-preview-block={sourceType}>
      <div className={CONTAINER}>
        <Heading
          prefix={previewJoinedPrefix(props?.headingPrefix, HEBBAL_TESTIMONIALS.headingPrefix)}
          highlight={previewString(props?.headingHighlight, HEBBAL_TESTIMONIALS.headingHighlight)}
          className="mb-14 text-center"
        />
        <div
          ref={track}
          tabIndex={0}
          aria-label="Patient testimonials"
          className="-mx-2 -mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto px-2 pb-4 pt-14 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {items.map((t, i) => (
            <article
              key={`${t.name}-${i}`}
              className="relative flex shrink-0 basis-[85%] snap-center -skew-x-[4deg] flex-col rounded-3xl bg-[#2f2a66] px-7 pb-7 pt-[3.25rem] min-[700px]:basis-[calc(50%-0.75rem)] lg:basis-[calc(33.333%-1rem)] [&>*]:skew-x-[4deg]"
            >
              <div className="absolute -top-11 left-6 z-[2] h-24 w-24 overflow-hidden rounded-full bg-[#111] shadow-[0_8px_24px_rgba(0,0,0,0.4)]">
                <Image src={localAsset(t.photo, HEBBAL_TESTIMONIALS.testimonials[i]?.photo ?? HEBBAL_TESTIMONIALS.testimonials[0].photo)} alt={t.name} width={96} height={96} className="h-full w-full object-cover" />
              </div>
              <QuoteMark />
              <p className="mb-7 flex-1 px-2 text-sm font-semibold italic leading-[1.65] text-white/80">“{t.quote}”</p>
              <div className="px-2">
                <h3 className="mb-1.5 text-[1.05rem] text-white">{t.name}</h3>
                <p className="text-xs font-semibold leading-relaxed text-white/65">
                  {t.role}
                  <br />
                  {t.condition}
                </p>
              </div>
            </article>
          ))}
        </div>
        <div className="mt-8 flex justify-center gap-4">
          {(["left", "right"] as const).map((dir) => (
            <button
              key={dir}
              type="button"
              onClick={() => scroll(dir === "left" ? -1 : 1)}
              aria-label={dir === "left" ? "Previous testimonial" : "Next testimonial"}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-[#1a3358] transition-colors hover:bg-[#24457a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cdfe71]"
            >
              <Chevron dir={dir} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── 3. Waitlist ────────────────────────────────────────────────────────────
type FormState = "idle" | "submitting" | "error";

function WaitlistForm({ ctaLabel, onDone }: { ctaLabel: string; onDone: () => void }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState({ name: false, phone: false });
  const [state, setState] = useState<FormState>("idle");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next = { name: !name.trim(), phone: !/^[6-9]\d{9}$/.test(phone.trim()) };
    setErrors(next);
    if (next.name || next.phone) return;
    setState("submitting");
    try {
      const response = await fetch(WAITLIST_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim() }),
      });
      if (!response.ok) throw new Error(`Waitlist save failed (${response.status})`);
      onDone();
    } catch {
      setState("error");
    }
  };

  const input =
    "w-full rounded-xl border bg-white/[0.06] px-4 py-3 text-base font-medium text-white outline-none transition-colors placeholder:text-white/30 focus:border-[#cdfe71]";
  const label = "mb-1.5 block text-xs font-semibold tracking-[0.03em] text-white/60";

  return (
    <>
      {state === "error" && (
        <div role="alert" className="mb-4 rounded-xl border border-red-400/30 bg-red-400/10 px-4 py-3 text-[0.8rem] text-red-300">
          Something went wrong. Please try again.
        </div>
      )}
      <form noValidate onSubmit={submit} className="grid grid-cols-1 items-start gap-x-4 min-[720px]:grid-cols-[1fr_1fr_auto]">
        <div className="mb-4 min-[720px]:mb-0">
          <label htmlFor="hebbal-name" className={label}>Name *</label>
          <input
            id="hebbal-name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={errors.name}
            className={`${input} ${errors.name ? "border-red-400" : "border-white/10"}`}
          />
          {errors.name && <p className="mt-1 text-xs text-red-400">Please enter your name.</p>}
        </div>
        <div className="mb-4 min-[720px]:mb-0">
          <label htmlFor="hebbal-phone" className={label}>Phone Number *</label>
          <input
            id="hebbal-phone"
            name="phone"
            type="tel"
            inputMode="numeric"
            autoComplete="tel"
            maxLength={10}
            placeholder="10-digit mobile no."
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
            aria-invalid={errors.phone}
            className={`${input} ${errors.phone ? "border-red-400" : "border-white/10"}`}
          />
          {errors.phone && <p className="mt-1 text-xs text-red-400">Please enter a valid 10-digit mobile number.</p>}
        </div>
        <button
          type="submit"
          disabled={state === "submitting"}
          className="min-h-12 w-full whitespace-nowrap rounded-full bg-[#cdfe71] p-3.5 text-sm font-bold text-[#132644] transition hover:-translate-y-px hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 min-[720px]:mt-6 min-[720px]:w-auto min-[720px]:px-7 min-[720px]:py-3"
        >
          {state === "submitting" ? "Submitting…" : ctaLabel}
        </button>
      </form>
    </>
  );
}

export function HebbalWaitlistSection({ sourceType = "HebbalWaitlist" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const [submitted, setSubmitted] = useState(false);
  const ctaLabel = previewString(props?.ctaLabel, HEBBAL_WAITLIST.ctaLabel);
  return (
    <section id={WAITLIST_ID} className="scroll-mt-20 bg-[#0c1b30] py-14" data-preview-block={sourceType}>
      <div className={`${CONTAINER} grid grid-cols-1 items-center gap-7 lg:grid-cols-[1fr_1.45fr] lg:gap-12`}>
        <div>
          <Heading
            prefix={previewJoinedPrefix(props?.headingPrefix, HEBBAL_WAITLIST.headingPrefix)}
            highlight={previewString(props?.headingHighlight, HEBBAL_WAITLIST.headingHighlight)}
            className="mb-3"
          />
          <p className="max-w-[460px] leading-relaxed text-white/75">{previewString(props?.description, HEBBAL_WAITLIST.description)}</p>
        </div>
        <div className="rounded-[1.25rem] border border-white/10 bg-[rgba(26,51,88,0.85)] p-6 backdrop-blur-xl">
          {submitted ? (
            <div className="py-2 text-center" role="status">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#cdfe71]/15 text-[#cdfe71]">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </div>
              <h4 className="mb-2 text-[1.1rem] text-white">{previewString(props?.successTitle, HEBBAL_WAITLIST.successTitle)}</h4>
              <p className="text-sm text-white/50">{previewString(props?.successMessage, HEBBAL_WAITLIST.successMessage)}</p>
            </div>
          ) : (
            <WaitlistForm ctaLabel={ctaLabel} onDone={() => setSubmitted(true)} />
          )}
        </div>
      </div>
    </section>
  );
}

// ── 4. Who it is for ───────────────────────────────────────────────────────
export function HebbalAudienceSection({ sourceType = "HebbalAudience" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const items = previewList(props?.items, HEBBAL_AUDIENCE.items);
  return (
    <section className={`bg-[#132644] ${SECTION}`} data-preview-block={sourceType}>
      <div className={CONTAINER}>
        <Heading
          prefix={previewJoinedPrefix(props?.headingPrefix, HEBBAL_AUDIENCE.headingPrefix)}
          highlight={previewString(props?.headingHighlight, HEBBAL_AUDIENCE.headingHighlight)}
          className="mb-12 text-center"
        />
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <div key={`${item.title}-${i}`} className="rounded-2xl border border-white/5 bg-[#1a3358] px-6 py-8 transition duration-300 hover:-translate-y-0.5 hover:border-[#cdfe71]/30">
              <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-[#cdfe71]/10 text-[#cdfe71]">
                <Icon name={item.icon} />
              </div>
              <h4 className="mb-2.5 text-base text-white">{item.title}</h4>
              <p className="text-[0.825rem] leading-relaxed text-white/50">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── 5. Why Stance ──────────────────────────────────────────────────────────
export function HebbalWhyStanceSection({ sourceType = "HebbalWhyStance" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const items = previewList(props?.items, HEBBAL_WHY_STANCE.items);
  return (
    <section className={`bg-[#cdfe71] text-[#132644] ${SECTION}`} data-preview-block={sourceType}>
      <div className={CONTAINER}>
        <div className="mb-10 text-center">
          <Eyebrow className="!text-[#132644] opacity-75">{previewString(props?.eyebrow, HEBBAL_WHY_STANCE.eyebrow)}</Eyebrow>
          <h2 className="section-title mb-5 leading-[1.15] !text-[#132644]">
            {previewJoinedPrefix(props?.headingPrefix, HEBBAL_WHY_STANCE.headingPrefix)}{" "}
            {previewString(props?.headingHighlight, HEBBAL_WHY_STANCE.headingHighlight)}
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-4 min-[600px]:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {items.map((item, i) => (
            <div key={`${item.title}-${i}`} className="rounded-2xl border border-transparent bg-[#132644] px-6 py-7 transition duration-300 hover:-translate-y-[3px] hover:border-[#1a3358]">
              <div className="mb-[1.1rem] flex h-12 w-12 items-center justify-center rounded-xl bg-[#cdfe71]/15 text-[#cdfe71]">
                <Icon name={item.icon} size={26} strokeWidth={1.8} />
              </div>
              <h3 className="mb-2 text-base leading-snug text-white">{item.title}</h3>
              <p className="text-[0.85rem] leading-relaxed text-white/55">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── 6. Assessment tools ────────────────────────────────────────────────────
function CheckDot() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="mt-0.5 shrink-0">
      <circle cx="10" cy="10" r="10" fill="#cdfe71" fillOpacity="0.15" />
      <path d="M6 10.5l2.5 2.5L14 7.5" stroke="#cdfe71" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function pointList(value: unknown, fallback: string[]): string[] {
  if (!Array.isArray(value)) return fallback;
  const points = value
    .map((p) => (typeof p === "string" ? p : p && typeof p === "object" && "text" in p ? String((p as { text: unknown }).text) : ""))
    .filter((p) => p.trim());
  return points.length ? points : fallback;
}

export function HebbalToolsSection({ sourceType = "HebbalTools" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const tools = previewList(props?.tools, HEBBAL_TOOLS.tools);
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = Math.min(active, tools.length - 1);
  const tool = tools[current];

  const select = (index: number, focus = false) => {
    setActive(index);
    const tab = tabs.current[index];
    if (focus) tab?.focus();
    tab?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
  };

  const onKey = (event: KeyboardEvent, index: number) => {
    const last = tools.length - 1;
    const next =
      event.key === "ArrowRight" ? (index + 1) % tools.length
      : event.key === "ArrowLeft" ? (index - 1 + tools.length) % tools.length
      : event.key === "Home" ? 0
      : event.key === "End" ? last
      : null;
    if (next === null) return;
    event.preventDefault();
    select(next, true);
  };

  if (!tool) return null;
  const number = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <section className={`bg-[#0c1b30] ${SECTION}`} data-preview-block={sourceType}>
      <div className={CONTAINER}>
        <Eyebrow className="mb-5 text-center">{previewString(props?.eyebrow, HEBBAL_TOOLS.eyebrow)}</Eyebrow>
        <div
          role="tablist"
          aria-label="Assessment tools"
          className="-mx-4 mb-8 flex snap-x gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[900px]:mx-0 min-[900px]:mb-12 min-[900px]:grid min-[900px]:grid-cols-5 min-[900px]:overflow-visible min-[900px]:p-0"
        >
          {tools.map((t, i) => {
            const on = i === current;
            return (
              <button
                key={`${t.name}-${i}`}
                ref={(el) => { tabs.current[i] = el; }}
                type="button"
                role="tab"
                id={`hebbal-tool-tab-${i}`}
                aria-selected={on}
                aria-controls="hebbal-tool-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(e) => onKey(e, i)}
                className={`flex min-h-12 shrink-0 snap-center items-center justify-center gap-2 whitespace-nowrap rounded-full border px-[1.1rem] py-3 text-[0.8rem] font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cdfe71] min-[900px]:whitespace-normal min-[900px]:rounded-xl min-[900px]:text-center ${
                  on ? "border-[#cdfe71] bg-[#cdfe71] text-[#132644]" : "border-white/10 bg-white/[0.03] text-white hover:border-[#cdfe71]/40"
                }`}
              >
                <span className={`text-[0.65rem] font-bold ${on ? "text-[#132644]" : "text-[#cdfe71]"}`}>{number(i)}</span>
                <span>{t.name}</span>
              </button>
            );
          })}
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            id="hebbal-tool-panel"
            role="tabpanel"
            aria-labelledby={`hebbal-tool-tab-${current}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 items-center gap-7 min-[900px]:grid-cols-2 min-[900px]:gap-16"
          >
            <div>
              <div className="mb-4 flex items-center gap-2 text-[0.7rem]">
                <span className="font-bold text-[#cdfe71]">{number(current)}</span>
                <span className="text-white/30">·</span>
                <span className="font-bold uppercase tracking-[0.08em] text-[#cdfe71]">{tool.name}</span>
              </div>
              <h2 className="mb-4 text-[clamp(1.4rem,3.5vw,2.5rem)] leading-[1.15] text-white">{tool.heading}</h2>
              <p className="mb-6 text-sm leading-[1.7] text-white/55">{tool.description}</p>
              <div className="mb-5 h-px w-16 bg-white/10" />
              <ul className="flex flex-col gap-3">
                {pointList(tool.points, HEBBAL_TOOLS.tools[current]?.points ?? []).map((point) => (
                  <li key={point} className="flex items-start gap-3 text-sm font-semibold text-white">
                    <CheckDot />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
            <div className="relative -order-1 aspect-[4/3] overflow-hidden rounded-2xl border border-white/5 bg-[#132644] min-[900px]:order-none">
              <Image
                src={localAsset(tool.photo, HEBBAL_TOOLS.tools[current]?.photo ?? HEBBAL_TOOLS.tools[0].photo)}
                alt={tool.photoAlt || tool.name}
                fill
                sizes="(min-width: 900px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

// ── 7. Performance data ────────────────────────────────────────────────────
export function HebbalPerformanceSection({ sourceType = "HebbalPerformance" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const metrics = previewList(props?.metrics, HEBBAL_PERFORMANCE.metrics);
  return (
    <section className={`bg-[#132644] ${SECTION}`} data-preview-block={sourceType}>
      <div className={`${CONTAINER} grid grid-cols-1 items-center gap-12 lg:grid-cols-[340px_1fr] lg:gap-14`}>
        <div>
          <Eyebrow>{previewString(props?.eyebrow, HEBBAL_PERFORMANCE.eyebrow)}</Eyebrow>
          <Heading
            prefix={previewJoinedPrefix(props?.headingPrefix, HEBBAL_PERFORMANCE.headingPrefix)}
            highlight={previewString(props?.headingHighlight, HEBBAL_PERFORMANCE.headingHighlight)}
          />
          <p className="leading-[1.7] text-white/45">{previewString(props?.description, HEBBAL_PERFORMANCE.description)}</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {metrics.map((m, i) => (
            <div key={`${m.title}-${i}`} className="rounded-2xl bg-white p-5 text-[#132644] transition duration-300 hover:-translate-y-[3px] hover:shadow-[0_8px_30px_rgba(205,254,113,0.12)]">
              <div className="mb-4 flex items-center justify-between">
                <h4 className="text-[0.8rem] text-[#132644]">{m.title}</h4>
                <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" className="text-[#132644]/30" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                </svg>
              </div>
              <div className="mb-1 flex justify-between text-[0.7rem] text-[#132644]/50"><span>Left</span><span>Right</span></div>
              <div className="mb-4 flex justify-between text-[1.1rem] font-extrabold"><span>{m.left}</span><span>{m.right}</span></div>
              <div className="mb-3 flex h-14 items-end gap-3" aria-hidden="true">
                <div className="flex-1 rounded-t bg-[#3b82f6]" style={{ height: `${percent(m.leftBar, 50)}%` }} />
                <div className="flex-1 rounded-t bg-[#f59e0b]" style={{ height: `${percent(m.rightBar, 50)}%` }} />
              </div>
              <div className="border-t border-[#132644]/10 pt-3 text-[0.65rem] text-[#132644]/45">{m.asymmetry}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── 8. How it works ────────────────────────────────────────────────────────
export function HebbalHowItWorksSection({ sourceType = "HebbalHowItWorks" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const steps = previewList(props?.steps, HEBBAL_HOW_IT_WORKS.steps);
  return (
    <section className={`bg-[#0c1b30] ${SECTION}`} data-preview-block={sourceType}>
      <div className={CONTAINER}>
        <Heading
          prefix={previewJoinedPrefix(props?.headingPrefix, HEBBAL_HOW_IT_WORKS.headingPrefix)}
          highlight={previewString(props?.headingHighlight, HEBBAL_HOW_IT_WORKS.headingHighlight)}
          suffix={previewString(props?.headingSuffix, HEBBAL_HOW_IT_WORKS.headingSuffix)}
          className="mb-12 text-center"
        />
        <ol className="mx-auto flex max-w-md flex-col md:max-w-none md:flex-row">
          {steps.map((step, i) => {
            const last = i === steps.length - 1;
            return (
              <li key={`${step.title}-${i}`} className={`group relative flex items-center gap-5 md:flex-1 md:flex-col md:gap-4 md:px-2 md:pb-0 md:text-center ${last ? "" : "pb-7"}`}>
                {!last && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-0 left-7 top-14 w-0.5 -translate-x-1/2 bg-gradient-to-b from-[#cdfe71] to-[#cdfe71]/25 md:left-1/2 md:-right-1/2 md:top-7 md:bottom-auto md:h-0.5 md:w-auto md:translate-x-0 md:bg-gradient-to-r"
                  />
                )}
                <span
                  className={`relative z-[1] flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[1.5px] transition duration-300 group-hover:scale-105 group-hover:bg-[#cdfe71] group-hover:text-[#132644] ${
                    last ? "border-[#cdfe71] bg-[#cdfe71] text-[#132644]" : "border-[#cdfe71]/50 bg-[#1a2a2e] text-[#cdfe71]"
                  }`}
                >
                  <Icon name={step.icon} />
                </span>
                <h4 className="text-[0.95rem] leading-snug text-white md:text-[0.85rem]">{step.title}</h4>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

// ── 9. Our centres ─────────────────────────────────────────────────────────
export function HebbalCentresSection({ sourceType = "HebbalCentres" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const centres = previewList(props?.centres, HEBBAL_CENTRES.centres);
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = Math.min(active, centres.length - 1);
  const centre = centres[current];
  const bookLabel = previewString(props?.bookLabel, HEBBAL_CENTRES.bookLabel);
  const waitlistLabel = previewString(props?.waitlistLabel, HEBBAL_CENTRES.waitlistLabel);
  const directionsLabel = previewString(props?.directionsLabel, HEBBAL_CENTRES.directionsLabel);

  const onKey = (event: KeyboardEvent, index: number) => {
    const next =
      event.key === "ArrowDown" || event.key === "ArrowRight" ? (index + 1) % centres.length
      : event.key === "ArrowUp" || event.key === "ArrowLeft" ? (index - 1 + centres.length) % centres.length
      : event.key === "Home" ? 0
      : event.key === "End" ? centres.length - 1
      : null;
    if (next === null) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  if (!centre) return null;
  const comingSoon = String(centre.comingSoon ?? "").trim().toLowerCase() === "true";

  return (
    <section className="bg-[#132644] py-12" data-preview-block={sourceType}>
      <div className={CONTAINER}>
        <div className="mb-7 text-center">
          <Eyebrow>{previewString(props?.eyebrow, HEBBAL_CENTRES.eyebrow)}</Eyebrow>
          <Heading
            prefix={previewJoinedPrefix(props?.headingPrefix, HEBBAL_CENTRES.headingPrefix)}
            highlight={previewString(props?.headingHighlight, HEBBAL_CENTRES.headingHighlight)}
            className="!mb-0"
          />
        </div>
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[300px_1fr] lg:gap-10">
          <div role="tablist" aria-label="Stance Health centres" aria-orientation="vertical" className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-col lg:overflow-visible">
            {centres.map((c, i) => {
              const on = i === current;
              return (
                <button
                  key={`${c.slug}-${i}`}
                  ref={(el) => { tabs.current[i] = el; }}
                  type="button"
                  role="tab"
                  id={`hebbal-centre-tab-${i}`}
                  aria-selected={on}
                  aria-controls="hebbal-centre-panel"
                  tabIndex={on ? 0 : -1}
                  onClick={() => setActive(i)}
                  onKeyDown={(e) => onKey(e, i)}
                  className={`flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-[0.875rem] border px-5 py-2.5 text-left text-[0.95rem] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cdfe71] lg:w-full ${
                    on ? "border-[#cdfe71]/40 bg-[#1a3358] text-white" : "border-white/10 text-white/75 hover:border-[#cdfe71]/40 hover:text-white"
                  }`}
                >
                  {c.name}
                </button>
              );
            })}
          </div>
          <div id="hebbal-centre-panel" role="tabpanel" aria-labelledby={`hebbal-centre-tab-${current}`} className="flex flex-col gap-5">
            <div className="grid grid-cols-1 items-end gap-4 xl:grid-cols-[1fr_auto] xl:gap-8">
              <div>
                <h3 className="mb-2 text-[1.15rem] text-white">{centre.title || `Stance Health ${centre.name}`}</h3>
                <address className="max-w-[560px] text-[0.95rem] not-italic leading-relaxed text-white/75">{centre.address}</address>
              </div>
              <div className="flex flex-wrap gap-3">
                {comingSoon ? (
                  <WaitlistLink label={waitlistLabel} className="px-6 py-2.5 text-sm" />
                ) : (
                  <BookingCta className="btn-primary px-6 py-2.5 text-sm" label={bookLabel} />
                )}
                <a href={centre.mapUrl} target="_blank" rel="noopener noreferrer" className="btn-outline px-6 py-2.5 text-sm">
                  {directionsLabel}
                </a>
              </div>
            </div>
            <a
              href={centre.mapUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open the ${centre.name} centre in Google Maps`}
              className="block overflow-hidden rounded-2xl border border-white/10 transition-colors hover:border-[#cdfe71]/40 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#cdfe71]"
            >
              <Image
                key={centre.mapImage}
                src={localAsset(centre.mapImage, HEBBAL_CENTRES.centres[current]?.mapImage ?? HEBBAL_CENTRES.centres[0].mapImage)}
                alt={centre.mapImageAlt || `Map of the Stance Health ${centre.name} centre`}
                width={1000}
                height={440}
                className="aspect-[25/11] w-full object-cover lg:aspect-auto lg:h-[clamp(220px,calc(100vh-470px),400px)]"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// ── 10. FAQ ────────────────────────────────────────────────────────────────
export function HebbalFaqSection({ sourceType = "HebbalFaq" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  const faqs = previewList(props?.faqs, HEBBAL_FAQ.faqs);
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section className={`bg-[#0c1b30] ${SECTION}`} data-preview-block={sourceType}>
      <div className={CONTAINER}>
        <Heading
          highlight={previewString(props?.headingHighlight, HEBBAL_FAQ.headingHighlight)}
          suffix={previewString(props?.headingSuffix, HEBBAL_FAQ.headingSuffix)}
          className="mb-10 text-center"
        />
        <div className="mx-auto max-w-[800px]">
          {faqs.map((faq, i) => {
            const isOpen = open === i;
            return (
              <div key={`${faq.question}-${i}`} className="border-b border-white/10">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-12 w-full items-center justify-between gap-4 py-5 text-left text-[0.95rem] font-semibold leading-snug text-white"
                >
                  {faq.question}
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                    className={`shrink-0 text-[#cdfe71] transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`}
                  >
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 text-sm leading-[1.7] text-white/55">{faq.answer}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ── 11. Final CTA ──────────────────────────────────────────────────────────
export function HebbalFinalCtaSection({ sourceType = "HebbalFinalCta" }: { sourceType?: string }) {
  const props = usePreviewProps(sourceType);
  return (
    <section className="bg-[#cdfe71] py-20 text-center" data-preview-block={sourceType}>
      <div className={CONTAINER}>
        <h2 className="mx-auto mb-8 max-w-[20ch] text-[clamp(1.75rem,4vw,2.75rem)] leading-[1.15] text-[#132644]">
          {previewString(props?.heading, HEBBAL_FINAL_CTA.heading)}
        </h2>
        <a
          href={`#${WAITLIST_ID}`}
          className="inline-block min-h-12 rounded-full bg-[#132644] px-10 py-3.5 text-[0.95rem] font-bold text-white transition hover:-translate-y-0.5 hover:bg-[#0c1b30]"
        >
          {previewString(props?.ctaLabel, HEBBAL_FINAL_CTA.ctaLabel)}
        </a>
      </div>
    </section>
  );
}

export default function HebbalLandingSections() {
  return (
    <main>
      <HebbalHeroSection />
      <HebbalTestimonialsSection />
      <HebbalWaitlistSection />
      <HebbalAudienceSection />
      <HebbalWhyStanceSection />
      <HebbalToolsSection />
      <HebbalPerformanceSection />
      <HebbalHowItWorksSection />
      <HebbalCentresSection />
      <HebbalFaqSection />
      <HebbalFinalCtaSection />
    </main>
  );
}
