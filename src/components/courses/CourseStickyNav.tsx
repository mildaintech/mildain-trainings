'use client';

import React, { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

const navItems = [
  { id: 'overview', label: 'Overview' },
  { id: 'curriculum', label: 'Course Curriculum' },
  { id: 'options', label: 'Training Options' },
  { id: 'exam', label: 'Exam & Certification' },
  { id: 'advisor', label: 'Course Advisor' },
  { id: 'reviews', label: 'Reviews' },
  { id: 'faqs', label: 'FAQs' },
];

export default function CourseStickyNav() {
  const [activeSection, setActiveSection] = useState('overview');
  const [isSticky, setIsSticky] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsSticky(window.scrollY > 500);

      const sections = navItems.map(item => document.getElementById(item.id));
      const scrollPosition = window.scrollY + 120;

      for (let i = sections.length - 1; i >= 0; i--) {
        const section = sections[i];
        if (section && section.offsetTop <= scrollPosition) {
          setActiveSection(section.id);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  const activeItem = navItems.find(item => item.id === activeSection) || navItems[0];

  return (
    <div
      className={`w-full z-[100] transition-all duration-300 border-b border-border bg-background ${
        isSticky ? 'fixed top-0 left-0 shadow-md shadow-primary/5' : 'relative'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 relative">
        <div className="hidden md:flex items-center justify-between h-[80px]">
          <nav className="flex flex-1 overflow-x-auto gap-6 lg:gap-8 [&::-webkit-scrollbar]:hidden">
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
            onClick={() => window.open('/login', '_blank', 'noopener,noreferrer')}
            className="bg-btn-gradient hover:opacity-90 text-primary-foreground font-bold px-6 py-2.5 rounded-md text-[15px] transition-all shadow-sm"
          >
            Enroll Now
          </button>
        </div>

        {isMobileMenuOpen && (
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
  );
}