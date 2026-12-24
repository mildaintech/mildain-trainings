'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function AutoScrollBlogsSection({
  children,
  intervalMs = 3200,
}: {
  children: React.ReactNode;
  intervalMs?: number;
}) {
  const sliderRef = useRef<HTMLDivElement | null>(null);
  const [paused, setPaused] = useState(false);

  const getStep = () => {
    const el = sliderRef.current;
    if (!el) return 360;
    const firstCard = el.firstElementChild as HTMLElement | null;
    return firstCard ? firstCard.getBoundingClientRect().width + 24 : 360;
  };

  const handleNext = () => {
    const el = sliderRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 8) return;
    const step = getStep();
    if (el.scrollLeft + step >= maxScroll - 4) {
      el.scrollTo({ left: 0, behavior: 'smooth' });
    } else {
      el.scrollBy({ left: step, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    const el = sliderRef.current;
    if (!el) return;
    const step = getStep();
    if (el.scrollLeft <= 4) {
      const maxScroll = el.scrollWidth - el.clientWidth;
      el.scrollTo({ left: Math.max(0, maxScroll), behavior: 'smooth' });
    } else {
      el.scrollBy({ left: -step, behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      handleNext();
    }, intervalMs);
    return () => clearInterval(timer);
  }, [paused, intervalMs]);

  return (
    <div
      className="relative w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="flex items-center justify-end gap-2 mb-4">
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous articles"
          className="w-8 h-8 rounded-full border border-slate-300 bg-white text-slate-700 flex items-center justify-center hover:border-primary hover:text-primary transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next articles"
          className="w-8 h-8 rounded-full border border-slate-300 bg-white text-slate-700 flex items-center justify-center hover:border-primary hover:text-primary transition-colors cursor-pointer"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div
        ref={sliderRef}
        className="flex flex-nowrap gap-6 overflow-x-auto scroll-smooth pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&>*]:shrink-0 [&>*]:w-[88%] sm:[&>*]:w-[calc(50%-12px)] lg:[&>*]:w-[calc(33.333%-16px)]"
      >
        {children}
      </div>
    </div>
  );
}
