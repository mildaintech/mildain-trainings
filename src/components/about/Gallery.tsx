"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties, TouchEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { GALLERY_ITEMS, type GalleryItem } from "./gallery-data";

const ALL = "All";

const SPANS = [
  "col-span-2 row-span-2",
  "",
  "",
  "row-span-2",
  "",
  "col-span-2",
  "",
  "",
  "row-span-2",
  "",
];

type GalleryProps = {
  items?: GalleryItem[];
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
};

function useInView<T extends HTMLElement>() {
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
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return [ref, seen] as const;
}

type LightboxProps = {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onChange: (next: number) => void;
};

function Lightbox({ items, index, onClose, onChange }: LightboxProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const touchX = useRef<number | null>(null);
  const item = items[index];
  const total = items.length;

  const go = useCallback(
    (step: number) => onChange((index + step + total) % total),
    [index, total, onChange]
  );

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button");
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  useEffect(() => {
    const active = thumbsRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    active?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [index]);

  const onTouchStart = (e: TouchEvent) => {
    touchX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: TouchEvent) => {
    if (touchX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(delta) > 50) go(delta < 0 ? 1 : -1);
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Image gallery"
      className="gy-fade fixed inset-0 z-[99999] flex flex-col bg-slate-950/95 backdrop-blur-sm"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex items-center justify-between px-4 py-3 sm:px-6">
        <p className="text-sm font-medium tabular-nums text-white/60">
          <span className="text-white">{index + 1}</span> / {total}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          <X size={20} />
        </button>
      </div>

      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-20"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        {total > 1 && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Previous image"
            className="absolute left-2 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:left-6"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <div key={`${item.src}-${index}`} className="gy-zoom relative h-full w-full max-w-6xl">
          <Image src={item.src} alt={item.alt} fill sizes="100vw" className="object-contain" priority />
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next image"
            className="absolute right-2 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:right-6"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      <div className="px-4 pb-2 pt-4 text-center sm:px-6">
        <span className="inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          {item.category}
        </span>
        <h3 className="mt-2 text-base font-semibold text-white sm:text-lg">{item.title}</h3>
      </div>

      <div ref={thumbsRef} className="gy-hide-scroll overflow-x-auto pb-4 pt-2">
        <div className="mx-auto flex w-max gap-2 px-4">
          {items.map((t, i) => (
            <button
              key={`${t.src}-${i}`}
              type="button"
              data-active={i === index}
              onClick={() => onChange(i)}
              aria-label={`View ${t.title}`}
              aria-current={i === index}
              className={`relative h-12 w-[4.5rem] shrink-0 cursor-pointer overflow-hidden rounded-lg bg-slate-800 transition sm:h-14 sm:w-20 ${
                i === index ? "opacity-100 ring-2 ring-emerald-400" : "opacity-50 hover:opacity-90"
              }`}
            >
              <Image src={t.src} alt="" fill sizes="80px" className="object-cover" />
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function Gallery({
  items = GALLERY_ITEMS,
  id = "gallery",
  eyebrow = "Our Gallery",
  title = "Training in Action",
  description = "A look at the classrooms, workshops and live sessions where our trainers work with students and professionals every day.",
}: GalleryProps) {
  const [category, setCategory] = useState(ALL);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const lastFocused = useRef<HTMLElement | null>(null);
  const [headerRef, headerSeen] = useInView<HTMLDivElement>();
  const [gridRef, gridSeen] = useInView<HTMLDivElement>();

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return [ALL, ...unique];
  }, [items]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { [ALL]: items.length };
    items.forEach((i) => {
      map[i.category] = (map[i.category] ?? 0) + 1;
    });
    return map;
  }, [items]);

  const filtered = useMemo(
    () => (category === ALL ? items : items.filter((i) => i.category === category)),
    [items, category]
  );

  const openAt = (i: number) => {
    lastFocused.current = document.activeElement as HTMLElement | null;
    setOpenIndex(i);
  };

  const close = useCallback(() => {
    setOpenIndex(null);
    requestAnimationFrame(() => lastFocused.current?.focus());
  }, []);

  return (
    <section id={id} className="relative overflow-hidden bg-white py-20 sm:py-28">
      <style>{`
        @keyframes gy-rise { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes gy-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes gy-zoom { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: scale(1); } }
        @keyframes gy-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(.7); } }

        .gy-reveal, .gy-tile { opacity: 0; }
        .gy-visible .gy-reveal { animation: gy-rise .7s cubic-bezier(.2,.8,.2,1) both; animation-delay: var(--d, 0ms); }
        .gy-visible .gy-tile { animation: gy-rise .65s cubic-bezier(.2,.8,.2,1) both; animation-delay: var(--d, 0ms); }
        .gy-fade { animation: gy-fade .25s ease-out both; }
        .gy-zoom { animation: gy-zoom .3s cubic-bezier(.2,.8,.2,1) both; }
        .gy-dot { animation: gy-dot 1.6s ease-in-out infinite; }
        .gy-hide-scroll { scrollbar-width: none; }
        .gy-hide-scroll::-webkit-scrollbar { display: none; }

        @media (prefers-reduced-motion: reduce) {
          .gy-reveal, .gy-tile { opacity: 1; animation: none !important; }
          .gy-fade, .gy-zoom, .gy-dot { animation: none !important; }
        }
      `}</style>

      <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 h-72 w-[40rem] -translate-x-1/2 rounded-full bg-emerald-100/60 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div ref={headerRef} className={`mx-auto max-w-2xl text-center ${headerSeen ? "gy-visible" : ""}`}>
          <div className="gy-reveal mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700">
            <span className="gy-dot h-2 w-2 rounded-full bg-emerald-500" />
            {eyebrow}
          </div>
          <h2
            className="gy-reveal text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl"
            style={{ "--d": "80ms" } as CSSProperties}
          >
            {title}
          </h2>
          <p
            className="gy-reveal mt-4 text-sm leading-relaxed text-slate-600 sm:text-base"
            style={{ "--d": "160ms" } as CSSProperties}
          >
            {description}
          </p>
        </div>

        {categories.length > 2 && (
          <div
            className={`gy-hide-scroll -mx-4 mt-10 overflow-x-auto px-4 sm:mx-0 sm:px-0 ${headerSeen ? "gy-visible" : ""}`}
          >
            <div
              role="group"
              aria-label="Filter gallery by category"
              className="gy-reveal mx-auto flex w-max gap-2 sm:w-auto sm:flex-wrap sm:justify-center"
              style={{ "--d": "240ms" } as CSSProperties}
            >
              {categories.map((c) => {
                const active = c === category;
                return (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(c)}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                      active
                        ? "bg-slate-900 text-white shadow-md"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                    }`}
                  >
                    {c}
                    <span
                      className={`rounded-full px-1.5 text-xs tabular-nums ${
                        active ? "bg-white/20 text-white" : "bg-white text-slate-500"
                      }`}
                    >
                      {counts[c]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div
          ref={gridRef}
          className={`mt-10 grid auto-rows-[150px] grid-flow-dense grid-cols-2 gap-3 sm:auto-rows-[190px] sm:grid-cols-3 sm:gap-4 lg:auto-rows-[220px] lg:grid-cols-4 ${
            gridSeen ? "gy-visible" : ""
          }`}
        >
          {filtered.map((item, i) => (
            <button
              key={`${category}-${item.src}-${i}`}
              type="button"
              onClick={() => openAt(i)}
              aria-label={`Open ${item.title}`}
              className={`gy-tile group relative cursor-pointer overflow-hidden rounded-2xl bg-slate-200 text-left shadow-sm transition-shadow duration-500 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 ${
                SPANS[i % SPANS.length]
              }`}
              style={{ "--d": `${Math.min(i, 11) * 70}ms` } as CSSProperties}
            >
              <Image
                src={item.src}
                alt={item.alt}
                fill
                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100 [@media(hover:none)]:opacity-100" />

              <div className="absolute inset-x-0 bottom-0 translate-y-3 p-4 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
                <span className="mb-1.5 inline-block rounded-full bg-emerald-500/90 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {item.category}
                </span>
                <p className="text-sm font-semibold leading-snug text-white sm:text-base">{item.title}</p>
              </div>

              <span className="absolute right-3 top-3 flex h-9 w-9 scale-75 items-center justify-center rounded-full bg-white/90 text-slate-900 opacity-0 shadow-md transition-all duration-300 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100 [@media(hover:none)]:hidden">
                <Maximize2 size={16} />
              </span>
            </button>
          ))}
        </div>
      </div>

      {openIndex !== null && filtered[openIndex] && (
        <Lightbox items={filtered} index={openIndex} onClose={close} onChange={setOpenIndex} />
      )}
    </section>
  );
}