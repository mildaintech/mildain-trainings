"use client";

import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";

import { Button } from "@/components/ui/button";

export type Leader = {
  name: string;
  role: string;
  company: string;
  bio: string[];
  badge?: { value: string; label: string };
  image: string;
  linkedin: string;
};

export const LEADERS: Leader[] = [
  {
    name: "Aman Sharma",
    role: "Founder and CEO",
    company: "Mildain Trainings",
    bio: [
      "Aman Sharma built Mildain Trainings on a simple observation: organizations were investing in technology faster than they were investing in the people who run it. Drawing on 15 years of upskilling and digital initiatives for government bodies, semi-government organizations, and private enterprises, he set out to close that gap with practical, industry-aligned IT training.",
      "With postgraduate degrees in Management and English, he combined business strategy with communication excellence to shape Mildain's vision. Conversations with global leaders, senior defense personnel, and CEOs across Singapore, Thailand, Europe, and Dubai showed him what working professionals and enterprises truly need from training.",
      "Today, a team of dedicated professionals reports to him, turning that vision into programs grounded in business goals. Together, they ensure every learner and workforce gets strong, measurable results.",
    ],
    image: "/images/founder/aman-sharma.webp",
    linkedin: "https://www.linkedin.com/in/aman-k-sharma-2a0444b/",
  },
  // {
  //   name: "Gaurav Khajuria",
  //   role: "Co-Partner and Operations Head",
  //   company: "Mildain Trainings",
  //   bio: [
  //     "He leads operations end-to-end, from licensing and compliance to project delivery. He holds a BA LLB from Panjab University, and his legal training shapes how he handles regulation, accountability, and detail.",
  //     "He works with PSUs and government bodies on large-scale training projects. He regularly engages with senior defence officers, administrators, and ministers, turning complex requirements into dependable, long-term partnerships. Frequent travel across India keeps him close to every project and stakeholder.",
  //     "Gaurav leads with a hands-on approach and a strong sense of ownership. He is building an operations team that is close-knit and accountable, working together for the long-term growth of Mildain.",
  //   ],
  //   image: "/images/founder/gaurav-sharma.webp",
  //   linkedin: "https://www.linkedin.com/in/gaurav-khajuria-6b4ab9115/",
  // },
];

type LeadershipProps = {
  leaders?: Leader[];
  id?: string;
  eyebrow?: string;
  title?: string;
  highlight?: string;
  description?: string;
};

const AUTO_SLIDE_MS = 6000;

const delay = (ms: number): CSSProperties => ({ "--d": `${ms}ms` } as CSSProperties);

function useInView<T extends HTMLElement>(threshold = 0.15) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return [ref, seen] as const;
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

