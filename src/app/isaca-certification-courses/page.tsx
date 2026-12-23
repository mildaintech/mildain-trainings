import React from "react";
import type { Metadata } from "next";
import { connectToDatabase } from "@/lib/db";
import Course from "@/models/Course";
import IsacaHeader from "@/components/isaca/IsacaHeader";
import IsacaOverviewSection from "@/components/isaca/IsacaOverviewSection";
import IsacaCoursesGrid from "@/components/isaca/IsacaCoursesGrid";
import IsacaFaqs, { type IsacaFaqItem } from "@/components/isaca/IsacaFaqs";
import PartnerLogos from "@/components/home/PartnerLogos";
import TrustSection from "@/components/shared/TrustSection";
import WhyChooseMildain from "@/components/shared/WhyChooseMildain";
import EnterpriseLogos from "@/components/shared/EnterpriseLogos";
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "ISACA Certification Courses | Mildain Trainings",
  description:
    "Explore ISACA certification courses under Cyber Security including CISA, CISM, CRISC, CGEIT, and CDPSE training programs.",
  alternates: {
    canonical: "https://mildaintrainings.com/isaca-certification-courses",
  },
};

const ISACA_FAQS: IsacaFaqItem[] = [
  {
    question: "Which ISACA certification courses are available under Cyber Security?",
    answer:
      "Programs under Cyber Security include CISA for IT audit and assurance, CISM for information security management, CRISC for risk and control systems, CGEIT for enterprise IT governance, and CDPSE for data privacy engineering.",
  },
  {
    question: "Who should enroll in ISACA certification training?",
    answer:
      "Security analysts, IT auditors, GRC professionals, SOC leads, risk managers, and consultants looking to validate governance, risk, and compliance expertise.",
  },
  {
    question: "Do these courses include live instructor-led cohorts and exam preparation?",
    answer:
      "Yes, cohorts cover domain-by-domain frameworks, exam readiness objectives, practical case studies, and Q&A guidance.",
  },
  {
    question: "How do I choose between CISA and CISM?",
    answer:
      "Choose CISA if your focus is auditing, controls, and assurance; choose CISM if you manage security programs, governance, and incident response strategy.",
  },
  {
    question: "Are corporate group enrollments supported?",
    answer:
      "Yes, teams can enroll together for aligned schedules, reporting, and role-based cyber security tracks.",
  },
  {
    question: "Is prior IT experience required before starting?",
    answer:
      "Foundational familiarity with networking, security operations, or compliance helps, though learners can start preparing early to meet certification experience requirements.",
  },
];

export default async function IsacaCertificationCoursesPage() {
  await connectToDatabase();

  const courses = await Course.find({
    status: { $ne: "draft" },
    $and: [
      { category: { $regex: /cyber[-\s]*security/i } },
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
      "title slug category provider duration cohortStarts image bannerImage heroBannerImage logoImage displayOrder isLocationPage"
    )
    .sort({ displayOrder: 1, createdAt: -1 })
    .lean();

  const plainCourses = JSON.parse(JSON.stringify(courses));

  return (
    <div className="w-full bg-white min-h-screen flex flex-col">
      <IsacaHeader
        name="ISACA Certification Courses"
        headerSubtitle="Cyber Security Certifications"
        headerTitle="ISACA Certification Courses"
        description="Industry-recognized governance, risk, audit, and cybersecurity training programs."
      />
      <IsacaOverviewSection />
      <IsacaCoursesGrid courses={plainCourses} />
      <PartnerLogos />
      <TrustSection />
      <WhyChooseMildain />
      <EnterpriseLogos />
      <IsacaFaqs faqs={ISACA_FAQS} />
    </div>
  );
}
