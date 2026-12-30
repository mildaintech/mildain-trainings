import React from 'react';
import { notFound } from 'next/navigation';
import { cookies, headers } from 'next/headers';
import { resolveServerRegion } from '@/lib/region';
import { Metadata } from 'next';
import { unstable_cache } from 'next/cache';
import mongoose from 'mongoose';
import { connectToDatabase } from "@/lib/db";
import Course from "@/models/Course";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import { generateCourseProductSchema } from '@/lib/schema';
import PMPHeroSection from "@/components/courses/PMPHeroSection";
import CourseStickyNav from '@/components/courses/CourseStickyNav';
import StickyBottomBar from '@/components/shared/StickyBottomBar';
import CourseOverview from '@/components/courses/CourseOverview';
import InquiryForm from '@/components/shared/InquiryForm';
import CourseCurriculum from '@/components/courses/CourseCurriculum';
import CourseTrainingOptions from '@/components/courses/CourseTrainingOptions';
import CourseExamDetails from '@/components/courses/CourseExamDetails';
import CoursePathSalaries from '@/components/courses/CoursePathSalaries';
import CourseFAQ from '@/components/courses/CourseFAQ';
import CourseBenefits from '@/components/courses/CourseBenefits';
import CourseAdvisor from '@/components/courses/CourseAdvisor';
import CourseReviews from '@/components/courses/CourseReviews';
import CourseTools from '@/components/courses/CourseTools';
import RelatedPrograms from '@/components/courses/RelatedPrograms';
import CourseCareerSupport from '@/components/courses/CourseCareerSupport';
import CategoryBlogsSection from '@/components/blogs/CategoryBlogsSection';
import { ScrollButton } from '@/components/layout/ScrollButton';

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://mildaintrainings.com';

const toSlug = (value: string) =>
  (value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const escapeRegex = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function stripHeavyDataUrls(
  value: any,
  model: 'course' | 'subcategory',
  id: string,
  path: string[] = []
): any {
  if (typeof value === 'string') {
    if (value.startsWith('data:') && value.length > 2048 && path.length > 0 && id) {
      return `/api/course-asset/${model}/${id}/${path.join('/')}?v=${value.length}`;
    }
    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item, index) => stripHeavyDataUrls(item, model, id, [...path, String(index)]));
  }

  if (value && typeof value === 'object') {
    const result: Record<string, any> = {};
    for (const [key, val] of Object.entries(value)) {
      if (key === '_id') {
        result[key] = String(val);
      } else {
        result[key] = stripHeavyDataUrls(val, model, id, [...path, key]);
      }
    }
    return result;
  }

  return value;
}

function mergeMatchedSubcategories(matches: any[]) {
  if (!matches || matches.length === 0) return null;
  const base = { ...matches[0] };

  const withCurriculum = matches.find(
    (s) => Array.isArray(s.curriculumModules) && s.curriculumModules.length > 0
  );
  if (withCurriculum) {
    base.curriculumModules = withCurriculum.curriculumModules;
    if (withCurriculum.curriculumTitle) base.curriculumTitle = withCurriculum.curriculumTitle;
    if (withCurriculum.curriculumDescription) base.curriculumDescription = withCurriculum.curriculumDescription;
    if (withCurriculum.curriculumPdf) base.curriculumPdf = withCurriculum.curriculumPdf;
  }

  const withAdvisors = matches.find((s) => Array.isArray(s.advisors) && s.advisors.length > 0);
  if (withAdvisors) {
    base.advisors = withAdvisors.advisors;
    if (withAdvisors.advisorHeading) base.advisorHeading = withAdvisors.advisorHeading;
  }

  const withReviews = matches.find(
    (s) => (Array.isArray(s.reviews) && s.reviews.length > 0) || Boolean(s.successVideoUrl?.trim())
  );
  if (withReviews) {
    base.reviews = withReviews.reviews;
    if (withReviews.successVideoUrl) base.successVideoUrl = withReviews.successVideoUrl;
    if (withReviews.successVideoImage) base.successVideoImage = withReviews.successVideoImage;
    if (withReviews.successVideoImageAlt) base.successVideoImageAlt = withReviews.successVideoImageAlt;
    if (withReviews.successVideoImageTitle) base.successVideoImageTitle = withReviews.successVideoImageTitle;
  }

  const withTools = matches.find((s) => Array.isArray(s.toolsList) && s.toolsList.length > 0);
  if (withTools) {
    base.toolsList = withTools.toolsList;
    if (withTools.toolsHeading) base.toolsHeading = withTools.toolsHeading;
  }

  const withPathRoles = matches.find((s) => Array.isArray(s.pathRoles) && s.pathRoles.length > 0);
  if (withPathRoles) {
    base.pathRoles = withPathRoles.pathRoles;
    if (withPathRoles.pathSalariesHeading) base.pathSalariesHeading = withPathRoles.pathSalariesHeading;
    if (withPathRoles.pathSalariesDescription) base.pathSalariesDescription = withPathRoles.pathSalariesDescription;
  }

  const withCareerSupport = matches.find(
    (s) =>
      (Array.isArray(s.careerSupportItems) && s.careerSupportItems.length > 0) ||
      Boolean(s.careerSupportTitle?.trim()) ||
      Boolean(s.careerSupportDescription?.trim())
  );
  if (withCareerSupport) {
    base.careerSupportItems = withCareerSupport.careerSupportItems;
    if (withCareerSupport.careerSupportTitle) base.careerSupportTitle = withCareerSupport.careerSupportTitle;
    if (withCareerSupport.careerSupportDescription) base.careerSupportDescription = withCareerSupport.careerSupportDescription;
    if (withCareerSupport.careerSupportBrochurePdf) base.careerSupportBrochurePdf = withCareerSupport.careerSupportBrochurePdf;
    if (withCareerSupport.careerSupportBgImage) base.careerSupportBgImage = withCareerSupport.careerSupportBgImage;
  }

  return base;
}

