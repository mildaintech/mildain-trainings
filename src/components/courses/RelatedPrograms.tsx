'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

const LOCATION_REGEX =
  /(?:^|-)(?:in-)?(?:noida|delhi|ncr|gurgaon|gurugram|thailand|bangkok|mumbai|pune|bangalore|bengaluru|hyderabad|chennai|kolkata|india|dubai|uae|singapore|usa|uk|london|canada|australia|germany)(?:$|-)|\b(?:in\s+)?(?:noida|delhi|delhi[\s-]*ncr|gurgaon|gurugram|thailand|bangkok|mumbai|pune|bangalore|bengaluru|hyderabad|chennai|kolkata|india|dubai|uae|singapore|usa|uk|london|canada|australia|germany)\b/i;

const isLocationCourse = (course: any) => {
  if (!course) return false;
  if (course.isLocationPage) return true;
  return LOCATION_REGEX.test(course.slug || '') || LOCATION_REGEX.test(course.title || '');
};

const toSlug = (value: string) =>
  (value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export default function RelatedPrograms({
  category,
  subcategory,
  currentSlug,
  isIndia,
  initialPrograms,
  initialCategorySlug,
}: {
  category?: string;
  subcategory?: string;
  currentSlug?: string;
  isIndia?: boolean;
  initialPrograms?: any[];
  initialCategorySlug?: string;
}) {
  const [programs, setPrograms] = useState<any[]>(() =>
    (initialPrograms || []).filter((c: any) => !isLocationCourse(c) && c?.slug !== currentSlug)
  );
  const [resolvedCategorySlug, setResolvedCategorySlug] = useState<string>(
    initialCategorySlug || (typeof category === 'string' ? toSlug(category) : '')
  );
  const [loading, setLoading] = useState<boolean>(programs.length < 3);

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
            if (sub._id) subcategoriesMap[sub._id.toString()] = logo;
            if (sub.name) subcategoriesMap[sub.name.trim().toLowerCase()] = logo;
            if (sub.slug) subcategoriesMap[sub.slug.trim().toLowerCase()] = logo;
          });
        }

        const categoriesSlugMap: Record<string, string> = {};
        if (catRes.ok) {
          const catData = await catRes.json();
          const catArray = Array.isArray(catData) ? catData : catData?.data || [];
          catArray.forEach((cat: any) => {
            if (cat._id && cat.slug) categoriesSlugMap[cat._id.toString()] = cat.slug;
            if (cat.name && cat.slug) categoriesSlugMap[cat.name.trim().toLowerCase()] = cat.slug;
          });
        }

        const rawCategoryKey =
          typeof category === 'string'
            ? category.trim().toLowerCase()
            : (category as any)?._id?.toString() || '';
        const mainCatSlug =
          categoriesSlugMap[rawCategoryKey] ||
          (typeof category === 'string' ? toSlug(category) : '');
        setResolvedCategorySlug(mainCatSlug);

        if (!coursesRes.ok) {
          if (active) setLoading(false);
          return;
        }

        const rawData = await coursesRes.json();
        const dataArray = Array.isArray(rawData) ? rawData : rawData?.data || [];

        const isAgenticOrAi = /agentic|artificial-intelligence|\bai\b/i.test(
          `${currentSlug || ''} ${category || ''} ${subcategory || ''}`
        );

        const coreCourses = dataArray.filter(
          (course: any) =>
            course?.slug &&
            course.slug !== currentSlug &&
            course.status !== 'draft' &&
            !isLocationCourse(course)
        );

        const targetCat = typeof category === 'string' ? category.trim().toLowerCase() : '';
        const targetSub = typeof subcategory === 'string' ? subcategory.trim().toLowerCase() : '';

        const priorityList = isAgenticOrAi
          ? coreCourses.filter((c: any) =>
              /ai|artificial|agentic|generative|machine-learning|deep-learning|fde/i.test(
                `${c.slug || ''} ${c.title || ''} ${c.category || ''}`
              )
            )
          : coreCourses.filter((c: any) => {
              const cSub = typeof c.subcategory === 'string' ? c.subcategory.trim().toLowerCase() : '';
              const cCat = typeof c.category === 'string' ? c.category.trim().toLowerCase() : '';
              return (targetSub && cSub === targetSub) || (targetCat && cCat === targetCat);
            });

        const seen = new Set<string>();
        const merged: any[] = [];
        for (const item of [...priorityList, ...coreCourses]) {
          const key = item.slug;
          if (!key || seen.has(key)) continue;
          seen.add(key);

          let subLogo = '';
          if (item.subcategory) {
            const subKey =
              typeof item.subcategory === 'object'
                ? item.subcategory?._id?.toString()
                : item.subcategory?.toString().trim().toLowerCase();
            if (subKey && subcategoriesMap[subKey]) subLogo = subcategoriesMap[subKey];
          }

          merged.push({
            ...item,
            resolvedLogo: subLogo || item.logoImage || item.image || item.heroProviderLogoUrl || '',
          });

          if (merged.length >= 6) break;
        }

        if (active && merged.length > 0) {
          setPrograms(merged);
        }
      } catch (err) {
        console.error('Failed to load related programs:', err);
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchRelatedData();
    return () => {
      active = false;
    };
  }, [category, subcategory, currentSlug, isIndia]);

  if (!loading && programs.length === 0) return null;

  const archiveHref = resolvedCategorySlug ? `/${resolvedCategorySlug}` : '/courses';

  return (
    <section className="w-full bg-secondary/5 py-14 lg:py-16 px-4 sm:px-6 lg:px-16 border-t border-border">
      <div className="max-w-[1440px] mx-auto w-full">
        <h2 className="text-center text-3xl sm:text-4xl font-serif font-medium text-foreground mb-10 lg:mb-12">
          Related Programs
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-5">
          {programs.map((course: any) => {
            const banner = course.bannerImage || course.heroBannerImage || course.image || '';
            const logo = course.resolvedLogo || course.logoImage || course.image || '';

            return (
              <div
                key={course._id || course.slug}
                className="bg-card rounded-sm shadow-sm border border-border flex flex-col overflow-visible transition-all duration-300 hover:shadow-md hover:border-primary/30 w-full"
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

                  <div className="absolute -bottom-6 left-6 h-[52px] max-w-[85%] w-fit bg-card rounded-sm shadow-md border border-border flex items-center justify-center px-2 py-1 z-10">
                    {logo ? (
                      <img
                        src={logo}
                        alt={course.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-auto object-contain"
                      />
                    ) : (
                      <span className="text-[11px] font-bold text-foreground uppercase px-2">
                        {course.provider || 'AI+'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-10 px-6 pb-6 flex flex-col flex-1 bg-card rounded-b-lg">
                  <h4 className="text-[18px] sm:text-[20px] font-bold leading-snug line-clamp-2 min-h-[52px] mb-4">
                    {course.title}
                  </h4>

                  <div className="mt-auto mb-4 space-y-1">
                    <p className="text-[13px] sm:text-[14px] text-muted-foreground">
                      Duration:{' '}
                      <span className="font-bold text-foreground">
                        {course.duration || '12 Weeks'}
                      </span>
                    </p>
                    <p className="text-[13px] sm:text-[14px] text-muted-foreground">
                      Cohort Starts:{' '}
                      <span className="font-bold text-foreground">
                        {course.cohortStarts || 'Upcoming Batch'}
                      </span>
                    </p>
                  </div>

                  <Link
                    href={`/courses/${course.slug}`}
                    className="block w-full py-2.5 bg-btn-gradient text-primary-foreground text-center rounded-[4px] font-semibold text-[15px] shadow-md shadow-primary/20 hover:opacity-95 transition-all"
                  >
                    View Program
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <Link
            href={archiveHref}
            className="text-sm font-semibold text-foreground hover:underline"
          >
            View all {typeof category === 'string' ? category : 'Artificial Intelligence'} Programs
          </Link>
        </div>
      </div>
    </section>
  );
}
