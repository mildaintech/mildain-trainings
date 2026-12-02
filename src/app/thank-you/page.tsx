import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, PhoneCall, MessageCircle, ArrowRight, Clock, FileText, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Thank You for Your Inquiry | Mildain Trainings",
  description: "Thank you for contacting Mildain Trainings. Our academic advisor will reach out to you shortly.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ name?: string; course?: string; type?: string }>;
}) {
  const sp = await searchParams;
  const userName = (sp.name || "").trim();
  const programName = (sp.course || sp.type || "").trim();

  return (
    <main className="min-h-[82vh] bg-gradient-to-b from-[#f0fdf9] via-white to-slate-50 flex items-center justify-center px-4 py-16">
      <div className="max-w-2xl w-full bg-white border border-slate-200 rounded-2xl shadow-sm p-8 sm:p-12 text-center">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 size={36} />
        </div>

        <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold uppercase tracking-wider mb-3">
          Inquiry Confirmed
        </span>

        <h1 className="text-2xl sm:text-4xl font-bold text-slate-900 mb-3">
          Thank You{userName ? `, ${userName}` : ""}!
        </h1>

        <p className="text-slate-600 text-sm sm:text-base leading-relaxed max-w-xl mx-auto mb-8">
          We have received your request
          {programName ? (
            <>
              {" "}
              for <strong className="text-slate-900">{programName}</strong>
            </>
          ) : null}
          . Our academic advisor is reviewing your details and will contact you shortly with complete program information.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-left mb-8">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <Clock size={18} className="text-primary mb-2" />
            <p className="text-xs font-bold text-slate-900 mb-1">Quick Callback</p>
            <p className="text-xs text-slate-600">An advisor will connect with you shortly.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <FileText size={18} className="text-primary mb-2" />
            <p className="text-xs font-bold text-slate-900 mb-1">Syllabus &amp; Fees</p>
            <p className="text-xs text-slate-600">Get detailed brochure, schedule, and fee options.</p>
          </div>
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <Users size={18} className="text-primary mb-2" />
            <p className="text-xs font-bold text-slate-900 mb-1">1-on-1 Guidance</p>
            <p className="text-xs text-slate-600">Discuss career roadmap and certification eligibility.</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
          <a
            href="tel:+918929199704"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
          >
            <PhoneCall size={16} />
            <span>Call +91 892-919-9704</span>
          </a>

          <a
            href="https://wa.me/918929199704"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 transition-colors"
          >
            <MessageCircle size={16} />
            <span>WhatsApp Advisor</span>
          </a>
        </div>

        <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-center gap-6 text-sm font-semibold">
          <Link
            href="/courses"
            className="inline-flex items-center gap-1.5 text-primary hover:underline"
          >
            <span>Explore All Courses</span>
            <ArrowRight size={15} />
          </Link>
          <Link href="/" className="text-slate-500 hover:text-slate-900">
            Back to Home
          </Link>
        </div>
      </div>
    </main>
  );
}