const getCachedCourseMetadata = unstable_cache(
  async (decodedSlug: string) => {
    await connectToDatabase();
    const course = (await Course.findOne({
      $or: [
        { slug: { $regex: new RegExp(`^${escapeRegex(decodedSlug)}$`, 'i') } },
        { urlSlug: { $regex: new RegExp(`^${escapeRegex(decodedSlug)}$`, 'i') } },
      ],
    })
      .select('_id title slug urlSlug metaTitle metaDescription focusKeyword ogImage bannerImage ogImageAlt')
      .lean()) as any;

    if (!course) return null;
    const id = String(course._id);
    return {
      title: course.title || '',
      metaTitle: course.metaTitle || '',
      metaDescription: course.metaDescription || '',
      focusKeyword: course.focusKeyword || '',
      ogImageAlt: course.ogImageAlt || '',
      ogImage: stripHeavyDataUrls(course.ogImage, 'course', id, ['ogImage']),
      bannerImage: stripHeavyDataUrls(course.bannerImage, 'course', id, ['bannerImage']),
    };
  },
  ['course-detail-metadata-v1'],
  { revalidate: 60 }
);

const getCachedCoursePageData = unstable_cache(
  async (decodedSlug: string) => {
    await connectToDatabase();

    const course = (await Course.findOne({
      $or: [
        { slug: { $regex: new RegExp(`^${escapeRegex(decodedSlug)}$`, 'i') } },
        { urlSlug: { $regex: new RegExp(`^${escapeRegex(decodedSlug)}$`, 'i') } },
      ],
    }).lean()) as any;

    if (!course) {
      return null;
    }

    const rawPlainCourse = JSON.parse(JSON.stringify(course));
    const courseId = String(rawPlainCourse._id);
    const plainCourse = stripHeavyDataUrls(rawPlainCourse, 'course', courseId);

    const subId =
      typeof plainCourse.subcategory === 'string'
        ? plainCourse.subcategory.trim()
        : String(plainCourse.subcategory?._id || '').trim();
    const subName =
      typeof plainCourse.subcategory === 'string'
        ? plainCourse.subcategory.trim()
        : String(plainCourse.subcategory?.name || '').trim();
    const subTarget = subName.toLowerCase();

    const subOrConditions: any[] = [];
    if (subId && mongoose.Types.ObjectId.isValid(subId)) {
      subOrConditions.push({ _id: subId });
    }
    if (subName) {
      const subRegex = new RegExp(`^${escapeRegex(subName)}$`, 'i');
      subOrConditions.push({ name: subRegex }, { slug: subRegex });
    }
    if (plainCourse.slug) {
      const slugRegex = new RegExp(`^${escapeRegex(plainCourse.slug.trim())}$`, 'i');
      subOrConditions.push({ slug: slugRegex }, { name: slugRegex });
    }

    const [matchedSubcategoriesRaw, subLogosRaw, allCategoriesRaw, candidateCoursesRaw] = await Promise.all([
      subOrConditions.length > 0 ? SubCategory.find({ $or: subOrConditions }).lean() : Promise.resolve([]),
      SubCategory.find().select('_id name slug logoImage image').lean(),
      Category.find().select('_id name slug').lean(),
      Course.find({
        slug: { $ne: plainCourse.slug },
        isActive: { $ne: false },
        isLocationPage: { $ne: true },
      })
        .select('_id title slug category subcategory duration inrPrice usdPrice heroSubtitleLines logoImage image heroProviderLogoUrl')
        .lean(),
    ]);

    const matchedSubcategories = JSON.parse(JSON.stringify(matchedSubcategoriesRaw)).map((sub: any) =>
      stripHeavyDataUrls(sub, 'subcategory', String(sub._id))
    );
    const subLogosList = JSON.parse(JSON.stringify(subLogosRaw)).map((sub: any) =>
      stripHeavyDataUrls(sub, 'subcategory', String(sub._id))
    );
    const allCategories = JSON.parse(JSON.stringify(allCategoriesRaw));
    const candidateCourses = JSON.parse(JSON.stringify(candidateCoursesRaw)).map((c: any) =>
      stripHeavyDataUrls(c, 'course', String(c._id))
    );

    const resolvedSubcategory = mergeMatchedSubcategories(matchedSubcategories);

    const subcategoriesLogoMap: Record<string, string> = {};
    for (const sub of subLogosList) {
      const logo = sub.logoImage || sub.image || '';
      if (sub._id) subcategoriesLogoMap[String(sub._id)] = logo;
      if (sub.name) subcategoriesLogoMap[sub.name.trim().toLowerCase()] = logo;
      if (sub.slug) subcategoriesLogoMap[sub.slug.trim().toLowerCase()] = logo;
    }

    const categoriesSlugMap: Record<string, string> = {};
    for (const cat of allCategories) {
      if (cat._id && cat.slug) categoriesSlugMap[String(cat._id)] = cat.slug;
      if (cat.name && cat.slug) categoriesSlugMap[cat.name.trim().toLowerCase()] = cat.slug;
    }

    const rawCategoryKey =
      typeof plainCourse.category === 'string'
        ? plainCourse.category.trim().toLowerCase()
        : plainCourse.category?._id?.toString() || '';
    const mainCatSlug =
      categoriesSlugMap[rawCategoryKey] ||
      (typeof plainCourse.category === 'string' ? toSlug(plainCourse.category) : '');

    const targetSub = subTarget || (subId ? subId.toLowerCase() : '');
    const targetCat = rawCategoryKey;

    let filteredRelated = candidateCourses.filter((c: any) => {
      if (!targetSub) return false;
      const courseSub =
        typeof c.subcategory === 'string'
          ? c.subcategory.trim().toLowerCase()
          : c.subcategory?._id?.toString().trim().toLowerCase() || '';
      return courseSub === targetSub;
    });

    if (filteredRelated.length === 0 && targetCat) {
      filteredRelated = candidateCourses.filter((c: any) => {
        const courseCat =
          typeof c.category === 'string'
            ? c.category.trim().toLowerCase()
            : c.category?._id?.toString().trim().toLowerCase() || '';
        return courseCat === targetCat;
      });
    }

    const relatedPrograms = filteredRelated.slice(0, 3).map((prog: any) => {
      let subLogo = '';
      if (prog.subcategory) {
        const subIdStr =
          typeof prog.subcategory === 'object'
            ? prog.subcategory?._id?.toString()
            : prog.subcategory?.toString();
        const subNameStr =
          typeof prog.subcategory === 'string' ? prog.subcategory.trim().toLowerCase() : '';

        if (subIdStr && subcategoriesLogoMap[subIdStr]) {
          subLogo = subcategoriesLogoMap[subIdStr];
        } else if (subNameStr && subcategoriesLogoMap[subNameStr]) {
          subLogo = subcategoriesLogoMap[subNameStr];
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
        resolvedLogo: subLogo || prog.logoImage || prog.image || prog.heroProviderLogoUrl,
        resolvedCategorySlug: progCategorySlug,
      };
    });

    return {
      plainCourse,
      resolvedSubcategory,
      relatedPrograms,
      mainCatSlug,
    };
  },
  ['course-detail-page-v1'],
  { revalidate: 60 }
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug).trim();
  const currentPath = `/courses/${decodedSlug}`;
  const absoluteCanonical = `${baseUrl}${currentPath}`;

  const course = await getCachedCourseMetadata(decodedSlug);

  if (!course) {
    return { title: 'Course Not Found' };
  }

  const keywordArray = course.focusKeyword
    ? course.focusKeyword.split(',').map((k: string) => k.trim())
    : [];

  const rawOgImage = course.ogImage || course.bannerImage;
  const finalOgImage =
    rawOgImage && rawOgImage.startsWith('/') ? `${baseUrl}${rawOgImage}` : rawOgImage;

  return {
    title: course.metaTitle || course.title || 'Mildain Trainings',
    description: course.metaDescription || '',
    keywords: keywordArray,
    alternates: {
      canonical: absoluteCanonical,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
    openGraph: {
      title: course.metaTitle || course.title,
      description: course.metaDescription || '',
      url: absoluteCanonical,
      images: finalOgImage
        ? [
            {
              url: finalOgImage,
              alt: course.ogImageAlt || course.title || 'Mildain Trainings Course',
            },
          ]
        : [],
    },
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const decodedSlug = decodeURIComponent(slug).trim();
  const currentPath = `/courses/${decodedSlug}`;

  const [cookieStore, headerStore, pageData] = await Promise.all([
    cookies(),
    headers(),
    getCachedCoursePageData(decodedSlug),
  ]);

  if (!pageData) {
    notFound();
  }

  const { plainCourse, resolvedSubcategory, relatedPrograms, mainCatSlug } = pageData;

  const userRegion = await resolveServerRegion(cookieStore, headerStore);

  const isIndia = userRegion === 'IN';
  const amount = isIndia ? plainCourse.inrPrice || 0 : plainCourse.usdPrice || 0;
  const symbol = isIndia ? '\u20B9' : '$';

  const priceDetails = {
    symbol,
    amount,
    formatted: `${symbol}${amount}`,
  };

  let customSchema = plainCourse.schemaData || '';
  if (customSchema) {
    customSchema = customSchema.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '');
  }

  const courseProductSchema = generateCourseProductSchema(plainCourse, currentPath, isIndia);

  return (
    <div className="w-full bg-white min-h-screen flex flex-col">
      {courseProductSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: courseProductSchema }}
        />
      )}

      {customSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: customSchema }}
        />
      )}

      <div className="flex-grow bg-gradient-to-r from-[#ebf7f3]">
        <PMPHeroSection course={plainCourse} formattedCategory={plainCourse.category} />
        <CourseStickyNav />
        <StickyBottomBar />
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 py-12">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            <div className="w-full lg:w-[65%] xl:w-[70%] flex flex-col gap-12 min-w-0">
              <CourseOverview course={plainCourse} embedded />
              <CourseCurriculum course={plainCourse} subcategoryData={resolvedSubcategory} embedded />
            </div>
            <div className="w-full lg:w-[35%] xl:w-[30%] lg:sticky lg:top-[105px] h-fit z-20">
              <InquiryForm courseName={plainCourse.title || ""} inquiryType="Course Inquiry" source="Course Sidebar Form" />
            </div>
          </div>
        </div>
        <CourseTrainingOptions course={plainCourse} priceDetails={priceDetails} subcategoryData={resolvedSubcategory} />
        <CourseExamDetails course={plainCourse} subcategoryData={resolvedSubcategory} />
        <CourseBenefits course={plainCourse} isIndia={isIndia} subcategoryData={resolvedSubcategory} />
        <CourseAdvisor course={plainCourse} subcategoryData={resolvedSubcategory} />
        <CourseReviews course={plainCourse} subcategoryData={resolvedSubcategory} />
        <CourseTools course={plainCourse} subcategoryData={resolvedSubcategory} />
        <CoursePathSalaries course={plainCourse} isIndia={isIndia} subcategoryData={resolvedSubcategory} />
        <CourseCareerSupport course={plainCourse} subcategoryData={resolvedSubcategory} />
        <RelatedPrograms
          category={plainCourse.category}
          subcategory={plainCourse.subcategory}
          currentSlug={plainCourse.slug}
          isIndia={isIndia}
          initialPrograms={relatedPrograms}
          initialCategorySlug={mainCatSlug}
        />
        <CourseFAQ course={plainCourse} />
        <CategoryBlogsSection
          categoryId={typeof plainCourse.category === 'string' ? plainCourse.category : plainCourse.category?._id?.toString()}
          categorySlug={mainCatSlug || toSlug(typeof plainCourse.category === 'string' ? plainCourse.category : plainCourse.category?.slug || plainCourse.category?.name || '')}
          categoryName={typeof plainCourse.category === 'string' ? plainCourse.category : plainCourse.category?.name || mainCatSlug}
          limit={6}
        />
        <ScrollButton />
      </div>
    </div>
  );
}