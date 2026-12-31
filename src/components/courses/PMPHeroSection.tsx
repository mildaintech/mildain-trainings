'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Star, Shield, ChevronRight, Play, X } from 'lucide-react';
import HeroInquiryModalButton from './HeroInquiryModalButton';
import CorporateQuoteModalButton from './CorporateQuoteModalButton';

function getYouTubeEmbedUrl(rawUrl?: string): string {
  const url = (rawUrl || '').trim();
  if (!url) return '';
  const match = url.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/
  );
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}?autoplay=1&rel=0`;
  }
  return '';
}

function normalizeProviderLogoUrl(rawUrl?: string): string {
  const url = String(rawUrl || '').trim();
  if (!url) return '';
  const withoutOrigin = url.replace(/^https?:\/\/(www\.)?mildaintrainings\.com/i, '');
  const withSlash = withoutOrigin.startsWith('/') ? withoutOrigin : `/${withoutOrigin}`;
  return withSlash.replace(/^\/courses\//i, '/');
}

export default function PMPHeroSection({
  course,
  formattedCategory,
}: {
  course?: any;
  formattedCategory?: string;
}) {
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  if (!course) return null;

  const pageName =
    course?.title ||
    course?.courseTitle ||
    course?.name ||
    (course?.heroTitle ? course.heroTitle.replace(/<[^>]*>/g, '').trim() : formattedCategory);
  const bullets = course?.heroSubtitleLines || [];
  const DEFAULT_HERO_BUTTONS = [
  { label: 'View Training Options', url: '#training-journey', style: 'primary' },
  { label: 'Talk to Our Advisor', style: 'outline' },
];
  const buttons = Array.isArray(course?.heroButtons) && course.heroButtons.length > 0 ? course.heroButtons : DEFAULT_HERO_BUTTONS;
  const videoUrl = String(course?.heroVideoUrl || '').trim();
  const videoTitle = String(course?.heroVideoTitle || pageName || 'Course Video').trim();
  const embedUrl = getYouTubeEmbedUrl(videoUrl);

  return (
    <div className="relative w-full flex flex-col bg-background">
      <main className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 flex items-center relative z-10 pt-4 lg:pt-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-8 items-center w-full">
          <div className="flex flex-col justify-center items-start text-left w-full max-w-2xl mx-auto lg:mx-0 order-1 lg:order-1 relative z-30">
            <div className="flex items-center gap-2 text-sm font-semibold text-muted-foreground mb-4 sm:mb-8">
              <Link href="/" className="hover:text-primary transition-colors">
                Home
              </Link>
              <ChevronRight size={16} />
              <Link href="/courses" className="hover:text-primary transition-colors">
                Courses
              </Link>
              <ChevronRight size={16} />
              <span className="text-primary">{pageName}</span>
            </div>

            {course?.heroTitle && (
              <h1
                className="mb-4 sm:mb-6"
                dangerouslySetInnerHTML={{ __html: course.heroTitle }}
              />
            )}

            {course?.heroSubtitle && <p className="mb-6">{course.heroSubtitle}</p>}

            {bullets.length > 0 && (
              <ul className="flex flex-col gap-2.5 sm:gap-3 mb-6 sm:mb-8 w-full">
                {bullets.map((bullet: string, idx: number) => (
                  <li key={idx} className="flex items-center gap-3">
                    <CheckCircle2
                      className="w-4 h-4 sm:w-5 sm:h-5 text-primary shrink-0"
                      strokeWidth={2.5}
                    />
                    <span className="text-[14px] sm:text-[18px] text-foreground font-medium">
                      {bullet}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            {buttons.length > 0 && (
              <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 w-full mb-4 sm:mb-6">
                {buttons.map((btn: any, idx: number) => {
                  const buttonClasses = `font-bold text-[14px] sm:text-[15px] px-8 h-[44px] sm:h-[48px] rounded-md transition-all cursor-pointer w-full sm:w-auto ${
                    btn.style === 'primary' || !btn.style
                      ? 'bg-btn-gradient hover:opacity-90 text-primary-foreground shadow-sm'
                      : 'bg-transparent border-[2px] border-primary text-primary hover:bg-primary/5'
                  }`;

                  if (idx === 1) {
                    return (
                      <HeroInquiryModalButton
                        key={idx}
                        label={btn.label}
                        styleType={btn.style}
                        className={buttonClasses}
                        courseName={pageName || ''}
                      />
                    );
                  }

                  return (
                    <Button
                      key={idx}
                      asChild
                      variant={btn.style === 'outline' ? 'outline' : 'default'}
                      className={buttonClasses}
                    >
                      <Link href={idx === 0 ? '#training-journey' : btn.url || '#'}>
                        {btn.label}
                      </Link>
                    </Button>
                  );
                })}
              </div>
            )}

            {(course?.quoteText || course?.quoteLinkText) && (
              <div className="text-[12px] sm:text-[14px] text-muted-foreground font-medium text-center sm:text-left w-full sm:w-auto">
                {course?.quoteText}
                {course?.quoteLinkText && (
                  <CorporateQuoteModalButton
                    label={course.quoteLinkText}
                    courseName={pageName || ''}
                  />
                )}
              </div>
            )}
          </div>

          <div className="relative flex justify-center items-center w-full min-h-[240px] sm:min-h-[400px] lg:min-h-[460px] order-2 lg:order-2 pb-6 lg:pb-0">
            {isPlayingVideo && videoUrl ? (
              <div className="relative w-full max-w-[560px] overflow-hidden rounded-2xl border border-border bg-black shadow-2xl z-20">
                <button
                  type="button"
                  onClick={() => setIsPlayingVideo(false)}
                  aria-label="Close video"
                  className="absolute right-3 top-3 z-30 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/75 text-white hover:bg-black"
                >
                  <X size={18} />
                </button>
                <div className="aspect-video w-full">
                  {embedUrl ? (
                    <iframe
                      src={embedUrl}
                      title={videoTitle}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  ) : (
                    <video
                      src={videoUrl}
                      controls
                      autoPlay
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                
              </div>
            ) : (
              course?.heroBannerImage && (
                <div className="relative w-full z-10 flex justify-center items-end h-full">
                  <img
                    src={course.heroBannerImage}
                    alt={course.heroBannerAlt || pageName || 'Course Banner'}
                    title={course.heroBannerTitle}
                    width={550}
                    height={450}
                    loading="eager"
                    fetchPriority="high"
                    decoding="async"
                    className="w-full max-w-[340px] sm:max-w-[450px] lg:max-w-[550px] h-auto object-contain drop-shadow-2xl relative z-10"
                  />
                  {videoUrl && (
                  <button
                    type="button"
                    onClick={() => setIsPlayingVideo(true)}
                    aria-label="Watch Intro Video"
                    className="group absolute left-1/2 top-[82%] z-30 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-slate-900/65 px-3 py-1.5 text-white shadow-[0_10px_24px_rgba(0,0,0,0.4)] backdrop-blur-md transition duration-200 hover:scale-105 hover:bg-slate-900/80"
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white shadow-sm transition-transform duration-200 group-hover:scale-105">
                      <Play size={13} className="ml-0.5 fill-[#1877F2] text-[#1877F2]" />
                    </span>
                    <span className="pr-1.5 text-xs sm:text-[13px] font-medium tracking-wide whitespace-nowrap">
                      Watch Intro Video
                    </span>
                  </button>
                )}
                  <div className="absolute bottom-0 left-0 w-full h-[30%] bg-gradient-to-t from-white to-transparent z-20 pointer-events-none"></div>
                  <div className="absolute top-full left-0 w-full h-[20%] bg-gradient-to-b from-white to-transparent z-20 pointer-events-none"></div>
                </div>
              )
            )}
          </div>
        </div>
      </main>

      {(course?.cpeCredits ||
        course?.trustpilotRating ||
        course?.learnerCount ||
        course?.heroProviderLogo ||
        course?.provider) && (
        <div className="w-full bg-background border-y border-border py-4 lg:py-5 shadow-sm relative z-20 mt-2 sm:mt-0">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center hidden sm:flex">
              {course?.heroProviderLogo ? (
                course?.heroProviderLogoUrl ? (
                  <Link href={normalizeProviderLogoUrl(course.heroProviderLogoUrl)}>
                    <img
                      src={course.heroProviderLogo}
                      alt={course.heroProviderLogoAlt || 'Provider'}
                      title={course.heroProviderLogoTitle}
                      loading="eager"
                      decoding="async"
                      className="h-12 object-contain"
                    />
                  </Link>
                ) : (
                  <img
                    src={course.heroProviderLogo}
                    alt={course.heroProviderLogoAlt || 'Provider'}
                    title={course.heroProviderLogoTitle}
                    loading="eager"
                    decoding="async"
                    className="h-12 object-contain"
                  />
                )
              ) : course?.provider ? (
                <span className="font-extrabold text-2xl tracking-tighter text-foreground">
                  {course.provider}
                  <span className="text-primary text-3xl leading-none">.</span>
                </span>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 lg:gap-12 flex-1 sm:flex-none">
              {course?.cpeCredits && (
                <div className="flex items-center gap-2 border border-border rounded-full px-4 py-1.5 sm:py-2">
                  <Shield className="w-4 h-4 text-primary" />
                  <span className="text-[11px] sm:text-[13px] font-semibold text-foreground">
                    Earn {course.cpeCredits} CPE Course Credits
                  </span>
                </div>
              )}

              {course?.trustpilotRating && (
                <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-[13px] font-medium text-muted-foreground">
                  <span>Rated the best</span>
                  <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FFB800] fill-current" />
                  <span className="font-bold text-foreground">
                    Trustpilot {course.trustpilotRating}/5
                  </span>
                  <div className="text-primary hover:underline hidden sm:inline-block">
                    Read Reviews
                  </div>
                </div>
              )}

              {course?.learnerCount && (
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <div
                        key={i}
                        className="w-5 h-5 sm:w-7 sm:h-7 rounded-full bg-muted border-2 border-background overflow-hidden shrink-0"
                      >
                        <img
                          src={`/images/studetnt-reviews/review-${i}.webp`}
                          alt={`Student Review ${i}`}
                          width={28}
                          height={28}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                  <span className="text-[11px] sm:text-[13px] font-bold text-foreground flex items-center gap-1">
                    <span className="text-[#FFB800]">??</span> {course.learnerCount}+ Learners
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
