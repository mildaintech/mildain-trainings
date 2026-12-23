"use client";

import React from "react";
import Link from "next/link";

interface CareerBuildBannerProps {
  brandPrefix?: string;
  brandHighlight?: string;
  headline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  imageSrc?: string;
  imageAlt?: string;
}

export default function CareerBuildBanner({
  brandPrefix = "Mildain",
  brandHighlight = "Careerbuild",
  headline = "Become a Master of many with our Free Online Training Programs.",
  ctaLabel = "Explore 100+ Courses.",
  ctaHref = "/courses",
  imageSrc = "/images/careerbuild-banner.jpg",
  imageAlt = "Corporate training team collaborating",
}: CareerBuildBannerProps) {
  return (
    <section className="w-full py-10 lg:py-14 px-4 sm:px-6 lg:px-12 xl:px-16 bg-white">
      <div className="max-w-[1440px] mx-auto overflow-hidden rounded-xl border border-[#f3d8c5] bg-gradient-to-r from-[#fff5ee] via-[#fff7f2] to-[#fbe7da] shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 text-left space-y-5">
            <p className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
              {brandPrefix}{" "}
              <span className="text-[#c25400] font-extrabold">{brandHighlight}</span>
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-semibold text-gray-900 leading-snug max-w-xl">
              {headline}
            </h2>
            <div>
              <Link
                href={ctaHref}
                className="inline-flex items-center justify-center rounded-md bg-[#c25400] px-7 py-3.5 text-sm sm:text-base font-semibold text-white shadow-sm transition hover:bg-[#a64700]"
              >
                {ctaLabel}
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 relative h-60 sm:h-72 lg:h-full min-h-[260px]">
            <img
              src={imageSrc}
              alt={imageAlt}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-[#fff6f0] to-transparent hidden lg:block" />
          </div>
        </div>
      </div>
    </section>
  );
}
