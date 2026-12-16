'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';

const QuickInquiry = dynamic(() => import('@/components/shared/QuickInquiry'), {
  ssr: false,
});

export default function CommitmentSection() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <section className="py-10 md:py-15 bg-background overflow-hidden">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start mb-8 lg:mb-12">
            <div className="lg:col-span-5 space-y-6">
              <div className="relative w-max border-l-[3px] border-primary pl-4 pr-3 py-1 text-primary font-bold tracking-widest uppercase text-[16px] overflow-hidden group cursor-default">
                <div className="absolute inset-0 bg-primary/10 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out z-0"></div>
                <span className="relative z-10 transition-colors duration-300">
                  Our Core Purpose
                </span>
              </div>
              <h2>
                Inclusive Environment<br />
                Supporting Diverse<br />
                Talent
              </h2>
            </div>
            
            <div className="lg:col-span-7 lg:pt-14">
              <p className="w-full lg:w-11/12">
                The concept of 'diversity breeds innovation' is central to our standards. Our training initiatives lift the obstacles and create equal opportunities for professionals and leaders globally.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start">
            
            <div className="lg:col-span-5 relative w-full h-[320px] sm:h-[450px] lg:h-[500px]">
              <Image
                src="/images/home/our-core-purpose.webp"
                alt="Students learning together"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover rounded-xl shadow-lg"
              />
            </div>

            <div className="lg:col-span-7 flex flex-col w-full">
              
              <div className="grid grid-cols-2 border-y border-border py-6 lg:py-8">
                <div className="flex flex-col pr-4 lg:pr-6">
                  <span className="text-[48px] lg:text-[64px] font-extrabold text-primary leading-none mb-3">
                    100%
                  </span>
                  <h5>
                    Flexible Lesson <br />Plans
                  </h5>
                </div>
                
                <div className="flex flex-col pl-6 lg:pl-10 border-l border-border">
                  <span className="text-[48px] lg:text-[64px] font-extrabold text-primary leading-none mb-3">
                    25K+
                  </span>
                  <h5>
                    Trainings <br />Delivered
                  </h5>
                </div>
              </div>

              <p className="my-6">
                Make the most out of our training options, which include online, offline, and fly-me-a-trainer. Enjoy full assistance in the preparation for certification and post-training revisions.
              </p>
              <div className="flex items-center gap-4 sm:gap-6 mb-2">
                <div className="flex items-center justify-center">
                  <img
                    src="/images/home/partner/isaca.png"
                    alt="ISACA Partner"
                    loading="lazy"
                    decoding="async"
                    className="block w-[120px] sm:w-[150px] h-[65px] sm:h-[75px] object-contain mix-blend-multiply"
                  />
                </div>
                <div className="flex items-center justify-center">
                  <img
                    src="/images/home/partner/comptia.png"
                    alt="CompTIA Partner"
                    loading="lazy"
                    decoding="async"
                    className="block w-[150px] sm:w-[170px] h-[65px] sm:h-[75px] object-contain mix-blend-multiply"
                  />
                </div>
              </div>
              <div>
                <Button 
                  onClick={() => setIsModalOpen(true)}
                  className="px-8 h-[52px] sm:h-[56px] rounded-md transition-all cursor-pointer w-full sm:w-auto font-bold tracking-wide"
                >
                  Begin Your Journey
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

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
