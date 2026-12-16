'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import { ChevronDown, ArrowRight, ExternalLink, CheckCircle2 } from 'lucide-react';

const QuickInquiry = dynamic(() => import('@/components/shared/QuickInquiry'), {
  ssr: false,
});

const UNLOCK_STORAGE_KEY = 'mildain_curriculum_unlocked';

const normalizeText = (value?: string) =>
  (value || '').replace(/&nbsp;/gi, ' ').replace(/\u00A0/g, ' ');

function openPdfInNewTab(pdfUrl: string) {
  if (!pdfUrl) return;

  if (pdfUrl.startsWith('data:')) {
    try {
      const [meta, base64Data] = pdfUrl.split(',');
      const mimeMatch = meta.match(/data:(.*?);/);
      const mimeType = mimeMatch ? mimeMatch[1] : 'application/pdf';
      const byteChars = atob(base64Data);
      const byteNumbers = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNumbers[i] = byteChars.charCodeAt(i);
      }
      const blob = new Blob([new Uint8Array(byteNumbers)], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      const opened = window.open(blobUrl, '_blank', 'noopener,noreferrer');
      if (!opened) {
        const link = document.createElement('a');
        link.href = blobUrl;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
      setTimeout(() => URL.revokeObjectURL(blobUrl), 60000);
      return;
    } catch {}
  }

  const opened = window.open(pdfUrl, '_blank', 'noopener,noreferrer');
  if (!opened) {
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}

export default function CourseCurriculum({
  course,
  subcategoryData: initialSubcategoryData,
  embedded = false,
}: {
  course?: any;
  subcategoryData?: any;
  embedded?: boolean;
}) {
  const [mounted, setMounted] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [fetchedSubcategoryData, setFetchedSubcategoryData] = useState<any>(null);
  const [visibleCount, setVisibleCount] = useState(5);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);

  const hasServerSubcategory = initialSubcategoryData !== undefined;

  useEffect(() => {
    setMounted(true);
    try {
      if (window.localStorage.getItem(UNLOCK_STORAGE_KEY) === '1') {
        setIsUnlocked(true);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!isDownloadModalOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsDownloadModalOpen(false);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isDownloadModalOpen]);

  useEffect(() => {
    if (hasServerSubcategory) return;
    if (!course?.subcategory && !course?.slug) return;

    let active = true;

    fetch('/api/admin/subcategories')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const subcategories = Array.isArray(data) ? data : (data.data || []);
        const subTarget = (course.subcategory || '').trim().toLowerCase();
        const slugTarget = (course.slug || '').trim().toLowerCase();

        const matches = subcategories.filter((s: any) => {
          const sName = (s.name || '').trim().toLowerCase();
          const sSlug = (s.slug || '').trim().toLowerCase();
          return (
            (subTarget && (sName === subTarget || sSlug === subTarget || s._id === course.subcategory)) ||
            (slugTarget && (sSlug === slugTarget || sName === slugTarget))
          );
        });

        const selectedSub =
          matches.find((s: any) => Array.isArray(s.curriculumModules) && s.curriculumModules.length > 0) ||
          matches[0] ||
          null;

        setFetchedSubcategoryData(selectedSub);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [hasServerSubcategory, course?.subcategory, course?.slug]);

  const subcategoryData = hasServerSubcategory ? initialSubcategoryData : fetchedSubcategoryData;
  const pdfLink = subcategoryData?.curriculumPdf || course?.curriculumPdf;

  const handleOpenCurriculum = useCallback(() => {
    if (!pdfLink) return;
    openPdfInNewTab(pdfLink);
  }, [pdfLink]);

  if (!course) return null;

  const modules =
    Array.isArray(subcategoryData?.curriculumModules) && subcategoryData.curriculumModules.length > 0
      ? subcategoryData.curriculumModules
      : course.curriculumModules || [];

  const title = subcategoryData?.curriculumTitle?.trim() || course.curriculumTitle || "Course Curriculum";
  const subtitle = subcategoryData?.curriculumDescription?.trim() || course.curriculumDescription || "Our training covers the latest curriculum:";

  const toggleSection = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  const handleDownloadClick = () => {
    if (!pdfLink) return;
    if (isUnlocked) {
      handleOpenCurriculum();
      return;
    }
    setIsDownloadModalOpen(true);
  };

  const handleInquirySuccess = () => {
    setIsUnlocked(true);
    try {
      window.localStorage.setItem(UNLOCK_STORAGE_KEY, '1');
    } catch {}
    setIsDownloadModalOpen(false);
    handleOpenCurriculum();
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + 5);
  };

  const visibleModules = modules.slice(0, visibleCount);

  const innerContent = (
    <>
      <div className="mb-8">
        <h2
          className="mb-4"
          dangerouslySetInnerHTML={{
            __html: title.replace('Curriculum', '<span class="text-primary">Curriculum</span>'),
          }}
        />
        <p className="text-[18px] md:text-[20px] font-medium text-muted-foreground mb-0">
          {subtitle}
        </p>
      </div>

      <div className="flex flex-col gap-4 mb-6">
        {visibleModules.map((item: any, index: number) => {
          const isOpen = openIndex === index;
          const cleanTitle = normalizeText(item.title);
          const cleanContentHtml = normalizeText(item.contentHtml);

          return (
            <div
              key={index}
              className={`w-full rounded-lg overflow-hidden transition-all duration-300 border shadow-sm group ${
                isOpen
                  ? 'bg-btn-gradient border-primary text-primary-foreground'
                  : 'bg-card border-border text-foreground hover:border-primary/40'
              }`}
            >
              <button
                type="button"
                onClick={() => toggleSection(index)}
                className="w-full flex items-center justify-between p-3 md:p-3 text-left transition-colors cursor-pointer gap-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 pr-2 min-w-0 flex-1">
                  <span
                    className={`font-bold text-[15px] md:text-[17px] whitespace-normal break-words ${
                      isOpen ? 'text-primary-foreground' : 'text-foreground'
                    }`}
                  >
                    {cleanTitle}
                  </span>
                </div>

                <div
                  className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center transition-transform duration-300 ${
                    isOpen
                      ? 'bg-primary-foreground/20 text-primary-foreground rotate-180'
                      : 'bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary'
                  }`}
                >
                  <ChevronDown size={20} strokeWidth={2.5} />
                </div>
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ${
                  isOpen ? 'max-h-[4000px] border-t border-primary-foreground/20' : 'max-h-0'
                }`}
              >
                <div
                  className="p-5 bg-card text-foreground text-[15px] leading-relaxed whitespace-normal break-words [overflow-wrap:break-word] [&_*]:!whitespace-normal [&_*]:max-w-full [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:marker:text-primary [&_li]:mb-2 [&_p]:mb-3"
                  dangerouslySetInnerHTML={{ __html: cleanContentHtml }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {modules.length > visibleCount && (
        <div className="flex justify-center mb-8">
          <span
            onClick={handleLoadMore}
            className="text-primary font-bold text-[15px] hover:underline cursor-pointer flex items-center gap-1.5 transition-all"
          >
            View More <ChevronDown size={16} strokeWidth={3} className="mt-0.5" />
          </span>
        </div>
      )}

      {pdfLink && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border pt-6">
          <button
            type="button"
            onClick={handleDownloadClick}
            className="relative overflow-hidden group flex items-center justify-center gap-2 px-8 py-3.5 bg-btn-gradient text-primary-foreground font-bold text-[15px] rounded-md shadow-sm hover:opacity-90 transition-all cursor-pointer w-full sm:w-auto"
          >
            <span className="relative z-10 flex items-center gap-2">
              {isUnlocked ? (
                <>
                  <ExternalLink size={18} strokeWidth={2.5} /> View &amp; Download Curriculum
                </>
              ) : (
                <>
                  Download Curriculum <ArrowRight size={18} strokeWidth={2.5} />
                </>
              )}
            </span>
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out"></span>
          </button>

          {isUnlocked && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
              <CheckCircle2 size={15} className="shrink-0" />
              Curriculum unlocked — opens in new tab
            </span>
          )}
        </div>
      )}

      {mounted &&
        isDownloadModalOpen &&
        createPortal(
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setIsDownloadModalOpen(false);
              }
            }}
 className="fixed inset-0 z-[9999] flex items-start justify-center pt-14 sm:items-center sm:pt-4 justify-center bg-white/15 dark:bg-white/15 dark:bg-black/20 backdrop-blur-[3px] p-4 overflow-y-auto"
          >
 <div className="w-full max-w-5xl " onClick={(e) => e.stopPropagation()}>
              <QuickInquiry
                onClose={() => setIsDownloadModalOpen(false)}
                onSuccess={handleInquirySuccess}
                courseName={course.title || ''}
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );

  if (embedded) {
    return (
      <div
        id="curriculum"
        className="w-full bg-card border border-border rounded-xl shadow-sm p-5 md:p-8 scroll-mt-24"
      >
        {innerContent}
      </div>
    );
  }

  return (
    <div id="curriculum" className="w-full bg-background py-12 lg:py-16 border-t border-border scroll-mt-24">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
        {innerContent}
      </div>
    </div>
  );
}
