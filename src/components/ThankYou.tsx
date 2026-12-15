'use client';

import { useEffect, useRef, type CSSProperties } from "react";
import Link from "next/link";
import { PhoneCall, MessageCircle, ArrowRight, ShieldCheck } from "lucide-react";

export const PHONE_DISPLAY = "+91 892-919-9704";
export const PHONE_TEL = "+918929199704";
export const WHATSAPP_NUMBER = "918929199704";

export type ThankYouVariant = "inquiry" | "corporate" | "payment" | "contact";

export type Detail = { label: string; value: string };
export type LinkItem = { href: string; label: string };

export type ThankYouProps = {
  variant?: ThankYouVariant;
  title?: string;
  highlight?: string;
  badge?: string;
  message?: string;
  details?: Detail[];
  detailsHeading?: string;
  whatsappText?: string;
  callLabel?: string;
  whatsappLabel?: string;
  primaryLink?: LinkItem;
  secondaryLink?: LinkItem;
  trustNote?: string;
};

const PRESETS: Record<
  ThankYouVariant,
  {
    title: string;
    highlight: string;
    badge: string;
    message: string;
    whatsappText: string;
    primaryLink: LinkItem;
    trustNote: string;
  }
> = {
  inquiry: {
    title: "Thank",
    highlight: "You!",
    badge: "Request received",
    message:
      "We have received your request. Our academic advisor is reviewing your details and will contact you shortly with complete program information.",
    whatsappText: "Hi, I just submitted an inquiry on Mildain Trainings. Please share the program details.",
    primaryLink: { href: "/courses", label: "Explore All Courses" },
    trustNote: "Your details are safe and will never be shared.",
  },
  corporate: {
    title: "Thank",
    highlight: "You!",
    badge: "Corporate inquiry received",
    message:
      "Thank you for your interest in corporate training with Mildain Trainings. Our corporate team is reviewing your requirement and will connect with you shortly with a tailored proposal.",
    whatsappText: "Hi, I just submitted a corporate training inquiry on Mildain Trainings. Please connect with me.",
    primaryLink: { href: "/courses", label: "Explore All Courses" },
    trustNote: "Your company details are kept strictly confidential.",
  },
  payment: {
    title: "Payment",
    highlight: "Successful!",
    badge: "Enrollment confirmed",
    message:
      "Thank you for your payment. Your enrollment is confirmed and our team is setting up your access. A confirmation with all the details will be shared on your registered email and WhatsApp.",
    whatsappText: "Hi, I have just completed my payment on Mildain Trainings. Please confirm my enrollment.",
    primaryLink: { href: "/courses", label: "Explore More Courses" },
    trustNote: "Payments are processed securely. Keep your transaction ID for reference.",
  },
  contact: {
    title: "Message",
    highlight: "Sent!",
    badge: "Message received",
    message:
      "Thanks for reaching out to Mildain Trainings. Our team has received your message and will get back to you shortly, usually within one business day.",
    whatsappText: "Hi, I just sent a message through the Mildain Trainings contact page.",
    primaryLink: { href: "/courses", label: "Explore All Courses" },
    trustNote: "Your details are safe and will never be shared.",
  },
};

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

const CONFETTI = [
  { x: -120, y: -90, r: 200, c: "#10b981", d: 0.0 },
  { x: -80, y: -130, r: -160, c: "#f59e0b", d: 0.05 },
  { x: -30, y: -150, r: 120, c: "#14b8a6", d: 0.1 },
  { x: 30, y: -145, r: -220, c: "#6366f1", d: 0.02 },
  { x: 85, y: -125, r: 180, c: "#10b981", d: 0.08 },
  { x: 125, y: -85, r: -140, c: "#f43f5e", d: 0.04 },
  { x: 140, y: -30, r: 260, c: "#f59e0b", d: 0.12 },
  { x: -140, y: -35, r: -250, c: "#6366f1", d: 0.06 },
  { x: -105, y: 25, r: 150, c: "#14b8a6", d: 0.14 },
  { x: 110, y: 30, r: -190, c: "#10b981", d: 0.1 },
  { x: -55, y: 70, r: 210, c: "#f43f5e", d: 0.16 },
  { x: 60, y: 75, r: -120, c: "#f59e0b", d: 0.07 },
];

