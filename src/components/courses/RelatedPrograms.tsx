'use client';

import React, { useEffect, useState, useRef, useMemo } from 'react';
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

const toSlug = (value: string) =>
  (value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const stripHtml = (html = '') =>
  html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();

const extractHeroPoints = (prog: any): string[] => {
  const arrayCandidates = [
    prog?.heroBullets,
    prog?.heroHighlights,
    prog?.heroFeatures,
    prog?.heroPoints,
    prog?.highlights,
    prog?.keyPoints,
  ];

  for (const arr of arrayCandidates) {
    if (Array.isArray(arr) && arr.length > 0) {
      const cleaned = arr
        .map((item: any) => (typeof item === 'string' ? stripHtml(item) : stripHtml(item?.text || item?.title || '')))
        .filter(Boolean);
      if (cleaned.length > 0) return cleaned.slice(0, 3);
    }
  }

  const htmlCandidates = [
    prog?.heroHtml,
    prog?.heroContent,
    prog?.heroDescription,
    prog?.heroSubtitle,
  ];

  for (const raw of htmlCandidates) {
    if (typeof raw !== 'string' || !raw.trim()) continue;
    const matches = Array.from(raw.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi))
      .map((m) => stripHtml(m[1] || ''))
      .filter(Boolean);
    if (matches.length > 0) return matches.slice(0, 3);
  }

  return [];
};

