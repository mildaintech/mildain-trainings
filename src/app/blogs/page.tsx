import React from 'react';
import { Metadata } from 'next';
import Link from 'next/link';
import { connectToDatabase } from '@/lib/db';
import { getDynamicSeoMetadata, getPageSchemaData } from '@/lib/seo';
import Blog from '@/models/Blog';
import Category from '@/models/Category';
import SubCategory from '@/models/SubCategory';
import '@/models/Author';
import BlogsHeader, { type BlogsHeaderCategory } from '@/components/blogs/BlogsHeader';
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
  searchParams: Promise<{ category?: string; subcategory?: string; q?: string }>;
}) {
  const sp = await searchParams;
  const activeCategorySlug = (sp.category || '').trim().toLowerCase();
  const activeSubcategorySlug = (sp.subcategory || '').trim().toLowerCase();
  const searchQuery = (sp.q || '').trim();

  await connectToDatabase();

  const [schemaData, categoriesRaw, subcategoriesRaw] = await Promise.all([
    getPageSchemaData('/blogs'),
    Category.find({ isActive: { $ne: false } }).select('name slug').sort({ name: 1 }).lean(),
    SubCategory.find({ isActive: { $ne: false } })
      .select('name slug parentCategory category')
      .sort({ name: 1 })
      .lean(),
  ]);

  const categories = JSON.parse(JSON.stringify(categoriesRaw));
  const subcategories = JSON.parse(JSON.stringify(subcategoriesRaw));

  const filter: Record<string, any> = { status: 'published' };

  let matchedCategory: any = null;
  if (activeCategorySlug) {
    matchedCategory = categories.find(
      (c: any) => (c.slug || '').toLowerCase() === activeCategorySlug
    );
    if (matchedCategory) {
      filter.categories = matchedCategory._id;
    }
  }

  let matchedSubcategory: any = null;
  if (activeSubcategorySlug) {
    matchedSubcategory = subcategories.find(
      (s: any) => (s.slug || '').toLowerCase() === activeSubcategorySlug
    );
    if (matchedSubcategory) {
      filter.subcategories = matchedSubcategory._id;
    }
  }

  if (searchQuery) {
    const regex = new RegExp(searchQuery, 'i');
    filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
  }

  const blogsRaw = await Blog.find(filter)
    .select(
      'title slug excerpt coverImage coverImageAlt coverImageTitle author categories subcategories publishedAt views readTime isFeatured'
    )
    .populate('author', 'name slug image imageAlt designation')
    .populate('categories', 'name slug')
    .populate('subcategories', 'name slug')
    .sort({ publishedAt: -1 })
    .lean();

  const blogs = JSON.parse(JSON.stringify(blogsRaw));

  const featuredBlog =
    !activeCategorySlug && !activeSubcategorySlug && !searchQuery
      ? blogs.find((b: any) => b.isFeatured) || blogs[0]
      : null;

  const visibleSubcategories = matchedCategory
    ? subcategories.filter((sub: any) => {
        const ref = sub.parentCategory ?? sub.category;
        const subCatId = typeof ref === 'object' ? ref?._id?.toString() : ref?.toString();
        return subCatId === String(matchedCategory._id);
      })
    : [];

  const headerCategories: BlogsHeaderCategory[] = [
    { label: 'All Categories', href: '/blogs' },
    ...categories.map((cat: any) => ({
      label: cat.name,
      href: `/blogs?category=${encodeURIComponent(cat.slug)}`,
    })),
  ];

  const activeCategoryHref = activeCategorySlug
    ? `/blogs?category=${encodeURIComponent(activeCategorySlug)}`
    : '/blogs';

  return (
    <div className="w-full min-h-screen flex flex-col bg-background">
      {schemaData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: schemaData }}
        />
      )}

      <BlogsHeader
        totalPosts={blogs.length}
        categories={headerCategories}
        activeCategory={activeCategoryHref}
        searchQuery={searchQuery}
        searchAction="/blogs"
      />

      {visibleSubcategories.length > 0 && (
        <div className="border-b border-border bg-card">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground mr-1">
              Subcategories:
            </span>
            <Link
              href={`/blogs?category=${encodeURIComponent(activeCategorySlug)}`}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                !activeSubcategorySlug
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              }`}
            >
              All
            </Link>
            {visibleSubcategories.map((sub: any) => {
              const isSubSelected = (sub.slug || '').toLowerCase() === activeSubcategorySlug;
              return (
                <Link
                  key={String(sub._id)}
                  href={`/blogs?category=${encodeURIComponent(activeCategorySlug)}&subcategory=${encodeURIComponent(sub.slug)}`}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                    isSubSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {sub.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12 space-y-12 flex-grow">
        {featuredBlog && <FeaturedBlogCard blog={featuredBlog} />}
        <BlogsGrid blogs={blogs} />
      </div>

      <ScrollButton />
      <StickyBottomBar />
    </div>
  );
}