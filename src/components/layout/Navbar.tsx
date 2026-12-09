'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { Search, Menu, X, LayoutGrid } from 'lucide-react';
import SearchBar from './SearchBar';

const MegaMenu = dynamic(() => import('./MegaMenu'), { ssr: false });

interface Course {
  _id: string;
  title: string;
  slug: string;
  category: string;
  provider?: string;
  duration?: string;
  badge?: string;
  image?: string;
  logoImage?: string;
  bannerImage?: string;
  isLocationPage?: boolean;
  isMostPopular?: boolean;
  popularOrder?: number;
  displayOrder?: number;
}

const NAV_CACHE_KEY = "nav_courses_cache_v2";

export default function Navbar() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>("");
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  const [isVisible, setIsVisible] = useState(true);
  const [promoHeight, setPromoHeight] = useState(48);
  const [isFixed, setIsFixed] = useState(false);
  const lastScrollY = useRef(0);
  const fetchedRef = useRef(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const promo = document.querySelector<HTMLElement>('[data-promo-banner]');
    if (!promo) return;
    const observer = new ResizeObserver(() => setPromoHeight(promo.getBoundingClientRect().height));
    observer.observe(promo);
    setPromoHeight(promo.getBoundingClientRect().height);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      setIsFixed(current > 100);
      if (current <= 100) setIsVisible(true);
      else if (current > lastScrollY.current + 1) setIsVisible(false);
      else if (current < lastScrollY.current - 1) setIsVisible(true);
      lastScrollY.current = current;
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setIsMegaMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadNavCourses = useCallback(async () => {
    if (fetchedRef.current) return;
    fetchedRef.current = true;

    try {
      const res = await fetch("/api/admin/courses?view=cards");
      const contentType = res.headers.get("content-type");

      if (contentType && contentType.includes("application/json")) {
        const data = await res.json();
        if (res.ok && Array.isArray(data)) {
          const visibleCourses = data.filter((c: Course) => !c.isLocationPage);
          setCourses(visibleCourses);
          const uniqueCategories = Array.from(new Set(visibleCourses.map((c: Course) => c.category))) as string[];
          setCategories(uniqueCategories);
          if (uniqueCategories.length > 0) {
            setActiveCategory((prev) => (prev && uniqueCategories.includes(prev) ? prev : uniqueCategories[0]));
          }

          try {
            sessionStorage.setItem(NAV_CACHE_KEY, JSON.stringify({
              cachedCourses: visibleCourses,
              cachedCategories: uniqueCategories
            }));
          } catch {}
        }
      }
    } catch {
      fetchedRef.current = false;
    }
  }, []);

  useEffect(() => {
    try {
      sessionStorage.removeItem("nav_courses_cache");
      const cachedData = sessionStorage.getItem(NAV_CACHE_KEY);
      if (cachedData) {
        const { cachedCourses, cachedCategories } = JSON.parse(cachedData);
        const filteredCached = Array.isArray(cachedCourses)
          ? cachedCourses.filter((c: Course) => !c.isLocationPage)
          : [];
        setCourses(filteredCached);
        setCategories(cachedCategories || []);
        if (Array.isArray(cachedCategories) && cachedCategories.length > 0) {
          setActiveCategory(cachedCategories[0]);
        }
      }
    } catch {}

    const timer = window.setTimeout(() => {
      loadNavCourses();
    }, 4500);

    return () => window.clearTimeout(timer);
  }, [loadNavCourses]);

  const activeCourses = courses.filter(c => c.category === activeCategory && !c.isLocationPage);

  const getBadgeColor = (badgeText: string) => {
    const lower = badgeText.toLowerCase();
    if (lower.includes("popular")) return "bg-gradient-to-r from-orange-400 to-orange-500";
    if (lower.includes("trending")) return "bg-gradient-to-r from-green-500 to-green-600";
    return "bg-primary";
  };

  return (
    <nav
      ref={headerRef}
      aria-label="Main navigation"
      style={isFixed ? { top: promoHeight } : undefined}
      className={`${isFixed ? 'fixed left-0' : 'relative'} z-[150] w-full bg-background border-b border-border h-[64px] lg:h-[76px] flex items-center transition-opacity duration-150 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="w-full h-full max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 flex items-center justify-between bg-secondary/5 z-50">

        <div className="flex items-center gap-3 sm:gap-5 lg:gap-4 xl:gap-5 h-full shrink-0">
          <button
            type="button"
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMobileMenuOpen}
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden text-primary p-1.5 -ml-1"
          >
            {isMobileMenuOpen ? <X size={26} strokeWidth={2} /> : <Menu size={26} strokeWidth={2} />}
          </button>

          <Link href="/" className="flex items-center shrink-0">
            <Image
              src="/images/logo/mildain training logo.png"
              alt="Mildain Trainings Logo"
              width={160}
              height={45}
              sizes="(max-width: 640px) 120px, 160px"
              className="h-6 sm:h-7 lg:h-8 xl:h-9 w-auto object-contain"
              priority
            />
          </Link>

          <div
            className="hidden lg:flex h-full items-center ml-1 xl:ml-3 cursor-pointer"
            onMouseEnter={() => {
              loadNavCourses();
              setIsMegaMenuOpen(true);
            }}
            onMouseLeave={() => setIsMegaMenuOpen(false)}
          >
            <button
              type="button"
              aria-expanded={isMegaMenuOpen}
              className="flex items-center gap-1.5 sm:gap-2 bg-btn-gradient hover:opacity-95 shadow-md shadow-primary/20 text-primary-foreground px-4 lg:px-5 h-[38px] lg:h-[42px] rounded-sm font-medium transition-all whitespace-nowrap shrink-0"
            >
              <LayoutGrid size={16} className="w-[16px] h-[16px]" />
              <span className="text-[13px] lg:text-[14px]">All Courses</span>
            </button>
          </div>

          <div onFocus={loadNavCourses} onMouseEnter={loadNavCourses}>
            <SearchBar courses={courses} />
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-4 lg:gap-6 xl:gap-8 h-full shrink-0">

          <div className="lg:hidden flex items-center h-full">
            <button
              type="button"
              aria-expanded={isMegaMenuOpen}
              onClick={() => {
                loadNavCourses();
                setIsMegaMenuOpen(!isMegaMenuOpen);
              }}
              className="flex items-center gap-1.5 bg-btn-gradient hover:opacity-95 shadow-md shadow-primary/20 text-primary-foreground px-3 sm:px-4 h-[36px] sm:h-[40px] rounded-sm font-medium transition-all whitespace-nowrap shrink-0"
            >
              <LayoutGrid size={14} />
              <span className="text-[12px] sm:text-[13px]">All Courses</span>
            </button>
          </div>

          <button
            type="button"
            aria-label="Open course search"
            className="lg:hidden text-primary p-1.5"
            onClick={() => {
              loadNavCourses();
              setIsMobileSearchOpen(true);
            }}
          >
            <Search size={22} strokeWidth={2} />
          </button>

          <nav aria-label="Primary links" className="hidden lg:flex items-center gap-5 xl:gap-8 text-[13.5px] xl:text-[14.5px] font-bold text-foreground h-full">
            <Link href="/about-us" className="hover:text-primary transition-colors">About Us</Link>
            <Link href="/contact-us" className="hover:text-primary transition-colors">Contact Us</Link>
          </nav>

          <div className="hidden lg:flex items-center gap-3 xl:gap-4 h-full">
            <Link href="/corporate-training" className="flex items-center justify-center bg-btn-gradient hover:opacity-95 shadow-md shadow-primary/20 text-primary-foreground px-4 xl:px-6 h-[38px] xl:h-[42px] rounded-sm font-bold text-[13px] xl:text-[14px] transition-all whitespace-nowrap shrink-0">
              Corporate
            </Link>
          </div>
        </div>
      </div>

      {isMegaMenuOpen && (
        <MegaMenu
          isMegaMenuOpen={isMegaMenuOpen}
          setIsMegaMenuOpen={setIsMegaMenuOpen}
          categories={categories}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          activeCourses={activeCourses}
          getBadgeColor={getBadgeColor}
        />
      )}

      {isMobileSearchOpen && (
        <div className="lg:hidden absolute inset-0 bg-background z-[60] flex items-center justify-between px-4 sm:px-6 border-b border-border h-full gap-3">
          <SearchBar courses={courses} isMobile onClose={() => setIsMobileSearchOpen(false)} />
          <button
            type="button"
            aria-label="Close course search"
            onClick={() => setIsMobileSearchOpen(false)}
            className="p-1.5 text-muted-foreground hover:text-foreground shrink-0"
          >
            <X size={24} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {isMobileMenuOpen && (
        <div className="lg:hidden absolute top-[64px] left-0 w-full bg-background border-b border-border shadow-lg py-4 px-6 flex flex-col gap-4 z-40">
          <div className="flex flex-col gap-4 border-b border-border pb-4">
            <Link href="/about-us" onClick={() => setIsMobileMenuOpen(false)} className="text-[14px] font-bold text-foreground">About Us</Link>
            <Link href="/contact-us" onClick={() => setIsMobileMenuOpen(false)} className="text-[14px] font-bold text-foreground">Contact Us</Link>
          </div>

          <div className="flex flex-col gap-3 mt-2">
            <Button asChild className="bg-btn-gradient hover:opacity-95 shadow-md shadow-primary/20 text-primary-foreground font-bold text-[14px] rounded-lg w-full h-[42px]">
              <Link href="/corporate-training" onClick={() => setIsMobileMenuOpen(false)}>Corporate</Link>
            </Button>
          </div>
        </div>
      )}
    </nav>
  );
}