"use client";

import { getNextCohortStartDate } from '@/lib/cohortDate';
import React, { useState, useMemo } from "react";
import Link from "next/link";

export interface IsacaCourseItem {
  _id: string;
  title: string;
  slug: string;
  category: string;
  provider?: string;
  duration?: string;
  cohortStarts?: string;
  image?: string;
  bannerImage?: string;
  heroBannerImage?: string;
  logoImage?: string;
  displayOrder?: number;
  isLocationPage?: boolean;
}

interface IsacaCoursesGridProps {
  courses: IsacaCourseItem[];
  sectionTitle?: string;
}

const LOCATION_SLUG_REGEX = /(?:^|-)(?:in-)?(?:noida|delhi|ncr|gurgaon|gurugram)(?:$|-)/i;
const LOCATION_TITLE_REGEX = /\b(?:in\s+)?(?:noida|delhi|delhi[\s-]*ncr|gurgaon|gurugram)\b/i;

function isExcludedLocationCourse(course: IsacaCourseItem): boolean {
  if (course.isLocationPage) return true;
  if (LOCATION_SLUG_REGEX.test(course.slug || "")) return true;
  if (LOCATION_TITLE_REGEX.test(course.title || "")) return true;
  return false;
}

export default function IsacaCoursesGrid({
  courses,
  sectionTitle = "ISACA Cyber Security",
}: IsacaCoursesGridProps) {
  const [visibleCount, setVisibleCount] = useState<number>(8);

  const filteredCourses = useMemo(() => {
    return [...(courses || [])]
      .filter((c) => !isExcludedLocationCourse(c))
      .sort((a, b) => (a.displayOrder ?? 999) - (b.displayOrder ?? 999));
  }, [courses]);

  const displayedCourses = useMemo(
    () => filteredCourses.slice(0, visibleCount),
    [filteredCourses, visibleCount]
  );

  const handleViewAll = () => {
    setVisibleCount((prev) => prev + 8);
  };

  return (
    <section className="w-full bg-secondary/5 py-16 lg:py-20 px-4 sm:px-6 lg:px-16">
      <div className="max-w-[1440px] mx-auto w-full">
        <div className="w-full text-center mb-12 lg:mb-16">
          <h2>
            Explore <span className="text-primary">{sectionTitle}</span> Programs
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-5">
          {displayedCourses.map((course) => {
            const cardBanner = course.bannerImage || course.heroBannerImage || "";
            const cardLogo = course.logoImage || course.image || "";

            return (
              <div
                key={course._id}
                className="bg-card rounded-sm shadow-sm border border-border flex flex-col overflow-visible transition-all duration-300 hover:shadow-md hover:shadow-primary/10 hover:border-primary/30 w-full"
              >
                <div className="relative w-full h-40 p-1 sm:h-44 rounded-sm bg-muted/30">
                  {cardBanner ? (
                    <img
                      src={cardBanner}
                      alt={course.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-40 sm:h-44 object-cover rounded-sm"
                    />
                  ) : (
                    <div className="w-full h-40 sm:h-44 bg-muted rounded-sm" />
                  )}

                  <div className="absolute -bottom-6 left-6 h-[52px] min-w-auto max-w-[85%] w-fit bg-card rounded-sm shadow-md border border-border flex items-center justify-center px-1 py-1 z-10">
                    {cardLogo ? (
                      <img
                        src={cardLogo}
                        alt={course.title}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-auto object-contain"
                      />
                    ) : (
                      <span className="text-[11px] font-bold text-foreground text-center uppercase px-2">
                        {course.provider || "ISACA"}
                      </span>
                    )}
                  </div>
                </div>

                <div className="pt-10 px-6 pb-6 flex flex-col flex-1 bg-card rounded-b-lg">
                  <h4 className="text-[18px] sm:text-[20px] font-bold leading-snug line-clamp-2 min-h-[52px] mb-4">
                    {course.title}
                  </h4>

                  <div className="mt-auto mb-2">
                    <p className="text-[13px] sm:text-[14px] flex gap-1.5 items-center">
                      Duration:{" "}
                      <span className="font-bold text-foreground">
                        {course.duration || "Self-Paced / Live"}
                      </span>
                    </p>
                    <p className="text-[13px] sm:text-[14px] flex gap-1.5 items-center">
                      Cohort Starts:{" "}
                      <span className="font-bold text-foreground">
                        {getNextCohortStartDate(course.cohortStarts)}
                      </span>
                    </p>
                  </div>

                  <Link
                    href={`/courses/${course.slug}`}
                    className="block w-full py-2.5 bg-btn-gradient text-primary-foreground text-center rounded-[4px] font-semibold text-[15px] shadow-md shadow-primary/30 hover:opacity-95 hover:shadow-lg hover:shadow-primary/40 transition-all duration-300 relative overflow-hidden before:content-[''] before:absolute before:top-0 before:-left-full before:w-1/2 before:h-full before:bg-gradient-to-r before:from-transparent before:via-white/40 before:to-transparent before:skew-x-[-25deg] before:transition-all before:duration-700 hover:before:left-full"
                  >
                    View Program
                  </Link>
                </div>
              </div>
            );
          })}

          {filteredCourses.length === 0 && (
            <div className="col-span-full py-24 flex flex-col justify-center items-center text-muted-foreground bg-card rounded-sm border border-border shadow-sm">
              <p className="font-medium text-lg">No ISACA courses found in Cyber Security yet.</p>
            </div>
          )}
        </div>

        {filteredCourses.length > visibleCount && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={handleViewAll}
              className="font-semibold text-[20px] text-primary transition-all hover:underline cursor-pointer"
            >
              View All Courses
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