export default function ThankYou({
  variant = "inquiry",
  title,
  highlight,
  badge,
  message,
  details,
  detailsHeading = "Payment details",
  whatsappText,
  callLabel,
  whatsappLabel = "Chat on WhatsApp",
  primaryLink,
  secondaryLink = { href: "/", label: "Back to Home" },
  trustNote,
}: ThankYouProps) {
  const trackedRef = useRef(false);
  const p = PRESETS[variant];
  const finalPrimary = primaryLink ?? p.primaryLink;
  const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    whatsappText ?? p.whatsappText
  )}`;

  useEffect(() => {
    if (trackedRef.current || typeof window === "undefined") return;
    trackedRef.current = true;

    const navEntry = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReload = navEntry?.type === "reload";
    const storageKey = `ty_tracked_${window.location.pathname}${window.location.search}`;

    try {
      if (isReload && sessionStorage.getItem(storageKey)) {
        return;
      }
      sessionStorage.setItem(storageKey, "1");
    } catch {}

    const win = window as Window & { dataLayer?: Record<string, unknown>[] };
    win.dataLayer = win.dataLayer || [];
    win.dataLayer.push({
      event: variant === "payment" ? "purchase_completed" : "thank_you_conversion",
      conversion_variant: variant,
      page_path: window.location.pathname,
    });
  }, [variant]);

  return (
    <section className="relative flex min-h-[82vh] items-center justify-center overflow-hidden bg-gradient-to-b from-[#f0fdf9] via-white to-slate-50 px-4 py-16">
      <style>{`
        @keyframes ty-fade-up { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes ty-pop { 0% { opacity: 0; transform: scale(.4); } 60% { opacity: 1; transform: scale(1.12); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes ty-draw { to { stroke-dashoffset: 0; } }
        @keyframes ty-ring { 0% { opacity: .55; transform: scale(1); } 100% { opacity: 0; transform: scale(2.1); } }
        @keyframes ty-burst {
          0% { opacity: 1; transform: translate(0, 0) rotate(0) scale(.3); }
          100% { opacity: 0; transform: translate(var(--x), var(--y)) rotate(var(--r)) scale(1); }
        }
        @keyframes ty-float { 0%, 100% { transform: translateY(0) translateX(0); } 50% { transform: translateY(-24px) translateX(14px); } }
        @keyframes ty-shine { from { background-position: 0% 50%; } to { background-position: 200% 50%; } }
        @keyframes ty-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(.7); } }

        .ty-fade-up { opacity: 0; animation: ty-fade-up .7s cubic-bezier(.2,.8,.2,1) both; }
        .ty-pop { animation: ty-pop .65s cubic-bezier(.3,1.4,.5,1) .15s both; }
        .ty-check { stroke-dasharray: 32; stroke-dashoffset: 32; animation: ty-draw .55s ease-out .7s forwards; }
        .ty-ring { animation: ty-ring 2.4s ease-out infinite; }
        .ty-confetti { opacity: 0; animation: ty-burst 1.3s cubic-bezier(.15,.7,.3,1) .75s both; }
        .ty-float { animation: ty-float 9s ease-in-out infinite; }
        .ty-shine-text { background-size: 200% auto; animation: ty-shine 5s linear infinite; }
        .ty-dot { animation: ty-dot 1.6s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .ty-fade-up, .ty-pop, .ty-float, .ty-shine-text, .ty-dot { animation: none !important; opacity: 1; transform: none; }
          .ty-confetti, .ty-ring { display: none; }
          .ty-check { animation: none; stroke-dashoffset: 0; }
        }
      `}</style>

      <div aria-hidden className="ty-float pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-emerald-200/50 blur-3xl" />
      <div aria-hidden className="ty-float pointer-events-none absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-teal-200/40 blur-3xl" style={delay(-4)} />

      <div className="ty-fade-up relative w-full max-w-screen-2xl rounded-3xl border border-slate-200/80 bg-white/90 p-8 text-center shadow-[0_20px_60px_-20px_rgba(15,118,110,0.25)] backdrop-blur sm:p-14 lg:p-20">
        <div className="mx-auto max-w-3xl">
          <div className="relative mx-auto mb-8 flex h-24 w-24 items-center justify-center">
            <span aria-hidden className="ty-ring absolute inset-0 rounded-full bg-emerald-400/40" />
            <span aria-hidden className="ty-ring absolute inset-0 rounded-full bg-emerald-400/30" style={delay(1.1)} />

            {CONFETTI.map((c, i) => (
              <span
                key={i}
                aria-hidden
                className="ty-confetti absolute left-1/2 top-1/2 h-2 w-2 rounded-[2px]"
                style={
                  {
                    backgroundColor: c.c,
                    animationDelay: `${0.75 + c.d}s`,
                    "--x": `${c.x}px`,
                    "--y": `${c.y}px`,
                    "--r": `${c.r}deg`,
                  } as CSSProperties
                }
              />
            ))}

            <div className="ty-pop relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 shadow-lg shadow-emerald-500/30">
              <svg viewBox="0 0 24 24" className="h-11 w-11" fill="none" aria-hidden>
                <path className="ty-check" d="M5.5 12.8l4.2 4.2 8.8-9.6" stroke="white" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
          </div>

          <div
            className="ty-fade-up mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700"
            style={delay(0.35)}
          >
            <span className="ty-dot h-2 w-2 rounded-full bg-emerald-500" />
            {badge ?? p.badge}
          </div>

          <h1 className="ty-fade-up mb-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl" style={delay(0.45)}>
            {title ?? p.title}{" "}
            <span className="ty-shine-text bg-gradient-to-r from-emerald-600 via-teal-400 to-emerald-600 bg-clip-text text-transparent">
              {highlight ?? p.highlight}
            </span>
          </h1>

          <p className="ty-fade-up mx-auto mb-9 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg" style={delay(0.55)}>
            {message ?? p.message}
          </p>

          {details && details.length > 0 && (
            <div className="ty-fade-up mx-auto mb-9 max-w-3xl rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 to-white p-6 text-left" style={delay(0.65)}>
              <p className="mb-4 text-center text-xs font-bold uppercase tracking-widest text-emerald-700">{detailsHeading}</p>
              <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                {details.map((d) => (
                  <div key={d.label} className="min-w-0">
                    <dt className="text-xs text-slate-500">{d.label}</dt>
                    <dd className="mt-0.5 break-words text-sm font-semibold text-slate-900 sm:text-base">{d.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          <div className="ty-fade-up mb-5 flex flex-wrap items-center justify-center gap-3" style={delay(0.75)}>
            <a
              href={`tel:${PHONE_TEL}`}
              className="group inline-flex items-center gap-2 rounded-xl bg-slate-900 px-7 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-slate-800 hover:shadow-xl active:translate-y-0"
            >
              <PhoneCall size={16} className="transition-transform duration-300 group-hover:rotate-12" />
              <span>{callLabel ?? `Call ${PHONE_DISPLAY}`}</span>
            </a>

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-7 py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-700 hover:shadow-xl hover:shadow-emerald-600/30 active:translate-y-0"
            >
              <MessageCircle size={16} className="transition-transform duration-300 group-hover:scale-110" />
              <span>{whatsappLabel}</span>
            </a>
          </div>

          <p className="ty-fade-up inline-flex items-center gap-1.5 text-xs text-slate-400" style={delay(0.85)}>
            <ShieldCheck size={14} className="text-emerald-500" />
            {trustNote ?? p.trustNote}
          </p>
        </div>

        <div className="ty-fade-up mt-12 flex flex-wrap items-center justify-center gap-6 border-t border-slate-200 pt-6 text-sm font-semibold" style={delay(0.95)}>
          <Link href={finalPrimary.href} className="group inline-flex items-center gap-1.5 text-primary hover:underline">
            <span>{finalPrimary.label}</span>
            <ArrowRight size={15} className="transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
          <Link href={secondaryLink.href} className="text-slate-500 transition-colors hover:text-slate-900">
            {secondaryLink.label}
          </Link>
        </div>
      </div>
    </section>
  );
}