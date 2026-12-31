import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connectToDatabase } from '@/lib/db';
import Blog from '@/models/Blog';
import Category from '@/models/Category';
import '@/models/Author';
import CategoryArchiveView from '@/components/blogs/CategoryArchiveView';
import { ScrollButton } from '@/components/layout/ScrollButton';
import StickyBottomBar from '@/components/shared/StickyBottomBar';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cleanSlug = decodeURIComponent(slug).trim().toLowerCase();

  await connectToDatabase();

  const category = await Category.findOne({ slug: cleanSlug })
    .select('name description blogMetaTitle blogMetaDescription blogFocusKeyword ogImage')
    .lean();

  if (!category) {
    return {
      title: 'Blog Category | Mildain Trainings',
    };
  }

  const c = category as any;
  return {
    title: c.blogMetaTitle || `${c.name} Blogs & Articles | Mildain Trainings`,
    description:
      c.blogMetaDescription || `Explore expert articles, tutorials, and guides on ${c.name} by Mildain Trainings.` ||
      `Explore expert articles, tutorials, and guides on ${c.name} by Mildain Trainings.`,
    keywords: c.blogFocusKeyword || `${c.name} Blogs`,
    alternates: {
      canonical: `https://mildaintrainings.com/category/${cleanSlug}`,
    },
    openGraph: {
      title: c.blogMetaTitle || `${c.name} Blogs | Mildain Trainings`,
      description: c.blogMetaDescription || `Explore expert articles, tutorials, and guides on ${c.name} by Mildain Trainings.` || undefined,
      images: c.ogImage ? [c.ogImage] : undefined,
    },
  };
}

export default async function BlogCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cleanSlug = decodeURIComponent(slug).trim().toLowerCase();

  await connectToDatabase();

  const [categoryRaw, allCategoriesRaw] = await Promise.all([
    Category.findOne({ slug: cleanSlug }).lean(),
    Category.find({ isActive: { $ne: false } })
      .select('name slug displayOrder')
      .sort({ displayOrder: 1, name: 1 })
      .lean(),
  ]);

  if (!categoryRaw) {
    notFound();
  }

  const category = JSON.parse(JSON.stringify(categoryRaw));
  const allCategories = JSON.parse(JSON.stringify(allCategoriesRaw));

  const categoryBlogsRaw = await Blog.find({
    status: 'published',
    categories: category._id,
  })
    .select(
      'title slug excerpt coverImage coverImageAlt coverImageTitle author publishedAt views readTime'
    )
    .populate('author', 'name slug image imageAlt')
    .sort({ publishedAt: -1 })
    .lean();

  const categoryBlogs = JSON.parse(JSON.stringify(categoryBlogsRaw));

  return (
    <div className="w-full min-h-screen flex flex-col bg-slate-50/70">
      {category.schemaData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: category.schemaData }}
        />
      )}

      <CategoryArchiveView
        category={category}
        blogs={categoryBlogs}
        allCategories={allCategories}
      />

      <ScrollButton />
      <StickyBottomBar />
    </div>
  );
}