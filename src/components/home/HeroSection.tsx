'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';

const QuickInquiry = dynamic(() => import('@/components/shared/QuickInquiry'), {
  ssr: false,
});

const slides = [
  {
    id: 0,
    title: "Master AI and Ace\nSmart Technologies",
    bullets: ["9000+ Programs Implemented", "Over 30 Tech Partners.", "10+ Years of Experience Worldwide"],
    btn1: "Explore Programs",
    btn1Link: "#our-programs",
    btn2: "Enroll Now",
    image: "/images/home/home-page-slide-1.webp",
  },
  {
    id: 1,
    title: "Pursue Cybersecurity\nToday, Secure the\nDigital Tomorrow",
    bullets: ["Certification Assistance", "Real-life Experience", "Over 25,000 Professionals Trained"],
    btn1: "Explore Cyber Security & Certificate",
    btn1Link: "#our-programs",
    btn2: "",
    statsNum: "",
    statsText: "",
    image: "/images/home/home-page-slide-2.webp",
  },
  {
    id: 2,
    title: "Upskilling Teams with\nNew-Era Skill Sets",
    bullets: ["500+ Enterprise Clients", "100% Flexible Learning Model", "Customized Learning Paths"],
    btn1: "Explore Programs",
    btn1Link: "#our-programs",
    btn2: "",
    statsNum: "",
    statsText: "",
    image: "/images/home/home-page-slide-4.webp",
  }
];

