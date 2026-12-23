"use client";

import React from "react";
import InquiryForm from "@/components/shared/InquiryForm";

interface IsacaOverviewSectionProps {
  title?: string;
}

export default function IsacaOverviewSection({
  title = "ISACA Certification Training Courses",
}: IsacaOverviewSectionProps) {
  return (
    <section className="w-full bg-white py-14 lg:py-20 border-b border-gray-100">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-7 space-y-5 text-left">
            <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold text-[#183631] tracking-tight">
              {title}
            </h2>
            <p className="text-[18px] sm:text-[20px] lg:text-[21px] text-gray-700 leading-[1.8]">
              ISACA, the Information Systems Audit and Control Association, develops
              industry-leading security, audit, risk, and governance training programs
              such as CISA, CISM, CRISC, CGEIT, and CDPSE certifications that equip
              aspiring and working professionals with practical enterprise capabilities.
            </p>
            <p className="text-[18px] sm:text-[20px] lg:text-[21px] text-gray-700 leading-[1.8]">
              ISACA certifications are globally valued for structured curricula covering
              IT assurance, incident management, risk controls, and compliance best
              practices. Mildain Trainings delivers live instructor-led cohorts, exam
              readiness labs, and tailored guidance for individuals and teams.
            </p>
          </div>

          <div className="lg:col-span-5 w-full">
              <InquiryForm courseName="ISACA Certification Courses" inquiryType="ISACA Certification Inquiry" source="ISACA Certification Courses Page" />
          </div>
        </div>
      </div>
    </section>
  );
}
