import React from "react";
import { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { notFound } from "next/navigation";
import { connectToDatabase } from "@/lib/db";
import Category from "@/models/Category";
import SubCategory from "@/models/SubCategory";
import Course from "@/models/Course";
import CategoryPageClient from "@/components/category/CategoryPageClient";
import CategoryBlogsSection from "@/components/blogs/CategoryBlogsSection";

export const revalidate = 60;

const getCachedCategoryBundle = unstable_cache(
  async (categorySlug: string) => {
    await connectToDatabase();

    const categoryDoc = (await Category.findOne({ slug: categorySlug }).lean()) as any;
    if (!categoryDoc) {
      return null;
    }

    const escapedName = (categoryDoc.name || "")
      .trim()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const [subcategoriesDocs, coursesDocs] = await Promise.all([
      SubCategory.find({
        parentCategory: categoryDoc._id,
      })
        .sort({ createdAt: -1 })
        .lean(),
      Course.find({
        isActive: { $ne: false },
        isLocationPage: { $ne: true },
        category: { $regex: new RegExp(`^${escapedName}$`, "i") },
        slug: { $not: /(?:^|-)(?:in-)?(?:noida|delhi|ncr|gurgaon|gurugram)(?:$|-)/i },
        title: { $not: /\b(?:in\s+)?(?:noida|delhi|delhi[\s-]*ncr|gurgaon|gurugram)\b/i },
      })
        .select(
          "_id title slug category provider duration cohortStarts badge image bannerImage logoImage displayOrder isLocationPage"
        )
        .sort({ displayOrder: 1, createdAt: -1 })
        .lean(),
    ]);

    return {
      category: JSON.parse(JSON.stringify(categoryDoc)),
      subcategories: JSON.parse(JSON.stringify(subcategoriesDocs)),
      courses: JSON.parse(JSON.stringify(coursesDocs)),
    };
  },
  ["dynamic-category-page"],
  { revalidate: 60 }
);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}): Promise<Metadata> {
  const { categorySlug } = await params;
  const bundle = await getCachedCategoryBundle(categorySlug);

  if (!bundle?.category) {
    return {};
  }

  const category = bundle.category;
  const title = category.metaTitle || category.headerTitle || category.name;
  const description = category.metaDescription || category.description || "";
  const isBase64Og = category.ogImage && category.ogImage.startsWith("data:image");
  const isBase64Banner = category.bannerImage && category.bannerImage.startsWith("data:image");
  const ogImageUrl = !isBase64Og && category.ogImage
    ? category.ogImage
    : !isBase64Banner && category.bannerImage
      ? category.bannerImage
      : "";

  return {
    title,
    description,
    keywords: category.focusKeyword ? [category.focusKeyword] : [],
    alternates: {
      canonical: `/${categorySlug}`,
    },
    openGraph: {
      title: category.ogImageTitle || title,
      description,
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              alt: category.ogImageAlt || title,
            },
          ]
        : [],
    },
    twitter: {
      card: ogImageUrl ? "summary_large_image" : "summary",
      title,
      description,
      images: ogImageUrl ? [ogImageUrl] : [],
    },
  };
}

export default async function DynamicCategoryPage({
  params,
}: {
  params: Promise<{ categorySlug: string }>;
}) {
  const { categorySlug } = await params;
  const bundle = await getCachedCategoryBundle(categorySlug);

  if (!bundle?.category) {
    notFound();
  }

  const { category, subcategories, courses } = bundle;

  return (
    <>
      {category.schemaData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: category.schemaData }}
        />
      )}
      <CategoryPageClient
        category={category}
        subcategories={subcategories}
        courses={courses}
      />
      <CategoryBlogsSection
        categoryId={category._id}
        categorySlug={categorySlug}
        categoryName={category.name}
        limit={6}
      />
    </>
  );
}