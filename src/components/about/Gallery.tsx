"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TouchEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X, Sparkles } from "lucide-react";
import { GALLERY_ITEMS, type GalleryItem } from "./gallery-data";

type GalleryProps = {
  items?: GalleryItem[];
  id?: string;
  eyebrow?: string;
  title?: string;
  description?: string;
};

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
      className="fixed inset-0 z-[999999] flex flex-col bg-slate-950/95 backdrop-blur-md"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex items-center justify-between px-4 py-3.5 sm:px-8">
        <p className="text-sm font-semibold tabular-nums text-white/70">
          <span className="text-white">{String(index + 1).padStart(2, "0")}</span> /{" "}
          {String(total).padStart(2, "0")}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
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
            className="absolute left-2 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:left-6"
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <div key={`${item.src}-${index}`} className="relative h-full w-full max-w-6xl">
          <Image
            src={item.src}
            alt={item.alt}
            fill
            sizes="100vw"
            className="object-contain"
            priority
          />
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next image"
            className="absolute right-2 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:right-6"
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      <div
        ref={thumbsRef}
        className="overflow-x-auto pb-5 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        <div className="mx-auto flex w-max gap-2.5 px-4">
          {items.map((t, i) => (
            <button
              key={`${t.src}-${i}`}
              type="button"
              data-active={i === index}
              onClick={() => onChange(i)}
              aria-label={`View image ${i + 1}`}
              aria-current={i === index}
              className={`relative h-12 w-[4.5rem] shrink-0 cursor-pointer overflow-hidden rounded-lg bg-slate-800 transition sm:h-14 sm:w-20 ${
                i === index ? "opacity-100 ring-2 ring-primary" : "opacity-45 hover:opacity-90"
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
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const lastFocused = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const slideIndexRef = useRef(0);
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const total = items.length;

  const loopItems = useMemo(() => {
    if (total <= 3) return items;
    return [...items, ...items.slice(0, 3)];
  }, [items, total]);

  const getStepWidth = useCallback(() => {
    const el = trackRef.current;
    if (!el) return 0;
    const firstCard = el.firstElementChild as HTMLElement | null;
    if (!firstCard) return 0;
    return firstCard.offsetWidth + 24;
  }, []);

  const moveToIndex = useCallback(
    (nextIdx: number) => {
      const el = trackRef.current;
      if (!el || total === 0) return;

      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }

      const step = getStepWidth();
      if (step <= 0) return;

      if (total <= 3) {
        const normalized = ((nextIdx % total) + total) % total;
        slideIndexRef.current = normalized;
        setActiveSlide(normalized);
        el.scrollTo({ left: normalized * step, behavior: "smooth" });
        return;
      }

      if (nextIdx < 0) {
        el.scrollTo({ left: total * step, behavior: "auto" });
        const target = total - 1;
        slideIndexRef.current = target;
        setActiveSlide(target);
        requestAnimationFrame(() => {
          el.scrollTo({ left: target * step, behavior: "smooth" });
        });
        return;
      }

      if (nextIdx >= total) {
        slideIndexRef.current = 0;
        setActiveSlide(0);
        el.scrollTo({ left: total * step, behavior: "smooth" });
        resetTimerRef.current = setTimeout(() => {
          if (trackRef.current) {
            trackRef.current.scrollTo({ left: 0, behavior: "auto" });
          }
        }, 550);
        return;
      }

      slideIndexRef.current = nextIdx;
      setActiveSlide(nextIdx);
      el.scrollTo({ left: nextIdx * step, behavior: "smooth" });
    },
    [getStepWidth, total]
  );

  useEffect(() => {
    if (total <= 1 || isPaused || openIndex !== null) return;

    const interval = setInterval(() => {
      moveToIndex(slideIndexRef.current + 1);
    }, 2000);

    return () => clearInterval(interval);
  }, [total, isPaused, openIndex, moveToIndex]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleManualScroll = () => {
    const el = trackRef.current;
    if (!el || total === 0) return;
    const step = getStepWidth();
    if (step <= 0) return;
    const rawIndex = Math.round(el.scrollLeft / step);
    const normalized = ((rawIndex % total) + total) % total;
    slideIndexRef.current = normalized;
    setActiveSlide(normalized);
  };

  const openAt = (i: number) => {
    lastFocused.current = document.activeElement as HTMLElement | null;
    setOpenIndex(i % total);
  };

  const close = useCallback(() => {
    setOpenIndex(null);
    requestAnimationFrame(() => lastFocused.current?.focus());
  }, []);

  return (
    <section
      id={id}
      className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-slate-50/80 py-16 sm:py-24 border-y border-slate-200/70"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-28 left-1/2 h-72 w-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-primary">
              <Sparkles size={13} />
              <span>{eyebrow}</span>
            </div>
            <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              {description}
            </p>
          </div>

          <div className="flex items-center gap-3 self-start lg:self-end">
            <span className="text-xs font-bold tabular-nums text-slate-500 mr-1">
              {String(activeSlide + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={() => moveToIndex(slideIndexRef.current - 1)}
              aria-label="Previous image"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              onClick={() => moveToIndex(slideIndexRef.current + 1)}
              aria-label="Next image"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          <div
            ref={trackRef}
            onScroll={handleManualScroll}
            className="grid grid-flow-col auto-cols-[88%] sm:auto-cols-[calc(50%-0.75rem)] lg:auto-cols-[calc(33.333%-1rem)] gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {loopItems.map((item, i) => (
              <button
                key={`${item.src}-${i}`}
                type="button"
                onClick={() => openAt(i)}
                aria-label={`View gallery image ${(i % total) + 1}`}
                className="group snap-start relative overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-100 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 88vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </button>
            ))}
          </div>

          {total > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {items.map((item, i) => (
                <button
                  key={`dot-${item.src}-${i}`}
                  type="button"
                  onClick={() => moveToIndex(i)}
                  aria-label={`Go to image ${i + 1}`}
                  className={`h-2.5 cursor-pointer rounded-full transition-all duration-300 ${
                    activeSlide === i
                      ? "w-8 bg-btn-gradient"
                      : "w-2.5 bg-slate-300 hover:bg-primary/50"
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {openIndex !== null && items[openIndex] && (
        <Lightbox items={items} index={openIndex} onClose={close} onChange={setOpenIndex} />
      )}
    </section>
  );
}