const extractRawKeys = (val: any): string[] => {
  if (!val) return [];
  if (typeof val === 'string') {
    const trimmed = val.trim().toLowerCase();
    return trimmed ? [trimmed, toSlug(trimmed)] : [];
  }
  if (typeof val === 'object') {
    const keys: string[] = [];
    if (val._id) keys.push(val._id.toString().trim().toLowerCase());
    if (val.slug) keys.push(val.slug.toString().trim().toLowerCase());
    if (val.name) {
      const n = val.name.toString().trim().toLowerCase();
      keys.push(n, toSlug(n));
    }
    return keys;
  }
  return [];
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
  const initialClean = useMemo(
    () => (initialPrograms || []).filter((c: any) => !isLocationPageCourse(c) && c?.slug !== currentSlug),
    [initialPrograms, currentSlug]
  );

  const [programs, setPrograms] = useState<any[]>(initialClean);
  const [resolvedCategorySlug, setResolvedCategorySlug] = useState<string>(
    initialCategorySlug || (typeof category === 'string' ? toSlug(category) : '')
  );
  const [resolvedCategoryName, setResolvedCategoryName] = useState<string>(
    typeof category === 'string' && category.trim() ? category.trim() : 'Programs'
  );
  const [loading, setLoading] = useState<boolean>(initialClean.length === 0);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    setPrograms(initialClean);
    setCurrentIndex(0);
  }, [initialClean]);

  useEffect(() => {
    let active = true;

    async function fetchRelatedData() {
      try {
        const coursesRes = await fetch('/api/admin/courses', { cache: 'force-cache' });
        if (!active || !coursesRes.ok) {
          if (active) setLoading(false);
          return;
        }

        const rawData = await coursesRes.json();
        const dataArray = Array.isArray(rawData) ? rawData : rawData?.data || [];

        const needMeta = !initialCategorySlug || typeof category !== 'string';
        const subLogoMap: Record<string, string> = {};
        const subAliasMap: Record<string, string> = {};
        const catAliasMap: Record<string, string> = {};
        const catSlugMap: Record<string, string> = {};
        const catNameMap: Record<string, string> = {};

        if (needMeta) {
          const [subRes, catRes] = await Promise.all([
            fetch('/api/admin/subcategories', { cache: 'force-cache' }),
            fetch('/api/admin/categories', { cache: 'force-cache' }),
          ]);

          if (subRes.ok) {
            const subData = await subRes.json();
            const subArray = Array.isArray(subData) ? subData : subData?.data || [];
            subArray.forEach((sub: any) => {
              const canonical = (sub._id || sub.slug || sub.name || '').toString().toLowerCase();
              const logo = sub.logoImage || sub.image || '';
              const aliases = [sub._id, sub.slug, sub.name]
                .filter(Boolean)
                .map((v: any) => v.toString().trim().toLowerCase());
              aliases.forEach((a: string) => {
                subAliasMap[a] = canonical;
                subAliasMap[toSlug(a)] = canonical;
                if (logo) {
                  subLogoMap[a] = logo;
                  subLogoMap[toSlug(a)] = logo;
                }
              });
            });
          }

          if (catRes.ok) {
            const catData = await catRes.json();
            const catArray = Array.isArray(catData) ? catData : catData?.data || [];
            catArray.forEach((cat: any) => {
              const canonical = (cat._id || cat.slug || cat.name || '').toString().toLowerCase();
              const aliases = [cat._id, cat.slug, cat.name]
                .filter(Boolean)
                .map((v: any) => v.toString().trim().toLowerCase());
              aliases.forEach((a: string) => {
                catAliasMap[a] = canonical;
                catAliasMap[toSlug(a)] = canonical;
                if (cat.slug) {
                  catSlugMap[a] = cat.slug;
                  catSlugMap[toSlug(a)] = cat.slug;
                }
                if (cat.name) {
                  catNameMap[a] = cat.name;
                  catNameMap[toSlug(a)] = cat.name;
                }
              });
            });
          }
        }

        const resolveCatKey = (val: any): string => {
          const keys = extractRawKeys(val);
          for (const k of keys) {
            if (catAliasMap[k]) return catAliasMap[k];
          }
          return keys[0] || '';
        };

        const resolveSubKey = (val: any): string => {
          const keys = extractRawKeys(val);
          for (const k of keys) {
            if (subAliasMap[k]) return subAliasMap[k];
          }
          return keys[0] || '';
        };

        const targetCatKey = resolveCatKey(category);
        const targetSubKey = resolveSubKey(subcategory);

        const matchedSlug =
          catSlugMap[targetCatKey] ||
          initialCategorySlug ||
          (typeof category === 'string' ? toSlug(category) : '');
        const matchedName =
          catNameMap[targetCatKey] ||
          (typeof category === 'string' && category.trim() ? category.trim() : 'Programs');

        if (matchedSlug) setResolvedCategorySlug(matchedSlug);
        setResolvedCategoryName(matchedName);

        const cleanPool = dataArray.filter((course: any) => {
          if (!course?.slug) return false;
          if (course.slug === currentSlug) return false;
          if (course.status === 'draft') return false;
          if (isLocationPageCourse(course)) return false;
          return true;
        });

        const subMatches = targetSubKey
          ? cleanPool.filter((course: any) => resolveSubKey(course.subcategory) === targetSubKey)
          : [];

        const catMatches = targetCatKey
          ? cleanPool.filter((course: any) => resolveCatKey(course.category) === targetCatKey)
          : [];

        const combined = [...subMatches, ...catMatches];
        const seen = new Set<string>();
        const uniqueList: any[] = [];

        for (const prog of combined) {
          if (seen.has(prog.slug)) continue;
          seen.add(prog.slug);

          const subKeys = extractRawKeys(prog.subcategory);
          const subLogo = subKeys.map((k) => subLogoMap[k]).find(Boolean) || '';
          const progCatKey = resolveCatKey(prog.category);

          uniqueList.push({
            ...prog,
            resolvedLogo: subLogo || prog.logoImage || prog.image || prog.heroProviderLogoUrl || '',
            resolvedCategorySlug: catSlugMap[progCatKey] || matchedSlug,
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
  }, [category, subcategory, currentSlug, initialCategorySlug]);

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

        {loading && programs.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-80 rounded-xl border border-border bg-muted/40 animate-pulse" />
            ))}
          </div>
        ) : (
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

                const points = extractHeroPoints(prog);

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
                            loading="lazy"
                            decoding="async"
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

                      {points.length > 0 && (
                        <ul className="space-y-2 mb-6 text-sm text-muted-foreground flex-1">
                          {points.map((pt, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-4 h-4 text-[#183631] shrink-0 mt-0.5" />
                              <span className="line-clamp-2">{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}

                      <Link
                        href={`/courses/${prog.slug}`}
                        className="mt-auto block w-full py-2.5 bg-btn-gradient text-primary-foreground text-center rounded-md font-semibold text-sm hover:opacity-95 transition-opacity"
                      >
                        View Program
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href={archiveHref}
            className="text-sm font-semibold text-foreground hover:text-primary hover:underline"
          >
            View all {resolvedCategoryName} Programs
          </Link>
        </div>
      </div>
    </section>
  );
}
