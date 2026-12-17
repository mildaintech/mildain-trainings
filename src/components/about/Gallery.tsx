"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TouchEvent } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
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

const PAGE_SIZE = 10;

const roundButton =
  "flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

function tileClass(i: number, count: number) {
  const remainder = count % 5;
  const pos = i % 5;

  if (i < count - remainder) {
    if (pos !== 0) return "";
    return `col-span-2 row-span-2 ${Math.floor(i / 5) % 2 === 1 ? "md:col-start-3" : ""}`;
  }
  if (remainder === 1) return "col-span-2 row-span-2 md:col-span-4";
  if (remainder === 2) return "md:col-span-2 md:row-span-2";
  if (remainder === 3 && pos === 0) return "col-span-2";
  return "";
}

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
      className="fixed inset-0 z-[999999] flex flex-col bg-primary/95 backdrop-blur-md"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3.5 sm:px-8">
        <p className="truncate text-sm font-semibold text-white/90">{item.alt}</p>
        <div className="flex shrink-0 items-center gap-4">
          <span className="text-sm tabular-nums text-white/60">
            {index + 1} / {total}
          </span>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close gallery" className={roundButton}>
            <X size={20} />
          </button>
        </div>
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
            className={`absolute left-2 z-10 sm:left-6 ${roundButton}`}
          >
            <ChevronLeft size={22} />
          </button>
        )}

        <div key={`${item.src}-${index}`} className="relative h-full w-full max-w-6xl">
          <Image src={item.src} alt={item.alt} fill sizes="100vw" className="object-contain" priority />
        </div>

        {total > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Next image"
            className={`absolute right-2 z-10 sm:right-6 ${roundButton}`}
          >
            <ChevronRight size={22} />
          </button>
        )}
      </div>

      <div ref={thumbsRef} className="overflow-x-auto pb-5 pt-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="mx-auto flex w-max gap-2.5 px-4">
          {items.map((t, i) => (
            <button
              key={`${t.src}-${i}`}
              type="button"
              data-active={i === index}
              onClick={() => onChange(i)}
              aria-label={`View image ${i + 1}`}
              aria-current={i === index}
              className={`relative h-12 w-[4.5rem] shrink-0 cursor-pointer overflow-hidden rounded-lg bg-secondary transition sm:h-14 sm:w-20 ${
                i === index ? "opacity-100 ring-2 ring-white" : "opacity-45 hover:opacity-90"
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
  const [limit, setLimit] = useState(PAGE_SIZE);
  const lastFocused = useRef<HTMLElement | null>(null);
  const shown = items.slice(0, limit);

  const openAt = (i: number) => {
    lastFocused.current = document.activeElement as HTMLElement | null;
    setOpenIndex(i);
  };

  const close = useCallback(() => {
    setOpenIndex(null);
    requestAnimationFrame(() => lastFocused.current?.focus());
  }, []);

  return (
    <section id={id} className="bg-gradient-to-b from-background via-muted to-background py-8 sm:py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border bg-muted px-3.5 py-1 text-xs font-semibold text-primary">
            <span className="h-2 w-2 rounded-full bg-muted-foreground" />
            {eyebrow}
          </span>
          <h2>{title}</h2>
          <p className="mt-4 text-sm leading-relaxed sm:text-base">{description}</p>
        </div>

        <div className="grid grid-flow-row-dense auto-rows-[140px] grid-cols-2 gap-3 sm:auto-rows-[180px] sm:gap-4 md:grid-cols-4 lg:auto-rows-[210px]">
          {shown.map((item, i) => {
            const span = tileClass(i, shown.length);
            const big = span.includes("row-span-2");
            return (
              <button
                key={`${item.src}-${i}`}
                type="button"
                onClick={() => openAt(i)}
                aria-label={`View gallery image ${i + 1}: ${item.alt}`}
                className={`group relative cursor-pointer overflow-hidden rounded-[var(--radius)] bg-muted shadow-sm transition-shadow hover:shadow-xl hover:shadow-primary/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${span}`}
              >
                <Image
                  src={item.src}
                  alt={item.alt}
                  fill
                  sizes={big ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-110 motion-reduce:transform-none"
                />
                <span
                  aria-hidden
                  className="absolute inset-0 flex items-end justify-end bg-gradient-to-t from-primary/70 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-card text-primary shadow-md">
                    <Maximize2 size={16} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {items.length > limit && (
          <div className="mt-8 flex justify-center">
            <Button type="button" className="text-sm" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
              Show more photos
            </Button>
          </div>
        )}
      </div>

      {openIndex !== null && items[openIndex] && (
        <Lightbox items={items} index={openIndex} onClose={close} onChange={setOpenIndex} />
      )}
    </section>
  );
}