import React from 'react';
import { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { connectToDatabase } from '@/lib/db';
import Blog from '@/models/Blog';
import Category from '@/models/Category';
import '@/models/Author';
import BlogDetailView from '@/components/blogs/BlogDetailView';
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

  const blog = await Blog.findOne({ slug: cleanSlug, status: 'published' })
    .select('title excerpt metaTitle metaDescription focusKeywords ogImage coverImage')
    .lean();

  if (blog) {
    const b = blog as any;
    return {
      title: b.metaTitle || `${b.title} | Mildain Trainings`,
      description: b.metaDescription || b.excerpt || b.title,
      keywords: b.focusKeywords || undefined,
      alternates: {
        canonical: `https://mildaintrainings.com/blogs/${cleanSlug}`,
      },
      openGraph: {
        title: b.metaTitle || b.title,
        description: b.metaDescription || b.excerpt || b.title,
        images: b.ogImage || b.coverImage ? [b.ogImage || b.coverImage] : undefined,
      },
    };
  }

  return {
    title: 'Blog | Mildain Trainings',
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cleanSlug = decodeURIComponent(slug).trim().toLowerCase();

  await connectToDatabase();

  const [blogRaw, allCategoriesRaw] = await Promise.all([
    Blog.findOne({ slug: cleanSlug, status: 'published' })
      .populate('author', 'name slug image imageAlt imageTitle designation description')
      .populate('categories', 'name slug')
      .lean(),
    Category.find({ isActive: { $ne: false } })
      .select('name slug displayOrder')
      .sort({ displayOrder: 1, name: 1 })
      .lean(),
  ]);

  if (!blogRaw) {
    const matchedCategory = await Category.findOne({ slug: cleanSlug }).select('slug').lean();
    if (matchedCategory) {
      redirect(`/blogs/blogs/category/${encodeURIComponent((matchedCategory as any).slug)}`);
    }
    notFound();
  }

  const allCategories = JSON.parse(JSON.stringify(allCategoriesRaw));
  const blog = JSON.parse(JSON.stringify(blogRaw));

  Blog.updateOne({ _id: blog._id }, { $inc: { views: 1 } }).exec().catch(() => {});

  const primaryCategory =
    Array.isArray(blog.categories) && blog.categories.length > 0
      ? blog.categories[0]
      : null;

  let categoryBlogCount = 0;
  let relatedBlogs: any[] = [];

  if (primaryCategory?._id) {
    const [count, relatedRaw] = await Promise.all([
      Blog.countDocuments({
        status: 'published',
        categories: primaryCategory._id,
      }),
      Blog.find({
        status: 'published',
        categories: primaryCategory._id,
        _id: { $ne: blog._id },
      })
        .select('title slug excerpt coverImage coverImageAlt coverImageTitle publishedAt views')
        .sort({ publishedAt: -1 })
        .limit(4)
        .lean(),
    ]);

    categoryBlogCount = count;
    relatedBlogs = JSON.parse(JSON.stringify(relatedRaw));
  }

  return (
    <div className="w-full min-h-screen flex flex-col bg-slate-50/70">
      {blog.customSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: blog.customSchema }}
        />
      )}

      <BlogDetailView
        blog={blog}
        primaryCategory={primaryCategory}
        categoryBlogCount={categoryBlogCount}
        allCategories={allCategories}
        relatedBlogs={relatedBlogs}
      />

      <ScrollButton />
      <StickyBottomBar />
    </div>
  );
}