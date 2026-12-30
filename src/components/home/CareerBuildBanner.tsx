"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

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
  headline = "Build in-demand skills and accelerate your career with expert-led online training programs.",
  ctaLabel = "Explore 100+ Courses.",
  ctaHref = "/courses",
  imageSrc = "/images/corporate/Training-5.webp",
  imageAlt = "Corporate training team collaborating",
}: CareerBuildBannerProps) {
  return (
    <section className="w-full py-8 lg:py-12 px-4 sm:px-6 lg:px-12 xl:px-16 bg-background">
      <div className="max-w-[1440px] mx-auto overflow-hidden rounded-[var(--radius)] border border-border bg-muted shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12 text-left space-y-5">
            <p className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
              {brandPrefix}{" "}
              <span className="text-secondary font-extrabold">{brandHighlight}</span>
            </p>
            <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-semibold text-foreground leading-snug max-w-xl">
              {headline}
            </h2>
            <div>
              <Button asChild size="lg">
                <Link href={ctaHref}>{ctaLabel}</Link>
              </Button>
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
            <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-muted to-transparent hidden lg:block" />
          </div>
        </div>
      </div>
    </section>
  );
}