function LeaderSlide({ leader, active, priority }: { leader: Leader; active: boolean; priority: boolean }) {
  const [failed, setFailed] = useState(false);

  return (
    <article
      aria-hidden={!active}
      className={`group grid w-full shrink-0 items-center gap-10 px-4 py-10 transition-opacity duration-700 motion-reduce:transition-none sm:px-8 lg:grid-cols-12 lg:gap-16 ${
        active ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="lg:col-span-5">
        <div className="relative mx-auto w-full max-w-xs p-4 sm:max-w-sm">
          <span
            aria-hidden
            className="absolute left-0 top-0 h-20 w-20 rounded-tl-3xl border-l-4 border-t-4 border-primary transition-all duration-500 group-hover:h-32 group-hover:w-32"
          />
          <span
            aria-hidden
            className="absolute bottom-0 right-0 h-20 w-20 rounded-br-3xl border-b-4 border-r-4 border-muted-foreground transition-all duration-500 group-hover:h-32 group-hover:w-32"
          />

          <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-muted shadow-2xl shadow-primary/25">
            {failed ? (
              <div className="bg-btn-gradient flex h-full w-full items-center justify-center">
                <span className="text-7xl font-bold tracking-tight text-primary-foreground/90">
                  {initialsOf(leader.name)}
                </span>
              </div>
            ) : (
              <Image
                src={leader.image}
                alt={`${leader.name}, ${leader.role} at ${leader.company}`}
                fill
                priority={priority}
                loading={priority ? undefined : "eager"}
                sizes="(min-width: 640px) 352px, 288px"
                className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                onError={() => setFailed(true)}
              />
            )}
          </div>
        </div>
      </div>

      <div className="lg:col-span-7">
        <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">{leader.role}</p>

        <h3>{leader.name}</h3>
        <p className="mt-2 text-sm font-semibold text-muted-foreground">
          {leader.role}, {leader.company}
        </p>

        <div className="mt-5 space-y-3">
          {leader.bio.map((p, i) => (
            <p key={i} className="text-sm leading-relaxed sm:text-[15px]">
              {p}
            </p>
          ))}
        </div>

        <div className="mt-7">
          <Button asChild className="text-sm">
            <a
              href={leader.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={active ? 0 : -1}
              aria-label={`${leader.name} on LinkedIn`}
            >
              <LinkedInIcon />
              Connect on LinkedIn
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}

export default function Leadership({
  leaders = LEADERS,
  id = "leadership",
  eyebrow = "Leadership",
  title = "Meet the Leadership Behind",
  highlight = "Mildain Trainings",
  description = "The visionaries driving Mildain Trainings forward through strategic leadership, industry expertise, and a commitment to empowering people and organizations.",
}: LeadershipProps) {
  const [headRef, headSeen] = useInView<HTMLDivElement>(0.2);
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = leaders.length;

  const goTo = (index: number) => setCurrent(((index % count) + count) % count);

  useEffect(() => {
    if (paused || count < 2) return;

    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % count);
    }, AUTO_SLIDE_MS);

    return () => clearInterval(timer);
  }, [paused, count, current]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 50) goTo(current + (delta < 0 ? 1 : -1));
  };

  return (
    <section id={id} className="relative overflow-hidden bg-gradient-to-b from-background via-muted to-background py-8 sm:py-12">
      <style>{`
        @keyframes tm-rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes tm-shine { from { background-position: 0% 50%; } to { background-position: 200% 50%; } }
        @keyframes tm-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(.7); } }
        @keyframes tm-float { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(16px, -22px); } }

        .tm-head { opacity: 0; }
        .tm-in-head .tm-head { animation: tm-rise .75s cubic-bezier(.2,.8,.2,1) both; animation-delay: var(--d, 0ms); }
        .tm-shine { background-size: 200% auto; animation: tm-shine 5s linear infinite; }
        .tm-dot { animation: tm-dot 1.6s ease-in-out infinite; }
        .tm-float { animation: tm-float 10s ease-in-out infinite; }

        @media (prefers-reduced-motion: reduce) {
          .tm-head { opacity: 1; animation: none !important; }
          .tm-shine, .tm-dot, .tm-float { animation: none !important; }
        }
      `}</style>

      <div aria-hidden className="tm-float pointer-events-none absolute -left-32 top-24 h-80 w-80 rounded-full bg-muted-foreground/10 blur-3xl" />
      <div
        aria-hidden
        className="tm-float pointer-events-none absolute -right-32 bottom-24 h-80 w-80 rounded-full bg-secondary/10 blur-3xl"
        style={{ animationDelay: "-5s" }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div ref={headRef} className={`mx-auto max-w-3xl text-center ${headSeen ? "tm-in-head" : ""}`}>
          <div
            className="tm-head mb-4 inline-flex items-center gap-2 rounded-full border bg-muted px-3.5 py-1 text-xs font-semibold text-primary"
            style={delay(0)}
          >
            <span className="tm-dot h-2 w-2 rounded-full bg-muted-foreground" />
            {eyebrow}
          </div>
          <h2 className="tm-head" style={delay(90)}>
            {title}{" "}
            <span className="tm-shine bg-gradient-to-r from-primary via-muted-foreground to-primary bg-clip-text text-transparent">
              {highlight}
            </span>
          </h2>
          <p className="tm-head mt-4" style={delay(180)}>
            {description}
          </p>
        </div>

        <div
          className="mt-10 sm:mt-14"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
        >
          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
              style={{ transform: `translateX(-${current * 100}%)` }}
            >
              {leaders.map((leader, i) => (
                <LeaderSlide key={leader.name} leader={leader} active={i === current} priority={i === 0} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}