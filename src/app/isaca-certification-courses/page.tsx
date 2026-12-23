import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { ArrowRight, Clock, Award } from "lucide-react";
import { connectToDatabase } from "@/lib/db";
import { resolveServerRegion } from "@/lib/region";
import Course from "@/models/Course";
import CategoryHeader from "@/components/category/CategoryHeader";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ISACA Certification Courses | Mildain Trainings",
  description:
    "Explore ISACA certification courses under Cyber Security including CISA, CISM, CRISC, CGEIT, and CDPSE training with live instructor-led sessions.",
  alternates: {
    canonical: "https://mildaintrainings.com/isaca-certification-courses",
  },
};

export default async function IsacaCertificationCoursesPage() {
  await connectToDatabase();

  const cookieStore = await cookies();
  const headerStore = await headers();
  const userRegion = await resolveServerRegion(cookieStore, headerStore);
  const isIndia = userRegion === "IN";

  const courses = await Course.find({
    status: { $ne: "draft" },
    $and: [
      {
        category: { $regex: /cyber[-\s]*security/i },
      },
      {
        $or: [
          { provider: { $regex: /isaca/i } },
          { subcategory: { $regex: /isaca/i } },
          { title: { $regex: /isaca|cisa|cism|crisc|cgeit|cdpse/i } },
          { slug: { $regex: /isaca|cisa|cism|crisc|cgeit|cdpse/i } },
        ],
      },
    ],
  })
    .select(
      "title slug category subcategory provider heroBannerImage heroBannerAlt duration inrPrice usdPrice learnerCount trustpilotRating"
    )
    .sort({ createdAt: -1 })
    .lean();

  const plainCourses = JSON.parse(JSON.stringify(courses));

  return (
    <div className="w-full bg-white min-h-screen flex flex-col">
      <CategoryHeader
        name="ISACA Certification Courses"
        headerSubtitle="Cyber Security Certifications"
        headerTitle="ISACA Certification Courses"
        description="Advance your IT governance, audit, risk, and cybersecurity career with industry-recognized ISACA certification training programs."
      />

      <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 py-12 lg:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
              Available ISACA Programs
            </h2>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              {plainCourses.length} {plainCourses.length === 1 ? "course" : "courses"} under Cyber Security
            </p>
          </div>
          <Link
            href="/cyber-security"
            className="text-sm font-semibold text-[#183631] hover:underline inline-flex items-center gap-1"
          >
            View all Cyber Security courses
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {plainCourses.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-10 text-center">
            <p className="text-base font-semibold text-gray-800">
              No ISACA courses found under Cyber Security yet.
            </p>
            <Link
              href="/courses"
              className="mt-4 inline-flex items-center gap-2 rounded-md bg-[#183631] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0f2623] transition-colors"
            >
              Browse All Courses
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {plainCourses.map((course: any) => {
              const amount = isIndia ? course.inrPrice || 0 : course.usdPrice || 0;
              const symbol = isIndia ? "\u20B9" : "$";
              const formattedPrice = amount
                ? `${symbol}${Number(amount).toLocaleString(isIndia ? "en-IN" : "en-US")}`
                : "Contact Us";

              return (
                <Link
                  key={course._id}
                  href={`/courses/${course.slug}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div className="relative h-48 w-full bg-[#0f2623]/5 overflow-hidden">
                    {course.heroBannerImage ? (
                      <img
                        src={course.heroBannerImage}
                        alt={course.heroBannerAlt || course.title}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0f2623] via-[#183631] to-[#2e6157] text-white/80">
                        <Award className="w-10 h-10" />
                      </div>
                    )}
                    <span className="absolute top-3 left-3 rounded-full bg-[#0f2623]/85 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#8fd4c8] backdrop-blur-sm">
                      {course.provider || "ISACA"}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#2e6157] mb-1.5">
                      {course.subcategory || course.category}
                    </span>

                    <h3 className="text-lg font-bold text-gray-900 leading-snug line-clamp-2 group-hover:text-[#183631] transition-colors">
                      {course.title}
                    </h3>

                    {course.duration && (
                      <div className="mt-3 flex items-center gap-1.5 text-xs font-medium text-gray-500">
                        <Clock className="w-3.5 h-3.5 text-[#2e6157]" />
                        <span>{course.duration}</span>
                      </div>
                    )}

                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-lg font-extrabold text-gray-900">
                        {formattedPrice}
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#183631]">
                        View Course
                        <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
