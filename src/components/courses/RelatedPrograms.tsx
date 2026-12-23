'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { CalendarDays, Tag, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

const LOCATION_PATTERN =
  '(?:^|-)(?:in-)?(?:noida|delhi|ncr|gurgaon|gurugram|thailand|bangkok|mumbai|pune|bangalore|bengaluru|hyderabad|chennai|kolkata|india|dubai|uae|singapore|usa|uk|london|canada|australia|germany)(?:$|-)';

const LOCATION_SLUG_RE = new RegExp(LOCATION_PATTERN, 'i');
const LOCATION_TITLE_RE =
  /\b(?:in\s+)?(?:noida|delhi|delhi[\s-]*ncr|gurgaon|gurugram|thailand|bangkok|mumbai|pune|bangalore|bengaluru|hyderabad|chennai|kolkata|india|dubai|uae|singapore|usa|uk|london|canada|australia|germany)\b/i;

const isLocationPageCourse = (c: any) =>
  Boolean(c?.isLocationPage) ||
  LOCATION_SLUG_RE.test(c?.slug || '') ||
  LOCATION_TITLE_RE.test(c?.title || '');

const stripLocationFromSlug = (slug = '') =>
  slug
    .replace(new RegExp(LOCATION_PATTERN, 'gi'), '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '');

const toSlug = (value: string) =>
  (value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const getIdOrSlug = (val: any): string => {
  if (!val) return '';
  if (typeof val === 'string') return val.trim().toLowerCase();
  if (typeof val === 'object') return (val._id || val.slug || val.name || '').toString().trim().toLowerCase();
  return '';
};

export default function RelatedPrograms({
  category,
  subcategory,
  currentSlug,
  isIndia,
  initialPrograms,
  initialCategorySlug,
}: {
  category?: any;
  subcategory?: any;
  currentSlug?: string;
  isIndia?: boolean;
  initialPrograms?: any[];
  initialCategorySlug?: string;
}) {
  const [programs, setPrograms] = useState<any[]>(() =>
    (initialPrograms || []).filter((c: any) => !isLocationPageCourse(c) && c?.slug !== currentSlug)
  );
  const [resolvedCategorySlug, setResolvedCategorySlug] = useState<string>(
    initialCategorySlug || (typeof category === 'string' ? toSlug(category) : '')
  );
  const [loading, setLoading] = useState<boolean>(programs.length === 0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let active = true;

    async function fetchRelatedData() {
      try {
        const [coursesRes, subRes, catRes] = await Promise.all([
          fetch('/api/admin/courses'),
          fetch('/api/admin/subcategories'),
          fetch('/api/admin/categories'),
        ]);

        if (!active) return;

        const subcategoriesMap: Record<string, string> = {};
        if (subRes.ok) {
          const subData = await subRes.json();
          const subArray = Array.isArray(subData) ? subData : subData?.data || [];
          subArray.forEach((sub: any) => {
            const logo = sub.logoImage || sub.image || '';
            if (sub._id) subcategoriesMap[sub._id.toString().toLowerCase()] = logo;
            if (sub.name) subcategoriesMap[sub.name.trim().toLowerCase()] = logo;
            if (sub.slug) subcategoriesMap[sub.slug.trim().toLowerCase()] = logo;
          });
        }

        const categoriesSlugMap: Record<string, string> = {};
        if (catRes.ok) {
          const catData = await catRes.json();
          const catArray = Array.isArray(catData) ? catData : catData?.data || [];
          catArray.forEach((cat: any) => {
            if (cat._id && cat.slug) categoriesSlugMap[cat._id.toString().toLowerCase()] = cat.slug;
            if (cat.name && cat.slug) categoriesSlugMap[cat.name.trim().toLowerCase()] = cat.slug;
          });
        }

        const targetCat = getIdOrSlug(category);
        const targetSub = getIdOrSlug(subcategory);
        const mainCatSlug =
          categoriesSlugMap[targetCat] ||
          (typeof category === 'string' ? toSlug(category) : '');
        setResolvedCategorySlug(mainCatSlug);

        if (!coursesRes.ok) {
          if (active) setLoading(false);
          return;
        }

        const rawData = await coursesRes.json();
        const dataArray = Array.isArray(rawData) ? rawData : rawData?.data || [];

        const baseSlug = stripLocationFromSlug(currentSlug || '');
        const isCyberOrIsaca = /cyber|security|isaca|cisa|cism|crisc|cgeit|cdpse/i.test(
          `${baseSlug} ${targetCat} ${targetSub}`
        );
        const isAiTopic =
          !isCyberOrIsaca &&
          /agentic|artificial-intelligence|\bai\b/i.test(
            `${baseSlug} ${targetCat} ${targetSub}`
          );

        const cleanPool = dataArray.filter((course: any) => {
          if (!course?.slug) return false;
          if (course.slug === currentSlug) return false;
          if (course.status === 'draft') return false;
          if (isLocationPageCourse(course)) return false;
          return true;
        });

        const subMatches = targetSub
          ? cleanPool.filter((course: any) => getIdOrSlug(course.subcategory) === targetSub)
          : [];

        const catMatches = targetCat
          ? cleanPool.filter((course: any) => getIdOrSlug(course.category) === targetCat)
          : [];

        const aiTopicMatches = isAiTopic
          ? cleanPool.filter((course: any) => {
              const text = `${course.slug || ''} ${course.title || ''} ${getIdOrSlug(course.category)}`;
              return /artificial[\s-]*intelligence|agentic|generative[\s-]*ai|machine[\s-]*learning|deep[\s-]*learning|forward[\s-]*deployed|fde/i.test(
                text
              );
            })
          : [];

        const combined = isAiTopic
          ? [...subMatches, ...aiTopicMatches, ...catMatches]
          : [...subMatches, ...catMatches];

        const seen = new Set<string>();
        const uniqueList: any[] = [];

        for (const prog of combined) {
          if (seen.has(prog.slug)) continue;
          seen.add(prog.slug);

          const subKey = getIdOrSlug(prog.subcategory);
          const catKey = getIdOrSlug(prog.category);
          const subLogo = (subKey && subcategoriesMap[subKey]) || '';

          uniqueList.push({
            ...prog,
            resolvedLogo: subLogo || prog.logoImage || prog.image || prog.heroProviderLogoUrl || '',
            resolvedCategorySlug: categoriesSlugMap[catKey] || mainCatSlug,
          });
        }

        if (active && uniqueList.length > 0) {
          setPrograms(uniqueList);
          setCurrentIndex(0);
        }
      } catch (err) {
        console.error('Failed to fetch related programs:', err);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchRelatedData();
    return () => {
      active = false;
    };
  }, [category, subcategory, currentSlug]);

  const visibleCount = 3;
  const maxIndex = Math.max(0, programs.length - visibleCount);

  useEffect(() => {
    if (isPaused || programs.length <= visibleCount) return;

    timerRef.current = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 3000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPaused, programs.length, maxIndex]);

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  if (!loading && programs.length === 0) return null;

  const archiveHref = resolvedCategorySlug ? `/${resolvedCategorySlug}` : '/courses';
  const categoryLabel = typeof category === 'string' && category.trim() ? category : 'Programs';

  return (
    <section
      className="w-full py-12 md:py-16 bg-background"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="flex items-center justify-between mb-8 md:mb-12">
          <div className="w-10 hidden sm:block" />
          <h2 className="text-center text-3xl sm:text-4xl lg:text-5xl font-serif font-medium text-foreground flex-1">
            Related Programs
          </h2>
          {programs.length > visibleCount ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous programs"
                className="w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next programs"
                className="w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="w-10 hidden sm:block" />
          )}
        </div>

        <div className="overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-in-out gap-6"
            style={{
              transform: `translateX(calc(-${currentIndex} * ((100% + 24px) / 3)))`,
            }}
          >
            {programs.map((prog: any) => {
              const price = isIndia ? prog.inrPrice || prog.price : prog.usdPrice || prog.price;
              const currencySymbol = isIndia ? '\u20B9' : '$';
              const formattedPrice = price
                ? `${currencySymbol}${Number(price).toLocaleString(isIndia ? 'en-IN' : 'en-US')}`
                : 'Contact Us';

              const points: string[] =
                Array.isArray(prog.keyPoints) && prog.keyPoints.length > 0
                  ? prog.keyPoints.slice(0, 3)
                  : [
                      'Expert Trainers with over 15 years of Industry Experience',
                      'Interactive Training Modes with Flexible Learning Paths',
                      'Hands-on Projects & Career Guidance Support',
                    ];

              return (
                <div
                  key={prog._id || prog.slug}
                  className="w-full md:w-[calc((100%-24px)/2)] lg:w-[calc((100%-48px)/3)] shrink-0 rounded-xl border border-border bg-card shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  <div className="relative h-28 bg-gradient-to-br from-[#0f2623] via-[#183631] to-[#2e6157] p-4 flex items-end">
                    <div className="w-12 h-12 rounded-lg bg-white p-1.5 shadow-md flex items-center justify-center">
                      {prog.resolvedLogo ? (
                        <img
                          src={prog.resolvedLogo}
                          alt={prog.title}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-xs font-extrabold text-[#183631]">MT</span>
                      )}
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-xl font-bold text-foreground leading-snug mb-3 line-clamp-2 min-h-[56px]">
                      {prog.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-4">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays className="w-4 h-4 text-[#2e6157]" />
                        {prog.duration || '12 Weeks'}
                      </span>
                      <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                        <Tag className="w-4 h-4 text-[#2e6157]" />
                        {formattedPrice}
                      </span>
                    </div>

                    <ul className="space-y-2 mb-6 text-sm text-muted-foreground flex-1">
                      {points.map((pt, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#183631] shrink-0 mt-0.5" />
                          <span className="line-clamp-2">{pt}</span>
                        </li>
                      ))}
                    </ul>

                    <Link
                      href={`/courses/${prog.slug}`}
                      className="block w-full py-2.5 bg-btn-gradient text-primary-foreground text-center rounded-md font-semibold text-sm hover:opacity-95 transition-opacity"
                    >
                      View Program
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-10 text-center">
          <Link
            href={archiveHref}
            className="text-sm font-semibold text-foreground hover:text-primary hover:underline"
          >
            View all {categoryLabel} Programs
          </Link>
        </div>
      </div>
    </section>
  );
}
