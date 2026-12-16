'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import { ChevronDown, ChevronUp } from 'lucide-react';

const QuickInquiry = dynamic(() => import('@/components/shared/QuickInquiry'), {
  ssr: false,
});

interface CourseStickyNavProps {
  courseName?: string;
}

const navItems = [
  { id: 'overview', label: 'Overview' },
  { id: 'curriculum', label: 'Course Curriculum' },
  { id: 'options', label: 'Training Options' },
  { id: 'exam', label: 'Exam & Certification' },
  { id: 'advisor', label: 'Course Advisor' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'faqs', label: 'FAQs' },
];

export default function CourseStickyNav({ courseName = '' }: CourseStickyNavProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [activeSection, setActiveSection] = useState('overview');
  const [isSticky, setIsSticky] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [resolvedCourseName, setResolvedCourseName] = useState(courseName);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (courseName) {
      setResolvedCourseName(courseName);
    }
  }, [courseName]);

  useEffect(() => {
    const handleScroll = () => {
      if (wrapperRef.current) {
        const rect = wrapperRef.current.getBoundingClientRect();
        setIsSticky(rect.top <= 0);
      } else {
        setIsSticky(window.scrollY > 500);
      }

      const sections = navItems.map((item) => document.getElementById(item.id));
      const scrollPosition = window.scrollY + 120;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(section.id);
          break;
        }
      }
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;

    const hiddenElements: HTMLElement[] = [];

    if (isSticky) {
      const candidates = document.querySelectorAll<HTMLElement>('header, [data-site-navbar]');
      candidates.forEach((el) => {
        if (el.closest('[data-course-sticky-nav]')) return;
        const inMain = el.closest('main');
        const style = window.getComputedStyle(el);
        const isFixedOrSticky = style.position === 'fixed' || style.position === 'sticky';
        if (!inMain || isFixedOrSticky) {
          el.dataset.prevDisplay = el.style.display || '';
          el.style.display = 'none';
          hiddenElements.push(el);
        }
      });
    }

    return () => {
      hiddenElements.forEach((el) => {
        el.style.display = el.dataset.prevDisplay || '';
        delete el.dataset.prevDisplay;
      });
    };
  }, [isSticky]);

  useEffect(() => {
    if (!isEnrollModalOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsEnrollModalOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isEnrollModalOpen]);

  const scrollToSection = (e: React.MouseEvent<HTMLElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      const offsetTop = element.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({
        top: offsetTop,
        behavior: 'smooth',
      });
      setActiveSection(id);
    }
  };

  const handleOpenEnrollModal = () => {
    if (!resolvedCourseName && typeof document !== 'undefined') {
      const pageHeading = document.querySelector('h1')?.textContent?.trim() || '';
      if (pageHeading) {
        setResolvedCourseName(pageHeading);
      }
    }
    setIsMobileMenuOpen(false);
    setIsEnrollModalOpen(true);
  };

  const activeItem = navItems.find((item) => item.id === activeSection) || navItems[0];

  return (
    <>
      <div ref={wrapperRef} className="w-full h-0 md:h-[80px]">
        <div
          data-course-sticky-nav="true"
          className={`w-full z-[120] transition-all duration-300 border-b border-border bg-background ${
            isSticky
              ? 'fixed top-0 left-0 shadow-md shadow-primary/5 block'
              : 'hidden md:block relative'
          }`}
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 relative">
            <div className="hidden md:flex items-center justify-between gap-6 h-[80px]">
              <nav className="flex flex-1 overflow-x-auto gap-6 lg:gap-8 h-full [&::-webkit-scrollbar]:hidden">
                {navItems.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => scrollToSection(e, item.id)}
                    className={`whitespace-nowrap text-[14px] lg:text-[15px] font-bold h-full flex items-center border-b-[3px] transition-colors uppercase ${
                      activeSection === item.id
                        ? 'border-primary text-primary'
                        : 'border-transparent text-muted-foreground hover:text-primary'
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <button
                type="button"
                onClick={handleOpenEnrollModal}
                className="shrink-0 cursor-pointer bg-btn-gradient hover:opacity-90 text-primary-foreground font-bold px-6 py-2.5 rounded-md text-[15px] transition-all shadow-sm"
              >
                Enroll Now
              </button>
            </div>

            <div className="flex md:hidden items-center justify-between h-[70px]">
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="flex items-center gap-2 text-[16px] font-bold text-foreground"
              >
                {activeItem.label}
                {isMobileMenuOpen ? (
                  <ChevronUp size={20} className="text-muted-foreground" />
                ) : (
                  <ChevronDown size={20} className="text-muted-foreground" />
                )}
              </button>
              <button
                type="button"
                onClick={handleOpenEnrollModal}
                className="bg-btn-gradient hover:opacity-90 text-primary-foreground font-bold px-6 py-2.5 rounded-md text-[15px] transition-all shadow-sm"
              >
                Enroll Now
              </button>
            </div>

            {isMobileMenuOpen && isSticky && (
              <div className="md:hidden absolute top-[70px] left-0 w-full bg-background border-t border-border shadow-md z-40">
                <div className="flex flex-col">
                  {navItems.map((item) => (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={(e) => {
                        scrollToSection(e, item.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`block px-4 py-4 border-b border-border text-[15px] font-medium transition-colors ${
                        activeSection === item.id
                          ? 'bg-primary/5 text-primary'
                          : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                      }`}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {isMounted &&
        isEnrollModalOpen &&
        createPortal(
          <div
            onClick={() => setIsEnrollModalOpen(false)}
            className="fixed inset-0 z-[300] flex items-start justify-center pt-14 sm:items-center sm:pt-4 bg-black/45 backdrop-blur-[2px] p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[460px] md:max-w-5xl"
            >
              <QuickInquiry
                onClose={() => setIsEnrollModalOpen(false)}
                inquiryType="Course Enrollment Inquiry"
                source="Course Sticky Nav Enroll Button"
                courseName={resolvedCourseName}
              />
            </div>
          </div>,
          document.body
        )}
    </>
  );
}