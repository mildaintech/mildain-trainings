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
    bullets: [
      "9000+ Programs Implemented",
      "Over 30 Tech Partners.",
      "10+ Years of Experience Worldwide"
    ],
    btn1: "Explore Programs",
    btn1Link: "#our-programs",
    btn2: "Enroll Now",
    statsNum: "150+",
    statsText: "Courses",
    image: "/images/home/home-page-slide-1.webp",
  },
  {
    id: 1,
    title: "Pursue Cybersecurity Today, Secure the \n Digital Tomorrow",
    bullets: [
      "Certification Assistance",
      "Real-life Experience",
      "Over 25,000 Professionals Trained"
    ],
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
    bullets: [
      "500+ Enterprise Clients",
      "100% Flexible Learning Model",
      "Customized Learning Paths"
    ],
    btn1: "Explore Programs",
    btn1Link: "#our-programs",
    btn2: "",
    statsNum: "",
    statsText: "",
    image: "/images/home/home-page-slide-4.webp",
  }
];

export default function HeroSection() {
  const [current, setCurrent] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const timer = setInterval(() => {
      setCurrent((prev) => (prev === slides.length - 1 ? 0 : prev + 1));
    }, 8000);

    return () => clearInterval(timer);
  }, []);

  const handleDotClick = (index: number) => {
    if (index === current) return;
    setCurrent(index);
  };

  return (
    <>
      <div className="relative w-full h-auto lg:h-[calc(100vh-76px)] lg:min-h-[480px] lg:max-h-[600px] bg-background lg:bg-gradient-to-r lg:from-primary/10 lg:via-primary/5 lg:to-background overflow-hidden flex flex-col">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-primary/10 to-transparent lg:hidden pointer-events-none"></div>
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 relative z-10 h-full flex-grow">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-8 items-stretch h-full w-full transition-opacity duration-300 ease-in-out opacity-100">
            <div className="relative flex justify-center lg:justify-end items-end w-full h-full min-h-[280px] sm:min-h-[450px] lg:min-h-full order-1 lg:order-2 pt-0 lg:pt-0">
              <div className="relative w-full h-full z-10 flex justify-center lg:justify-end items-end">
                <Image
                  src={slides[current].image}
                  alt="Mildain Trainings Professional Learner"
                  width={640}
                  height={540}
                  priority={current === 0}
                  fetchPriority={current === 0 ? 'high' : 'auto'}
                  sizes="(max-width: 640px) 380px, (max-width: 1024px) 640px, 640px"
                  className="w-full h-[280px] sm:h-[420px] lg:h-full object-contain object-bottom lg:scale-[1.12] xl:scale-[1.20] origin-bottom transition-transform duration-500"
                />
                <div className="absolute -bottom-4 left-0 w-full h-32 bg-gradient-to-t from-background via-background/80 to-transparent lg:hidden pointer-events-none z-20"></div>
              </div>
            </div>

            <div className="flex flex-col justify-center items-start text-left w-full max-w-2xl mx-auto lg:mx-0 order-2 lg:order-1 relative z-30 pb-10 lg:pb-0 px-2 sm:px-0 h-full lg:-translate-y-2">
              <h1 className="mb-4 sm:mb-6 mt-2 lg:mt-0">
                <span className="whitespace-pre-line">
                  {slides[current].title}
                </span>
              </h1>
              <ul className="flex flex-col gap-2.5 sm:gap-3 mb-6 sm:mb-8 w-full">
                {slides[current].bullets.map((bullet, idx) => (
                  <li
                    key={idx}
                    className="flex items-center gap-2.5"
                  >
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <circle
                        cx="12"
                        cy="12"
                        r="11"
                        fill="currentColor"
                        className="text-primary"
                      />
                      <path
                        d="M7 12L10.5 15.5L17 8.5"
                        stroke="#ffffff"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>

                    <p className="mb-0 leading-none">
                      {bullet}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full">
                <Button
                  asChild
                  className="px-6 h-[44px] sm:h-[48px] rounded-radius w-full sm:w-auto"
                >
                  <Link href={slides[current].btn1Link}>
                    {slides[current].btn1}
                  </Link>
                </Button>

                {slides[current].btn2 && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsModalOpen(true)}
                    className="px-6 h-[44px] sm:h-[48px] rounded-radius w-full sm:w-auto"
                  >
                    {slides[current].btn2}
                  </Button>
                )}
              </div>
              <div className="flex lg:hidden items-center gap-1 mt-5 w-full justify-center sm:justify-start">
                {slides.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleDotClick(index)}
                    className="p-2 flex items-center justify-center"
                    aria-label={`Go to slide ${index + 1}`}
                    aria-current={current === index ? 'true' : undefined}
                  >
                    <span
                      className={`block h-2 w-2 rounded-full transition-all duration-300 ${
                        current === index
                          ? 'bg-primary'
                          : 'bg-primary/30 hover:bg-primary/60'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="hidden lg:flex absolute bottom-5 left-1/2 transform -translate-x-1/2 items-center gap-1 z-30">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleDotClick(index)}
              className="p-2 flex items-center justify-center"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={current === index ? 'true' : undefined}
            >
              <span
                className={`block h-2 w-2 rounded-full transition-all duration-300 ${
                  current === index
                    ? 'bg-primary'
                    : 'bg-primary/30 hover:bg-primary/60'
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      {isModalOpen && mounted && createPortal(
        <div
 className="fixed inset-0 z-[999999] flex items-start justify-center pt-14 sm:items-center sm:pt-4 justify-center bg-white/15 dark:bg-white/15 dark:bg-black/20 backdrop-blur-[3px] p-4"
          onClick={() => setIsModalOpen(false)}
        >
 <div onClick={(e) => e.stopPropagation()} className="w-full max-w-5xl">
            <QuickInquiry onClose={() => setIsModalOpen(false)} />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
