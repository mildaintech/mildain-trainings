'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Tag, CheckCircle2 } from 'lucide-react';

const LOCATION_SLUG_REGEX =
  /(?:^|-)(?:in-)?(?:noida|delhi|ncr|gurgaon|gurugram|thailand|bangkok|mumbai|pune|bangalore|bengaluru|hyderabad|chennai|kolkata|india|dubai|uae|singapore|usa|uk|london|canada|australia|germany)(?:$|-)/i;

const LOCATION_TITLE_REGEX =
  /\b(?:in\s+)?(?:noida|delhi|delhi[\s-]*ncr|gurgaon|gurugram|thailand|bangkok|mumbai|pune|bangalore|bengaluru|hyderabad|chennai|kolkata|india|dubai|uae|singapore|usa|uk|london|canada|australia|germany)\b/i;

const isLocationSpecificCourse = (course: any): boolean => {
  if (!course) return false;
  if (course.isLocationPage) return true;
  if (LOCATION_SLUG_REGEX.test(course.slug || '')) return true;
  if (LOCATION_TITLE_REGEX.test(course.title || '')) return true;
  return false;
};

const LOCATION_SLUG_RE = /(?:^|-)(?:in-)?(?:noida|delhi|ncr|gurgaon|gurugram|thailand|bangkok|mumbai|pune|bangalore|bengaluru|hyderabad|chennai|kolkata|india|dubai|uae|singapore|usa|uk|london|canada|australia|germany)(?:$|-)/i;
const LOCATION_TITLE_RE = /\b(?:in\s+)?(?:noida|delhi|delhi[\s-]*ncr|gurgaon|gurugram|thailand|bangkok|mumbai|pune|bangalore|bengaluru|hyderabad|chennai|kolkata|india|dubai|uae|singapore|usa|uk|london|canada|australia|germany)\b/i;

const isLocationPageCourse = (c: any) =>
  Boolean(c?.isLocationPage) ||
  LOCATION_SLUG_RE.test(c?.slug || '') ||
  LOCATION_TITLE_RE.test(c?.title || '');

