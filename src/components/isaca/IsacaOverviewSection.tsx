"use client";

import React from "react";
import InquiryForm from "@/components/shared/InquiryForm";

interface IsacaOverviewSectionProps {
  title?: string;
}

export default function IsacaOverviewSection({
  title = " About ISACA Certification Courses",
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
              Mildain Trainings' ISACA courses are for working professionals who want to grow in IT audit, security, risk, governance, and privacy, and for enterprises that want to upskill their teams. You can choose CISA, CISM, CRISC, and other ISACA courses listed, depending on your current role and the career move you are planning.
            </p>
            <p className="text-[18px] sm:text-[20px] lg:text-[21px] text-gray-700 leading-[1.8]">
              Exam preparation exercises and real-world case studies are used to cover the exam domains in live instructor-led sessions. You learn to assess controls, manage risk, run security programs, protect data, and apply governance practices to real business situations. Teams can enroll together, with aligned schedules and role-based learning tracks.
            </p>
            <p className="text-[18px] sm:text-[20px] lg:text-[21px] text-gray-700 leading-[1.8]">
              The courses below are a good place to find the certification that fits your goal. As organizations rapidly digitize, AI and cybersecurity risks and regulatory demands continue to evolve. Earning an ISACA certification equips you with high-demand skills to effectively mitigate emerging digital threats, build resilient security frameworks, and future-proof your career against rapid industry shifts.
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
