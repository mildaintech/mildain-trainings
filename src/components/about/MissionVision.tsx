'use client';

import React from 'react';
import { Target, Eye, Award, BookOpenCheck, CalendarClock, Users, BriefcaseBusiness } from 'lucide-react';

const values = [
  { icon: Award, title: 'Accredited Certifications', text: 'Get certification in ISACA, CompTIA, and PMI courses.' },
  { icon: BookOpenCheck, title: 'Industry-Aligned Curriculum', text: 'Upskilling with curriculum co-created with global experts.' },
  { icon: CalendarClock, title: 'Flexible Training Schedules', text: 'Online, offline, and Fly-me-a-Trainer on-site facilities.' },
  { icon: BriefcaseBusiness, title: 'Post-Training Career Assistance', text: 'On-demand mock tests, interview prep, and lifetime access to course content.' },
];

export default function MissionVision() {
  return (
    <section className="py-14 md:py-20 bg-background overflow-hidden border-t border-border">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="text-center max-w-[720px] mx-auto mb-12 md:mb-16">
          <span className="inline-flex items-center gap-3 text-[12px] md:text-[13px] font-semibold tracking-[0.22em] uppercase text-primary mb-4">
            <span className="w-8 h-[2px] bg-primary rounded-full" />
            Purpose
            <span className="w-8 h-[2px] bg-primary rounded-full" />
          </span>
          <h2 className="text-[32px] md:text-[44px] font-extrabold text-foreground tracking-tight leading-tight">
            Our Mission &amp;{' '}
            <span className="text-primary">Vision</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-8 md:mb-10">
          <div className="group relative bg-card rounded-3xl border border-border p-8 md:p-10 overflow-hidden hover:border-primary/40 hover:shadow-[0_20px_50px_-15px_rgba(46,97,87,0.25)] transition-all duration-300">
            <div className="absolute top-0 left-0 h-1 w-full bg-btn-gradient" />
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary transition-all duration-300">
              <Target className="w-6 h-6 text-primary group-hover:text-primary-foreground transition-colors" />
            </div>
            <h3 className="text-[24px] md:text-[28px] font-bold text-foreground mb-3">Our Mission</h3>
            <p className="text-[17px] md:text-[19px] text-muted-foreground leading-relaxed">
              Mildain Trainings is committed to being a trusted training partner for all while maximizing our team’s potential in providing accessible, practical, and relevant learning experiences for all participants enrolled.
            </p>
          </div>

          <div className="group relative bg-card rounded-3xl border border-border p-8 md:p-10 overflow-hidden hover:border-primary/40 hover:shadow-[0_20px_50px_-15px_rgba(46,97,87,0.25)] transition-all duration-300">
            <div className="absolute top-0 left-0 h-1 w-full bg-btn-gradient" />
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary transition-all duration-300">
              <Eye className="w-6 h-6 text-primary group-hover:text-primary-foreground transition-colors" />
            </div>
            <h3 className="text-[24px] md:text-[28px] font-bold text-foreground mb-3">Our Vision</h3>
            <p className="text-[17px] md:text-[19px] text-muted-foreground leading-relaxed">
              We envision a future where learners upskill and grow through flexible learning and organizations thrive with future-ready talent taking advantage of smart technologies and leading industry transformation.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {values.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="group bg-card rounded-2xl border border-border p-6 hover:border-primary/40 hover:-translate-y-1 hover:shadow-[0_14px_30px_-12px_rgba(46,97,87,0.3)] transition-all duration-300"
            >
              <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <h4 className="text-[20px] font-bold text-foreground mb-1.5">{title}</h4>
              <p className="text-[16px] md:text-[18px] text-muted-foreground leading-relaxed mb-0">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}