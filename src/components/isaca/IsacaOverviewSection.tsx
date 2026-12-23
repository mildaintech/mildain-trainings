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
            <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-[#183631] tracking-tight">
              {title}
            </h2>
            <p className="text-[15px] sm:text-[16px] text-gray-700 leading-[1.8]">
              ISACA, the Information Systems Audit and Control Association, develops
              industry-leading security, audit, risk, and governance training programs
              such as CISA, CISM, CRISC, CGEIT, and CDPSE certifications that equip
              aspiring and working professionals with practical enterprise capabilities.
            </p>
            <p className="text-[15px] sm:text-[16px] text-gray-700 leading-[1.8]">
              ISACA certifications are globally valued for structured curricula covering
              IT assurance, incident management, risk controls, and compliance best
              practices. Mildain Trainings delivers live instructor-led cohorts, exam
              readiness labs, and tailored guidance for individuals and teams.
            </p>
          </div>

          <div className="lg:col-span-5 w-full">
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-5 sm:p-6 shadow-sm">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Enroll Now</h3>
              <InquiryForm />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
