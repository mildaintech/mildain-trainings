'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Play, ChevronLeft, ChevronRight, Quote, X } from 'lucide-react';

function resolveMediaLabel(
  alt?: string,
  title?: string,
  fallback?: string,
  src?: string
): string {
  const explicit = (alt || title || '').trim();
  if (explicit) return explicit;
  if (fallback && fallback.trim()) return fallback.trim();
  if (src && !src.startsWith('data:')) {
    const filePart = src.split('?')[0].split('/').pop() || '';
    const baseName = filePart.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
    if (baseName) return baseName;
  }
  return 'Mildain Alumni';
}

function resolveSafeImageSrc(src?: string): string {
  if (!src) return '';
  const trimmed = src.trim();
  if (trimmed.startsWith('data:')) return '';
  return trimmed;
}

export default function CourseReviews({
  course,
  subcategoryData: initialSubcategoryData,
}: {
  course?: any;
  subcategoryData?: any;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isVideoOpen, setIsVideoOpen] = useState(false);
  const [fetchedSubcategoryData, setFetchedSubcategoryData] = useState<any>(null);
  const [isPaused, setIsPaused] = useState(false);

  const hasServerSubcategory = initialSubcategoryData !== undefined;

  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (hasServerSubcategory) return;
    if (!course?.subcategory && !course?.slug) return;

    let active = true;

    fetch('/api/admin/subcategories')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        const subcategories = Array.isArray(data) ? data : data.data || [];
        const subId =
          typeof course.subcategory === 'string'
            ? course.subcategory
            : course.subcategory?._id || '';
        const subTarget =
          typeof course.subcategory === 'string'
            ? course.subcategory.trim().toLowerCase()
            : (course.subcategory?.name || '').trim().toLowerCase();
        const slugTarget = (course.slug || '').trim().toLowerCase();

        const matches = subcategories.filter((s: any) => {
          const sName = (s.name || '').trim().toLowerCase();
          const sSlug = (s.slug || '').trim().toLowerCase();
          return (
            (subTarget && (sName === subTarget || sSlug === subTarget)) ||
            (subId && s._id === subId) ||
            (slugTarget && (sSlug === slugTarget || sName === slugTarget))
          );
        });

        const selectedSub =
          matches.find(
            (s: any) =>
              (Array.isArray(s.reviews) && s.reviews.length > 0) ||
              Boolean(s.successVideoUrl?.trim())
          ) ||
          matches[0] ||
          null;

        setFetchedSubcategoryData(selectedSub);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [hasServerSubcategory, course?.subcategory, course?.slug]);

  const subcategoryData = hasServerSubcategory ? initialSubcategoryData : fetchedSubcategoryData;

  const reviews =
    Array.isArray(subcategoryData?.reviews) && subcategoryData.reviews.length > 0
      ? subcategoryData.reviews
      : Array.isArray(course?.reviews) && course.reviews.length > 0
      ? course.reviews
      : [];

  const cardsToShow = isMobile ? 1 : 2;
  const maxIndex = Math.max(0, reviews.length - cardsToShow);

  useEffect(() => {
    setCurrentIndex(0);
  }, [reviews.length]);

  useEffect(() => {
    setCurrentIndex((prev) => Math.min(prev, maxIndex));
  }, [maxIndex]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1));
  }, [maxIndex]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
  }, [maxIndex]);

  useEffect(() => {
    if (isPaused || maxIndex <= 0) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1));
    }, 3000);

    return () => clearInterval(interval);
  }, [isPaused, maxIndex]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsPaused(true);
    touchEndX.current = null;
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current !== null && touchEndX.current !== null) {
      const distance = touchStartX.current - touchEndX.current;
      const minSwipeDistance = 40;

      if (distance > minSwipeDistance) {
        handleNext();
      } else if (distance < -minSwipeDistance) {
        handlePrev();
      }
    }

    touchStartX.current = null;
    touchEndX.current = null;
    setIsPaused(false);
  };

  if (!course) return null;

  const videoImage =
    resolveSafeImageSrc(subcategoryData?.successVideoImage || course.successVideoImage) ||
    '/images/home/success-story.webp';

  const videoImageLabel = resolveMediaLabel(
    subcategoryData?.successVideoImageAlt || course.successVideoImageAlt,
    subcategoryData?.successVideoImageTitle || course.successVideoImageTitle,
    'Mildain Alumni Success Story',
    videoImage
  );

  const videoUrl = subcategoryData?.successVideoUrl || course.successVideoUrl || '';

  if (reviews.length === 0 && !videoUrl) return null;

  const getYoutubeEmbedUrl = (url: string) => {
    if (!url) return '';
    let videoId = '';
    if (url.includes('youtube.com/watch?v=')) {
      videoId = url.split('v=')[1].split('&')[0];
    } else if (url.includes('youtu.be/')) {
      videoId = url.split('youtu.be/')[1].split('?')[0];
    } else if (url.includes('youtube.com/embed/')) {
      return url;
    } else if (url.includes('youtube-nocookie.com/embed/')) {
      return url;
    }
    return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1` : '';
  };

  const embedUrl = getYoutubeEmbedUrl(videoUrl);

  return (
    <>
      <section id="reviews" className="py-16 md:py-24 bg-background overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-primary/5 to-transparent pointer-events-none" />

        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 relative z-10">
          <h2 className="text-center mb-10 lg:mb-14">
            Real Stories of <span className="text-primary">Mildain Learners</span> at Top Corporations
          </h2>

          <div
            onClick={() => {
              if (embedUrl) setIsVideoOpen(true);
            }}
            className={`relative w-full aspect-video lg:aspect-[2.5/1] rounded-2xl overflow-hidden shadow-xl bg-muted border border-border/50 ${
              embedUrl ? 'cursor-pointer group' : ''
            }`}
          >
            <img
              src={videoImage}
              alt={videoImageLabel}
              title={videoImageLabel}
              loading="eager"
              decoding="async"
              className={`w-full h-full object-cover transition-transform duration-700 ${
                embedUrl ? 'group-hover:scale-105' : ''
              }`}
            />

            {embedUrl && (
              <div className="absolute inset-0 bg-black/10 group-hover:bg-black/30 transition-colors duration-500" />
            )}

            <div className="absolute top-6 left-0 bg-btn-gradient text-primary-foreground px-6 py-2.5 rounded-r-md font-bold tracking-wide shadow-md z-10 uppercase text-sm md:text-base">
              Success story
            </div>

            <div className="absolute top-6 right-8 z-10 flex items-center">
              <img
                src="/images/logo/logo.webp"
                alt="Mildain Trainings Logo"
                title="Mildain Trainings Logo"
                width={140}
                height={40}
                loading="eager"
                decoding="async"
                className="h-7 md:h-9 w-auto object-contain drop-shadow-md"
              />
            </div>

            {embedUrl && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
                <div className="w-16 h-16 md:w-20 md:h-20 bg-primary/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(46,97,87,0.5)] transition-all duration-300 group-hover:scale-110 group-hover:bg-primary border border-primary-foreground/20">
                  <Play
                    className="text-primary-foreground w-8 h-8 md:w-10 md:h-10 ml-1.5"
                    fill="currentColor"
                    strokeWidth={0}
                  />
                </div>
              </div>
            )}
          </div>

          {reviews.length > 0 && (
            <div
              className="relative mt-16 md:mt-24 w-full"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="overflow-hidden md:px-10 lg:px-12 touch-pan-y select-none">
                <div
                  className="flex transition-transform duration-700 ease-in-out"
                  style={{ transform: `translateX(-${currentIndex * (100 / cardsToShow)}%)` }}
                >
                  {reviews.map((test: any, index: number) => {
                    const reviewerSrc = resolveSafeImageSrc(test.image);
                    const reviewerLabel = resolveMediaLabel(
                      test.imageAlt,
                      test.imageTitle,
                      test.name || 'Reviewer',
                      reviewerSrc
                    );
                    const companyLogoSrc = resolveSafeImageSrc(test.logo);
                    const companyLogoLabel = resolveMediaLabel(
                      test.logoAlt,
                      test.logoTitle,
                      test.role || 'Company Logo',
                      companyLogoSrc
                    );

                    return (
                      <div
                        key={test.id || index}
                        className="w-full lg:w-1/2 flex-shrink-0 px-2 sm:px-3 md:px-4 flex py-4"
                      >
                        <div className="bg-card border border-border/80 bg-secondary/5 rounded-2xl px-6 py-6 sm:px-8 md:px-10 md:py-8 flex flex-col w-full h-full shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_8px_30px_rgba(46,97,87,0.08)] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden group/card">
                          <Quote
                            className="absolute top-6 right-6 w-20 h-20 text-primary/5 -rotate-12 group-hover/card:text-primary/10 group-hover/card:rotate-0 transition-all duration-500"
                            strokeWidth={1}
                          />

                          <div className="flex items-start gap-5 md:gap-6 relative z-10">
                            <div className="relative w-16 h-16 md:w-20 md:h-20 rounded-full overflow-hidden shrink-0 border-[3px] border-primary/10 shadow-sm bg-background group-hover/card:border-primary/30 transition-colors duration-300 flex items-center justify-center">
                              {reviewerSrc ? (
                                <img
                                  src={reviewerSrc}
                                  alt={reviewerLabel}
                                  title={reviewerLabel}
                                  loading="lazy"
                                  decoding="async"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <span className="text-muted-foreground font-bold text-2xl">
                                  {test.name?.charAt(0) || 'U'}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-col pt-1">
                              <h4 className="mb-0">{test.name}</h4>
                              <p className="text-[1.2rem] text-foreground/80 mt-1 mb-0 opacity-90">
                                {test.role}
                              </p>
                              {companyLogoSrc && (
                                <div className="h-10 md:h-12 w-auto mt-2 inline-flex items-center justify-start max-w-fit">
                                  <img
                                    src={companyLogoSrc}
                                    alt={companyLogoLabel}
                                    title={companyLogoLabel}
                                    loading="lazy"
                                    decoding="async"
                                    className="h-full w-auto object-contain"
                                  />
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="relative z-10 mt-8">
                            {test.quote && (
                              <p className="italic font-semibold text-foreground/90 mb-0">
                                {test.quote}
                              </p>
                            )}

                            {test.quote && test.text && (
                              <div className="w-12 h-1 bg-primary/20 my-5 rounded-full group-hover/card:bg-primary/60 group-hover/card:w-20 transition-all duration-500" />
                            )}

                            {test.text && (
                              <p className="text-[1.3rem] mb-0 opacity-80 leading-relaxed text-justify">
                                {test.text}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {reviews.length > cardsToShow && (
                <>
                  <button
                    type="button"
                    aria-label="Previous review"
                    onClick={handlePrev}
                    className="hidden md:flex absolute left-0 lg:-left-3 top-1/2 -translate-y-1/2 w-12 h-12 lg:w-14 lg:h-14 rounded-full border border-border items-center justify-center text-muted-foreground hover:text-primary-foreground hover:border-primary hover:bg-primary transition-all bg-background shadow-lg z-20 cursor-pointer"
                  >
                    <ChevronLeft size={28} strokeWidth={2} />
                  </button>

                  <button
                    type="button"
                    aria-label="Next review"
                    onClick={handleNext}
                    className="hidden md:flex absolute right-0 lg:-right-3 top-1/2 -translate-y-1/2 w-12 h-12 lg:w-14 lg:h-14 rounded-full border border-border items-center justify-center text-muted-foreground hover:text-primary-foreground hover:border-primary hover:bg-primary transition-all bg-background shadow-lg z-20 cursor-pointer"
                  >
                    <ChevronRight size={28} strokeWidth={2} />
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {isVideoOpen && embedUrl && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-background/95 backdrop-blur-sm p-4 sm:p-6 md:p-8"
          onClick={() => setIsVideoOpen(false)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsVideoOpen(false);
            }}
            aria-label="Close video modal"
            className="absolute top-4 right-4 md:top-8 md:right-8 z-[10000] w-10 h-10 md:w-12 md:h-12 bg-muted/50 hover:bg-destructive rounded-full flex items-center justify-center text-foreground hover:text-destructive-foreground transition-all shadow-lg border border-border cursor-pointer"
          >
            <X size={24} strokeWidth={2.5} />
          </button>

          <div
            className="relative w-full max-w-[900px] aspect-video rounded-lg md:rounded-2xl overflow-hidden shadow-2xl bg-card border border-border"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              src={embedUrl}
              className="absolute inset-0 w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}
    </>
  );
}
