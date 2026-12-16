'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { createPortal } from 'react-dom';

const CorporateQuickInquiry = dynamic(
  () => import('@/components/shared/CorporateQuickInquiry'),
  { ssr: false }
);

interface CorporateQuoteModalButtonProps {
  label: string;
  courseName?: string;
  className?: string;
  source?: string;
}

export default function CorporateQuoteModalButton({
  label,
  courseName = '',
  className = 'text-primary hover:underline ml-1 cursor-pointer font-semibold inline bg-transparent border-0 p-0',
  source,
}: CorporateQuoteModalButtonProps) {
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

  const resolvedSource =
    source || (courseName ? `Course Page Quote - ${courseName}` : 'Course Page Quote');

  return (
    <>
      <button
        type="button"
        onClick={() => setIsModalOpen(true)}
        className={className}
      >
        {label}
      </button>

      {isModalOpen &&
        mounted &&
        createPortal(
          <div
 className="fixed inset-0 z-[999999] flex items-start justify-center pt-14 sm:items-center sm:pt-4 justify-center bg-white/15 dark:bg-white/15 dark:bg-black/20 backdrop-blur-[3px] p-4 overflow-y-auto"
            onClick={() => setIsModalOpen(false)}
          >
 <div onClick={(e) => e.stopPropagation()} className="w-full ">
              <CorporateQuickInquiry
                courseName={courseName}
                source={resolvedSource}
                onClose={() => setIsModalOpen(false)}
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
