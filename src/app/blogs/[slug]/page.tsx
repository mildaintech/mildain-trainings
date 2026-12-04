import React from 'react';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { connectToDatabase } from '@/lib/db';
import Blog from '@/models/Blog';
import Category from '@/models/Category';
import '@/models/Author';
import BlogDetailView from '@/components/blogs/BlogDetailView';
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

  const category = await Category.findOne({ slug: cleanSlug })
    .select('name description metaTitle metaDescription focusKeyword ogImage')
    .lean();

  if (category) {
    const c = category as any;
    return {
      title: c.metaTitle || `${c.name} Blogs & Articles | Mildain Trainings`,
      description:
        c.metaDescription ||
        c.description ||
        `Explore expert articles, tutorials, and guides on ${c.name} by Mildain Trainings.`,
      keywords: c.focusKeyword || undefined,
      alternates: {
        canonical: `https://mildaintrainings.com/blogs/${cleanSlug}`,
      },
      openGraph: {
        title: c.metaTitle || `${c.name} Blogs | Mildain Trainings`,
        description: c.metaDescription || c.description || undefined,
        images: c.ogImage ? [c.ogImage] : undefined,
      },
    };
  }

  return {
    title: 'Blog | Mildain Trainings',
  };
}

export default async function BlogOrCategoryPage({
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

  const allCategories = JSON.parse(JSON.stringify(allCategoriesRaw));

  if (blogRaw) {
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
      <div className="w-full min-h-screen flex flex-col bg-background">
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

  const categoryRaw = await Category.findOne({ slug: cleanSlug }).lean();

  if (categoryRaw) {
    const category = JSON.parse(JSON.stringify(categoryRaw));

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
      <div className="w-full min-h-screen flex flex-col bg-background">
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

  notFound();
}