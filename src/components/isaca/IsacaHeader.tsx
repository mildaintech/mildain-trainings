"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

interface IsacaHeaderProps {
  name: string;
  headerTitle?: string;
  description?: string;
  bannerImage?: string;
  rightImage?: string;
}

export default function IsacaHeader({
  name,
  headerTitle,
  description,
  bannerImage,
  rightImage = "/images/courses/isaca-certification.webp",
}: IsacaHeaderProps) {
  const title = headerTitle || name;
  const words = title.trim().split(/\s+/);
  const hasAccent = words.length >= 3;
  const leadText = hasAccent ? words.slice(0, -2).join(" ") : title;
  const accentText = hasAccent ? words.slice(-2).join(" ") : "";

  return (
    <section className="relative w-full min-h-[380px] sm:min-h-[420px] lg:min-h-[520px] overflow-hidden flex items-center bg-[#0f2623]">
      {bannerImage && (
        <img
          src={bannerImage}
          alt={name}
          className="absolute inset-0 w-full h-full object-cover opacity-20"
        />
      )}

      <div
        className={`absolute inset-0 bg-gradient-to-br from-[#0f2623] via-[#183631] to-[#2e6157] ${
          bannerImage ? "opacity-90" : "opacity-95"
        }`}
      />

      <div
        className="absolute inset-0 opacity-[0.12] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at 30% 50%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse at 30% 50%, black 20%, transparent 75%)",
        }}
      />

      <div className="absolute -top-24 -right-24 w-[420px] h-[420px] rounded-full bg-[#2e7373]/25 blur-[110px] pointer-events-none" />
      <div className="absolute -bottom-32 left-1/4 w-[360px] h-[360px] rounded-full bg-[#2e6157]/30 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />

      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16 relative z-20 py-14 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] items-center gap-10 lg:gap-12">
          <div className="w-full max-w-[820px] flex flex-col items-start text-left">
            <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 mb-8">
              <Link
                href="/"
                className="text-[13px] md:text-[14px] text-white/80 font-medium hover:text-white transition-colors"
              >
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-white/50" />
              <span className="text-[13px] md:text-[14px] text-white font-semibold">{name}</span>
            </nav>

            <h1 className="text-[38px] sm:text-[46px] md:text-[54px] lg:text-[58px] font-extrabold leading-[1.12] tracking-tight mb-7 text-white">
              {leadText}
              {hasAccent && (
                <>
                  {" "}
                  <span className="bg-gradient-to-r from-[#a8e0d6] via-white to-[#a8e0d6] bg-clip-text text-transparent">
                    {accentText}
                  </span>
                </>
              )}
            </h1>

            {description && (
              <p className="text-[18px] md:text-[20px] lg:text-[21px] text-white/80 leading-[1.75] max-w-[940px]">
                {description}
              </p>
            )}
          </div>

          {rightImage && (
            <div className="w-full flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[520px] rounded-2xl border border-white/15 bg-white/5 p-2.5 shadow-2xl backdrop-blur-sm">
                <img
                  src={rightImage}
                  alt={`${name} certification`}
                  className="w-full h-[260px] sm:h-[320px] lg:h-[360px] object-cover rounded-xl"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}