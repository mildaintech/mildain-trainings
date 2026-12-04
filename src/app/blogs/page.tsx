import React from 'react';
import { Metadata } from 'next';
import { connectToDatabase } from '@/lib/db';
import { getDynamicSeoMetadata, getPageSchemaData } from '@/lib/seo';
import Blog from '@/models/Blog';
import Category from '@/models/Category';
import '@/models/Author';
import BlogsHeader from '@/components/blogs/BlogsHeader';
import BlogCategoryGrid from '@/components/blogs/BlogCategoryGrid';
import FeaturedBlogCard from '@/components/blogs/FeaturedBlogCard';
import BlogsGrid from '@/components/blogs/BlogsGrid';
import { ScrollButton } from '@/components/layout/ScrollButton';
import StickyBottomBar from '@/components/shared/StickyBottomBar';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getDynamicSeoMetadata('/blogs');
  return {
    ...seo,
    title: seo?.title || 'Blogs & Industry Insights | Mildain Trainings',
    description:
      seo?.description ||
      'Explore expert articles, certification guides, career roadmaps, and industry insights across Cyber Security, AI, Cloud Computing, Data Science, and Enterprise Technologies.',
    alternates: seo?.alternates || {
      canonical: 'https://mildaintrainings.com/blogs',
    },
  };
}

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const sp = await searchParams;
  const searchQuery = (sp.q || '').trim();

  await connectToDatabase();

  const filter: Record<string, any> = { status: 'published' };

  if (searchQuery) {
    const regex = new RegExp(searchQuery, 'i');
    filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
  }

  const [schemaData, categoriesRaw, blogsRaw, categoryCountsRaw] = await Promise.all([
    getPageSchemaData('/blogs'),
    Category.find({ isActive: { $ne: false } })
      .select('name slug displayOrder')
      .sort({ displayOrder: 1, name: 1 })
      .lean(),
    Blog.find(filter)
      .select(
        'title slug excerpt coverImage coverImageAlt coverImageTitle author categories publishedAt views readTime isFeatured'
      )
      .populate('author', 'name slug image imageAlt designation')
      .populate('categories', 'name slug')
      .sort({ publishedAt: -1 })
      .lean(),
    Blog.aggregate([
      { $match: { status: 'published' } },
      { $unwind: '$categories' },
      { $group: { _id: '$categories', count: { $sum: 1 } } },
    ]),
  ]);

  const countMap = new Map<string, number>();
  categoryCountsRaw.forEach((item: any) => {
    if (item._id) countMap.set(String(item._id), item.count);
  });

  const categories = JSON.parse(JSON.stringify(categoriesRaw)).map((cat: any) => ({
    ...cat,
    blogCount: countMap.get(String(cat._id)) || 0,
  }));

  const blogs = JSON.parse(JSON.stringify(blogsRaw));

  const featuredBlog = !searchQuery
    ? blogs.find((b: any) => b.isFeatured) || blogs[0]
    : null;

  return (
    <div className="w-full min-h-screen flex flex-col bg-slate-50/70">
      {schemaData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaData }}
        />
      )}

      <BlogsHeader
        totalPosts={blogs.length}
        searchQuery={searchQuery}
        searchAction="/blogs"
      />

      <BlogCategoryGrid categories={categories} />

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-12 flex-grow">
        {featuredBlog && <FeaturedBlogCard blog={featuredBlog} />}
        <BlogsGrid blogs={blogs} />
      </div>

      <ScrollButton />
      <StickyBottomBar />
    </div>
  );
}