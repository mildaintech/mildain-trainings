'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

interface CarouselArticle {
  id: string;
  title: string;
  slug: string;
  description: string;
  bgOverlay: string;
  image: string;
  fallbackImage: string;
}

interface DynamicBlog {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  metaDescription?: string;
  coverImage?: string;
  featuredImage?: string;
  image?: string;
  bannerImage?: string;
  thumbnail?: string;
}

const OVERLAY_GRADIENTS = [
  "from-[#005A9C] via-[#005A9C]/90 to-transparent",
  "from-[#7A1F3D] via-[#7A1F3D]/90 to-transparent",
  "from-[#8B6508] via-[#8B6508]/90 to-transparent",
];

const resolveBlogImage = (blog: DynamicBlog, fallback: string) => {
  const candidates = [
    blog.coverImage,
    blog.featuredImage,
    blog.image,
    blog.bannerImage,
    blog.thumbnail,
  ];
  for (const item of candidates) {
    if (typeof item === 'string' && item.trim().length > 0) {
      return item.trim();
    }
  }
  return fallback;
};

export default function InsightsCarousel() {
  const [articles, setArticles] = useState<CarouselArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardsToShow, setCardsToShow] = useState(3);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    let active = true;

    async function loadBlogs() {
      try {
        let res = await fetch("/api/blogs?home=true", { cache: "no-store" });
        let data = res.ok ? await res.json() : null;
        let list: DynamicBlog[] = Array.isArray(data?.blogs) ? data.blogs : [];

        if (list.length === 0) {
          res = await fetch("/api/blogs?limit=9", { cache: "no-store" });
          data = res.ok ? await res.json() : null;
          list = Array.isArray(data?.blogs) ? data.blogs : [];
        }

        if (active && list.length > 0) {
          const mapped: CarouselArticle[] = list.map((blog, index) => {
            const fallbackImage = `/images/blog/blog-${(index % 3) + 1}.webp`;
            return {
              id: blog._id,
              title: blog.title,
              slug: blog.slug,
              description: blog.excerpt || blog.metaDescription || "",
              bgOverlay: OVERLAY_GRADIENTS[index % OVERLAY_GRADIENTS.length],
              image: resolveBlogImage(blog, fallbackImage),
              fallbackImage,
            };
          });
          setArticles(mapped);
          setCurrentIndex(0);
        }
      } catch {} finally {
        if (active) setLoading(false);
      }
    }

    loadBlogs();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setCardsToShow(1);
      } else if (window.innerWidth < 1024) {
        setCardsToShow(2);
      } else {
        setCardsToShow(3);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const maxIndex = Math.max(0, articles.length - cardsToShow);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  useEffect(() => {
    if (loading || isPaused || articles.length <= cardsToShow) return;

    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 4000);

    return () => window.clearInterval(timer);
  }, [loading, isPaused, articles.length, cardsToShow, maxIndex]);

  if (!loading && articles.length === 0) {
    return null;
  }

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsPaused(true);
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchEndX.current !== null && maxIndex > 0) {
      const distance = touchStartX.current - touchEndX.current;
      if (distance > 40) {
        handleNext();
      } else if (distance < -40) {
        handlePrev();
      }
    }
    touchStartX.current = null;
    touchEndX.current = null;
    setIsPaused(false);
  };

  return (
    <section className="w-full flex flex-col py-10 md:py-15 bg-secondary/5">

      <div className="w-full pb-10 md:pb-12 text-center px-6">
        <h2 className="mb-0">
          Upskill for <span className="text-primary">Career Growth</span>
        </h2>
      </div>

      <div
        className="w-full relative group/carousel"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="w-full overflow-hidden">
          {loading ? (
            <div className="flex">
              {[0, 1, 2].map((item) => (
                <div
                  key={item}
                  className="w-full sm:w-1/2 lg:w-1/3 flex-none h-[20rem] md:h-[26rem] bg-muted/60 animate-pulse border-r border-border/20 last:border-r-0 p-6 md:p-10 flex flex-col"
                >
                  <div className="h-8 bg-muted rounded w-3/4 mb-4" />
                  <div className="w-16 h-1 bg-muted mb-5" />
                  <div className="space-y-2 mb-6">
                    <div className="h-4 bg-muted rounded w-full" />
                    <div className="h-4 bg-muted rounded w-5/6" />
                    <div className="h-4 bg-muted rounded w-2/3" />
                  </div>
                  <div className="mt-auto h-11 bg-muted rounded-sm w-[150px]" />
                </div>
              ))}
            </div>
          ) : (
            <div
              className="flex transition-transform duration-500 ease-in-out will-change-transform"
              style={{ transform: `translate3d(-${currentIndex * (100 / cardsToShow)}%, 0, 0)` }}
            >
              {articles.map((article) => (
                <div
                  key={article.id}
                  className="w-full sm:w-1/2 lg:w-1/3 flex-none relative h-[20rem] md:h-[26rem] overflow-hidden group border-r border-border/20 last:border-r-0 text-white"
                >
                  <Image
                    src={failedImages[article.id] ? article.fallbackImage : article.image}
                    alt={article.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    loading="lazy"
                    unoptimized
                    onError={() => {
                      setFailedImages((prev) =>
                        prev[article.id] ? prev : { ...prev, [article.id]: true }
                      );
                    }}
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />

                  <div className={`absolute inset-0 bg-gradient-to-r ${article.bgOverlay} transition-opacity duration-500 group-hover:opacity-0`} />

                  <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                  <div className="absolute inset-0 p-6 md:p-10 flex flex-col z-10 w-full md:w-11/12">
                    <h3 className="text-xl sm:text-2xl lg:text-3xl mb-4 line-clamp-3 text-white">
                      {article.title}
                    </h3>

                    <div className="w-16 h-1 bg-[#199d5a] mb-5" />

                    <p className="text-lg sm:text-xl lg:text-xl line-clamp-4 mb-6 text-white/90">
                      {article.description}
                    </p>

                    <div className="mt-auto">
                      <Link
                        href={`/blogs/${article.slug}`}
                        className="bg-btn-gradient text-primary-foreground hover:opacity-95 transition-all px-2 py-2.5 rounded-sm flex items-center justify-center gap-2 shadow-sm w-[150px]"
                      >
                        Read More <ArrowRight size={20} strokeWidth={2.5} />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {!loading && articles.length > cardsToShow && (
          <>
            <button
              type="button"
              aria-label="Previous article"
              onClick={handlePrev}
              className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-background flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-all shadow-lg z-20 opacity-90 lg:opacity-0 lg:group-hover/carousel:opacity-100 border border-border cursor-pointer"
            >
              <ChevronLeft size={24} strokeWidth={2} />
            </button>
            <button
              type="button"
              aria-label="Next article"
              onClick={handleNext}
              className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-background flex items-center justify-center text-primary hover:bg-primary hover:text-primary-foreground transition-all shadow-lg z-20 opacity-90 lg:opacity-0 lg:group-hover/carousel:opacity-100 border border-border cursor-pointer"
            >
              <ChevronRight size={24} strokeWidth={2} />
            </button>
          </>
        )}
      </div>
    </section>
  );
}