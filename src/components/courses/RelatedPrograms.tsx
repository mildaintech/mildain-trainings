'use client';

import { getNextCohortStartDate } from '@/lib/cohortDate';
import React, { useEffect, useState, useRef, useMemo } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const shineBase =
  'pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent to-transparent transition-transform duration-1000 ease-in-out group-hover:translate-x-full';
const shineLight = `${shineBase} via-white/20`;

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
        const [coursesRes, subRes, catRes] = await Promise.all([
          fetch('/api/admin/courses', { cache: 'force-cache' }),
          fetch('/api/admin/subcategories', { cache: 'force-cache' }),
          fetch('/api/admin/categories', { cache: 'force-cache' }),
        ]);

        if (!active || !coursesRes.ok) {
          if (active) setLoading(false);
          return;
        }

        const rawData = await coursesRes.json();
        const dataArray = Array.isArray(rawData) ? rawData : rawData?.data || [];

        const subLogoMap: Record<string, string> = {};
        const subAliasMap: Record<string, string> = {};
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

        const catAliasMap: Record<string, string> = {};
        const catSlugMap: Record<string, string> = {};
        const catNameMap: Record<string, string> = {};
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
      className="w-full bg-secondary/5 py-14 lg:py-18 px-4 sm:px-6 lg:px-16 border-t border-border"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-[1440px] mx-auto w-full">
        <div className="flex items-center justify-between mb-10 lg:mb-12">
          <div className="w-10 hidden sm:block" />
          <h2 className="text-center text-3xl sm:text-4xl font-bold tracking-tight text-foreground flex-1">
            Related <span className="text-primary">Programs</span>
          </h2>
          {programs.length > visibleCount ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous programs"
                className="w-9 h-9 rounded-sm border border-border bg-card flex items-center justify-center hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next programs"
                className="w-9 h-9 rounded-sm border border-border bg-card flex items-center justify-center hover:border-primary hover:text-primary transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="w-10 hidden sm:block" />
          )}
        </div>

        {loading && programs.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 xl:gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-card rounded-sm shadow-sm border border-border flex flex-col overflow-visible animate-pulse w-full"
              >
                <div className="relative w-full h-40 sm:h-44 rounded-sm bg-muted">
                  <div className="absolute -bottom-6 left-6 w-[120px] h-[52px] bg-card rounded-sm shadow-md border border-border" />
                </div>
                <div className="pt-10 px-6 pb-6 flex flex-col flex-1 bg-card rounded-b-lg">
                  <div className="h-6 bg-muted rounded w-3/4 mb-3" />
                  <div className="h-6 bg-muted rounded w-1/2 mb-6" />
                  <div className="mt-auto space-y-2 mb-6">
                    <div className="h-4 bg-muted rounded w-full" />
                    <div className="h-4 bg-muted rounded w-5/6" />
                  </div>
                  <div className="w-full py-5 bg-muted rounded-[4px]" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="overflow-hidden pt-1 pb-4">
            <div
              className="flex transition-transform duration-500 ease-in-out gap-5"
              style={{
                transform: `translateX(calc(-${currentIndex} * ((100% + 20px) / 3)))`,
              }}
            >
              {programs.map((course: any) => {
                const banner = course.bannerImage || course.heroBannerImage || course.image || '';
                const logoSrc = course.resolvedLogo || course.logoImage || course.image || '';

                return (
                  <div
                    key={course._id || course.slug}
                    className="w-full md:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)] shrink-0 bg-card rounded-sm shadow-sm border border-border flex flex-col overflow-visible transition-all duration-300 hover:shadow-md hover:shadow-primary/10 hover:border-primary/30"
                  >
                    <div className="relative w-full h-40 p-1 sm:h-44 rounded-sm bg-muted/30">
                      {banner ? (
                        <img
                          src={banner}
                          alt={course.title}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-40 sm:h-44 object-cover rounded-sm"
                        />
                      ) : (
                        <div className="w-full h-40 sm:h-44 bg-muted rounded-sm" />
                      )}

                      <div className="absolute -bottom-6 left-6 h-[52px] min-w-auto max-w-[85%] w-fit bg-card rounded-sm shadow-md border border-border flex items-center justify-center px-1 py-1 z-10">
                        {logoSrc ? (
                          <img
                            src={logoSrc}
                            alt={`${course.title} provider logo`}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-auto object-contain"
                          />
                        ) : (
                          <span className="text-[11px] font-bold text-foreground text-center uppercase px-2">
                            {course.provider}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="pt-10 px-6 pb-6 flex flex-col flex-1 bg-card rounded-b-lg">
                      <h3 className="text-[20px] sm:text-[22px] font-bold leading-snug line-clamp-2 min-h-[52px] mb-4">
                        {course.title}
                      </h3>

                      <div className="mt-auto mb-4">
                        <p className="text-[16px] sm:text-[18px] flex gap-1.5 items-center">
                          Duration:{' '}
                          <span className="font-bold text-foreground">
                            {course.duration}
                          </span>
                        </p>
                        <p className="text-[16px] sm:text-[18px] flex gap-1.5 items-center">
                          Cohort Starts:{' '}
                          <span className="font-bold text-foreground">
                            {getNextCohortStartDate(course.cohortStarts)}
                          </span>
                        </p>
                      </div>

                      <Link
                        href={`/courses/${course.slug}`}
                        prefetch={false}
                        className="group relative block w-full overflow-hidden py-2.5 bg-btn-gradient text-primary-foreground text-center rounded-[4px] font-semibold text-[15px] hover:opacity-95 shadow-sm shadow-primary/20 transition-all"
                      >
                        <span className="relative z-10">View Program</span>
                        <span aria-hidden className={shineLight} />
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
            className="text-2xl font-semibold text-foreground hover:text-primary hover:underline"
          >
            View all {resolvedCategoryName} Programs
          </Link>
        </div>
      </div>
    </section>
  );
}
