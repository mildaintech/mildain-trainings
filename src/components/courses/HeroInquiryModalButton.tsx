'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { createPortal } from 'react-dom';
import { Button } from '@/components/ui/button';

const QuickInquiry = dynamic(() => import('@/components/shared/QuickInquiry'), {
  ssr: false,
});

interface HeroInquiryModalButtonProps {
  label: string;
  styleType?: string;
  className: string;
  courseName?: string;
}

export default function HeroInquiryModalButton({
  label,
  styleType,
  className,
  courseName = '',
}: HeroInquiryModalButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsModalOpen(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isModalOpen]);

  return (
    <>
      <Button
        type="button"
        onClick={() => setIsModalOpen(true)}
        variant={styleType === 'outline' ? 'outline' : 'default'}
        className={className}
      >
        {label}
      </Button>

      {isModalOpen &&
        mounted &&
        createPortal(
          <div
 className="fixed inset-0 z-[999999] flex items-start justify-center pt-14 sm:items-center sm:pt-4 justify-center bg-white/15 dark:bg-white/15 dark:bg-black/20 backdrop-blur-[3px] p-4 overflow-y-auto"
            onClick={() => setIsModalOpen(false)}
          >
 <div onClick={(e) => e.stopPropagation()} className="w-full max-w-5xl ">
              <QuickInquiry
                courseName={courseName}
                onClose={() => setIsModalOpen(false)}
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