const stripLocationFromSlug = (slug = '') =>
  slug.replace(new RegExp(LOCATION_PATTERN, 'gi'), '-').replace(/-{2,}/g, '-').replace(/^-|-$/g, '');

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
  const hasServerData = initialPrograms !== undefined;
  const [programs, setPrograms] = useState<any[]>(() => (initialPrograms || []).filter((c) => !isLocationSpecificCourse(c)));
  const [resolvedCategorySlug, setResolvedCategorySlug] = useState<string>(
    initialCategorySlug || (typeof category === 'string' ? toSlug(category) : '')
  );
  const [loading, setLoading] = useState(!hasServerData);

  useEffect(() => {
    if (hasServerData) return;

    let active = true;

    async function fetchRelatedData() {
      if (!subcategory && !category) {
        if (active) setLoading(false);
        return;
      }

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
            if (sub._id) {
              subcategoriesMap[sub._id.toString()] = logo;
            }
            if (sub.name) {
              subcategoriesMap[sub.name.trim().toLowerCase()] = logo;
            }
            if (sub.slug) {
              subcategoriesMap[sub.slug.trim().toLowerCase()] = logo;
            }
          });
        }

        const categoriesSlugMap: Record<string, string> = {};
        if (catRes.ok) {
          const catData = await catRes.json();
          const catArray = Array.isArray(catData) ? catData : catData?.data || [];
          catArray.forEach((cat: any) => {
            if (cat._id && cat.slug) {
              categoriesSlugMap[cat._id.toString()] = cat.slug;
            }
            if (cat.name && cat.slug) {
              categoriesSlugMap[cat.name.trim().toLowerCase()] = cat.slug;
            }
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
          throw new Error('Failed to fetch courses');
        }

        const rawData = await coursesRes.json();
        const dataArray = Array.isArray(rawData) ? rawData : rawData?.data || [];

        if (Array.isArray(dataArray)) {
          const targetSub = subcategory
            ? typeof subcategory === 'string'
              ? subcategory.trim().toLowerCase()
              : (subcategory as any)._id?.toString().trim().toLowerCase() || ''
            : '';
          const targetCat = category
            ? typeof category === 'string'
              ? category.trim().toLowerCase()
              : (category as any)._id?.toString().trim().toLowerCase() || ''
            : '';

          const baseSlug = stripLocationFromSlug(currentSlug || '');
          const isAiTopic = /ai|agentic|generative|machine-learning|deep-learning/i.test(
            `${baseSlug} ${category || ''} ${subcategory || ''}`
          );

          const cleanPool = dataArray.filter((course: any) => {
            if (!course?.slug || course.slug === currentSlug) return false;
            if (isLocationPageCourse(course)) return false;
            return true;
          });

          const subMatches = cleanPool.filter((course: any) => {
            const courseSub =
              typeof course.subcategory === 'string'
                ? course.subcategory.trim().toLowerCase()
                : course.subcategory?._id?.toString().trim().toLowerCase() || '';
            return targetSub && courseSub === targetSub;
          });

          const catMatches = cleanPool.filter((course: any) => {
            const courseCat =
              typeof course.category === 'string'
                ? course.category.trim().toLowerCase()
                : course.category?._id?.toString().trim().toLowerCase() || '';
            return targetCat && courseCat === targetCat;
          });

          const aiTopicMatches = isAiTopic
            ? cleanPool.filter((course: any) =>
                /ai|agentic|generative|machine-learning|deep-learning|fde/i.test(
                  `${course.slug || ''} ${course.title || ''}`
                )
              )
            : [];

          const baseSlugMatch = cleanPool.filter((course: any) => course.slug === baseSlug);

          const seen = new Set<string>();
          const filtered: any[] = [];
          for (const item of [...baseSlugMatch, ...subMatches, ...aiTopicMatches, ...catMatches]) {
            if (seen.has(item.slug)) continue;
            seen.add(item.slug);
            filtered.push(item);
            if (filtered.length >= 6) break;
          }

          const enhancedPrograms = filtered.map((prog: any) => {
            let subLogo = '';
            if (prog.subcategory) {
              const subIdStr =
                typeof prog.subcategory === 'object'
                  ? prog.subcategory?._id?.toString()
                  : prog.subcategory?.toString();
              const subNameStr =
                typeof prog.subcategory === 'string'
                  ? prog.subcategory.trim().toLowerCase()
                  : '';

              if (subIdStr && subcategoriesMap[subIdStr]) {
                subLogo = subcategoriesMap[subIdStr];
              } else if (subNameStr && subcategoriesMap[subNameStr]) {
                subLogo = subcategoriesMap[subNameStr];
              }
            }

            const progCatKey =
              typeof prog.category === 'string'
                ? prog.category.trim().toLowerCase()
                : prog.category?._id?.toString() || '';
            const progCategorySlug =
              categoriesSlugMap[progCatKey] ||
              (typeof prog.category === 'string' ? toSlug(prog.category) : mainCatSlug);

            return {
              ...prog,
              resolvedLogo:
                subLogo || prog.logoImage || prog.image || prog.heroProviderLogoUrl,
              resolvedCategorySlug: progCategorySlug,
            };
          });

          setPrograms((enhancedPrograms).filter((c: any) => !isLocationSpecificCourse(c)));
        }
      } catch (error) {
      } finally {
        if (active) setLoading(false);
      }
    }

    fetchRelatedData();

    return () => {
      active = false;
    };
  }, [hasServerData, category, subcategory, currentSlug]);

  const formatPrice = (inrPrice: number, usdPrice: number) => {
    if (isIndia) {
      return inrPrice ? `\u20B9${inrPrice.toLocaleString('en-IN')}` : 'Contact for Price';
    }
    return usdPrice ? `$${usdPrice.toLocaleString('en-US')}` : 'Contact for Price';
  };

  if (loading || programs.length === 0) return null;

  return (
    <div className="w-full bg-background py-12 lg:py-16 border-t border-border">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
        <h2 className="text-center mb-12">Related Programs</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 mb-10">
          {programs.map((program) => {
            const programHref = program.resolvedCategorySlug
              ? `/${program.resolvedCategorySlug}/${program.slug}`
              : `/courses/${program.slug}`;

            return (
              <Link
                href={programHref}
                key={program._id}
                className="bg-card rounded-lg shadow-sm border border-border overflow-hidden relative flex flex-col transition-transform hover:-translate-y-1 block group"
              >
                <div className="h-[80px] bg-btn-gradient w-full shrink-0"></div>

                <div className="absolute top-[50px] left-6 w-auto h-12 rounded-tl-md rounded-br-md bg-white flex items-center justify-center shadow-md border border-slate-100 overflow-hidden p-[5px]">
                  <img
                    src={program.resolvedLogo}
                    alt={program.title || 'Program Logo'}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="pt-10 p-6 flex flex-col flex-grow">
                  <h3 className="text-[20px] font-bold text-foreground mb-4 line-clamp-2 min-h-[56px]">
                    {program.title}
                  </h3>

                  <div className="flex items-center gap-4 text-[14px] text-muted-foreground mb-6 font-medium">
                    <div className="flex items-center gap-1.5">
                      <CalendarDays size={16} className="text-muted-foreground" />
                      <span>{program.duration || 'N/A'}</span>
                    </div>
                    <div className="w-[1px] h-4 bg-border"></div>
                    <div className="flex items-center gap-1.5">
                      <Tag size={16} className="text-muted-foreground" />
                      <span className="text-primary font-bold">
                        {formatPrice(program.inrPrice, program.usdPrice)}
                      </span>
                    </div>
                  </div>

                  <ul className="flex flex-col gap-3">
                    {(program.heroSubtitleLines || []).slice(0, 4).map((point: string, index: number) => (
                      <li key={index} className="flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 size={14} className="text-primary-foreground" strokeWidth={3} />
                        </div>
                        <span className="text-[14px] text-muted-foreground line-clamp-2">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="text-center mt-2">
          <Link
            href={resolvedCategorySlug ? `/${resolvedCategorySlug}` : '/courses'}
            className="text-primary font-bold text-[16px] hover:underline transition-all"
          >
            View all {category} Programs
          </Link>
        </div>
      </div>
    </div>
  );
}