const styles = `
  @keyframes hero-rise { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; } }
  @keyframes hero-line { from { width: 0; } to { width: 4rem; } }
  @keyframes hero-spin { to { transform: rotate(360deg); } }
  @keyframes hero-float { 50% { transform: translateY(-10px); } }
  @keyframes hero-drift { 50% { transform: translate(40px, 30px) scale(1.1); } }
  @keyframes hero-progress { from { transform: scaleX(0); } to { transform: scaleX(1); } }
  .hero-rise { animation: hero-rise .6s cubic-bezier(.2,.7,.2,1) both; }
  .hero-line { width: 4rem; animation: hero-line .7s .2s ease-out both; }
  .hero-spin { animation: hero-spin 30s linear infinite; }
  .hero-float { animation: hero-float 4s ease-in-out infinite; }
  .hero-drift { animation: hero-drift 14s ease-in-out infinite; }
  .hero-progress { transform-origin: left; animation: hero-progress 8s linear forwards; }
  .hero-grid {
    background-image: linear-gradient(hsl(var(--primary) / .08) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary) / .08) 1px, transparent 1px);
    background-size: 44px 44px;
    -webkit-mask-image: radial-gradient(ellipse at 35% 40%, #000 10%, transparent 70%);
    mask-image: radial-gradient(ellipse at 35% 40%, #000 10%, transparent 70%);
  }
  .hero-shine { position: relative; overflow: hidden; }
  .hero-shine::after { content: ''; position: absolute; top: 0; bottom: 0; left: -60%; width: 40%; background: linear-gradient(90deg, transparent, hsl(var(--gold) / .6), transparent); transform: skewX(-20deg); transition: left .7s ease; }
  .hero-shine:hover::after { left: 130%; }
  @media (prefers-reduced-motion: reduce) {
    .hero-rise, .hero-line, .hero-spin, .hero-float, .hero-drift, .hero-progress { animation: none; }
    .hero-shine::after { display: none; }
  }
`;

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => setMounted(true), []);

  const slide = slides[current];
  const paused = hovered || focused || isModalOpen;
  const goTo = (index: number) => setCurrent((index + slides.length) % slides.length);

  const pauseHandlers = {
    onPointerEnter: (e: React.PointerEvent) => {
      if (e.pointerType === 'mouse') setHovered(true);
    },
    onPointerLeave: () => setHovered(false),
    onFocus: (e: React.FocusEvent) => setFocused(e.target.matches(':focus-visible')),
    onBlur: () => setFocused(false),
  };

  return (
    <>
      <style>{styles}</style>

      <div className="relative flex w-full flex-col overflow-hidden border-b border-gold/30 bg-background lg:h-[calc(100vh-76px)] lg:min-h-[620px] lg:max-h-[700px]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-gold/20" />
          <div className="hero-grid absolute inset-0" />
          <div className="hero-drift absolute -left-24 -top-32 h-96 w-96 rounded-full bg-gold/25 blur-3xl" />
          <div className="hero-drift absolute -bottom-40 right-1/3 h-[28rem] w-[28rem] rounded-full bg-primary/10 blur-3xl" style={{ animationDelay: '-7s' }} />
        </div>

        <div className="relative z-10 mx-auto h-full w-full max-w-[1440px] flex-grow px-4 sm:px-6 lg:px-12 xl:px-16">
          <div className="grid h-full w-full grid-cols-1 items-stretch lg:grid-cols-2 lg:gap-8">
            <div className="relative order-1 h-[260px] w-full sm:h-[400px] lg:order-2 lg:h-full">
              {slides.map((item, i) => (
                <Image
                  key={item.id}
                  src={item.image}
                  alt={i === current ? 'Mildain Trainings Professional Learner' : ''}
                  aria-hidden={i !== current}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 1024px) 100vw, 760px"
                  className={`origin-bottom object-contain object-bottom transition-all duration-700 motion-reduce:transition-none lg:scale-[1.4] ${
                    i === current ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0'
                  }`}
                />
              ))}

            </div>

            <div className="relative z-30 order-2 mx-auto flex h-full w-full max-w-2xl flex-col items-start justify-center px-2 pb-6 text-left sm:px-0 lg:order-1 lg:mx-0 lg:pb-12" {...pauseHandlers}>
              <div key={current} className="w-full">
                <h1 className="hero-rise mb-4 mt-2 text-[34px] sm:text-[48px] lg:mt-0 lg:whitespace-nowrap lg:text-[52px] xl:text-[64px] 2xl:text-[72px]">
                  <span className="whitespace-pre-line lg:whitespace-pre">{slide.title}</span>
                </h1>
                <span aria-hidden="true" className="hero-line mb-5 block h-1 rounded-full bg-gold" />

                <ul className="mb-6 flex w-full flex-col gap-2.5 sm:mb-8 sm:gap-3">
                  {slide.bullets.map((bullet, idx) => (
                    <li key={bullet} className="hero-rise flex items-center gap-2.5" style={{ animationDelay: `${0.12 + idx * 0.1}s` }}>
                      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0">
                        <circle cx="12" cy="12" r="11" fill="currentColor" className="text-gold" />
                        <path d="M7 12L10.5 15.5L17 8.5" stroke="hsl(var(--primary))" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <p className="mb-0 text-[19px] leading-snug text-foreground sm:text-[21px] lg:text-[22px] xl:text-[25px] 2xl:text-[26px]">{bullet}</p>
                    </li>
                  ))}
                </ul>

                <div className="hero-rise flex w-full flex-col items-center gap-3 sm:flex-row sm:gap-4" style={{ animationDelay: '0.45s' }}>
                  <Button asChild className="hero-shine bg-btn-gradient h-[48px] w-full rounded-full px-7 shadow-lg shadow-primary/25 sm:w-auto">
                    <Link href={slide.btn1Link}>{slide.btn1}</Link>
                  </Button>
                  {slide.btn2 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setIsModalOpen(true)}
                      className="h-[48px] w-full rounded-full border-2 border-gold bg-transparent px-7 text-primary transition hover:bg-gold hover:text-gold-foreground sm:w-auto"
                    >
                      {slide.btn2}
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-30 mb-4 flex justify-center gap-2 lg:absolute lg:inset-x-0 lg:bottom-3 lg:mb-0" {...pauseHandlers}>
          {slides.map((item, i) => (
            <button key={item.id} type="button" onClick={() => goTo(i)} aria-label={`Go to slide ${i + 1}`} aria-current={i === current ? 'true' : undefined} className="py-3">
              <span className={`block h-1.5 overflow-hidden rounded-full transition-all duration-500 ${i === current ? 'w-16 bg-primary/15' : 'w-6 bg-primary/25 hover:bg-gold'}`}>
                {i === current && (
                  <span
                    className="hero-progress block h-full bg-gold"
                    style={{ animationPlayState: paused ? 'paused' : 'running' }}
                    onAnimationEnd={() => goTo(current + 1)}
                  />
                )}
              </span>
            </button>
          ))}
        </div>
      </div>
      <div className="absolute bottom-0 left-0 right-0 z-20 h-[1px] bg-gradient-to-r from-transparent via-gold/50 to-transparent" />
      {isModalOpen && mounted && createPortal(
        <div
          className="fixed inset-0 z-[999999] flex items-start justify-center bg-white/15 p-4 pt-14 backdrop-blur-[2px] dark:bg-black/45 sm:items-center sm:pt-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="hero-rise w-full max-w-5xl">
            <QuickInquiry onClose={() => setIsModalOpen(false)} />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}