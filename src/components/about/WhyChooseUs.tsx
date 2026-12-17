'use client';

import React from 'react';
import {
  UserRoundCheck,
  Route,
  FlaskConical,
  BriefcaseBusiness,
  MessagesSquare,
  TrendingUp,
} from 'lucide-react';

const features = [
  {
    icon: UserRoundCheck,
    title: 'Certified Trainers',
    text: 'Learn practical skills from seasoned experts with over 15 years of experience.',
  },
  {
    icon: Route,
    title: 'Customized Learning Paths',
    text: 'Choose online cohorts, self-paced modules, or training on-site that fits your schedule.',
  },
  {
    icon: FlaskConical,
    title: 'Practical Labs',
    text: 'Apply skills in a risk-free, simulated, or live training setting to improve information retention and build confidence.',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Real-world Case Studies',
    text: 'Prepare for complex challenges from day one by addressing real business scenarios.',
  },
  {
    icon: MessagesSquare,
    title: 'Interactive Live Sessions',
    text: 'Take part in Q&A sessions and group discussions directly with trainers and peers.',
  },
  {
    icon: TrendingUp,
    title: 'Measurable Skill Growth',
    text: 'Track your progress with regular assessments and detailed performance feedback throughout this learning journey.',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-12 md:py-18 bg-background border-t border-border">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="text-center max-w-[720px] mx-auto mb-12 md:mb-16">
          <span className="inline-flex items-center gap-3 text-[12px] md:text-[13px] font-semibold tracking-[0.22em] uppercase text-primary mb-4">
            <span className="w-8 h-[2px] bg-primary rounded-full" />
            Why Mildain Trainings?
            <span className="w-8 h-[2px] bg-primary rounded-full" />
          </span>
          <h2 className="mb-4">
            We Are Trusted By{' '}
            <span className="text-primary">Professionals and Enterprises</span>
          </h2>
          <p className="text-[18px] md:text-[20px] text-muted-foreground leading-relaxed">
            Upskilling participants globally across sectors such as government, defense, corporate, and healthcare.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {features.map(({ icon: Icon, title, text }, i) => (
            <div
              key={title}
              className="group relative bg-card rounded-2xl border border-border p-7 md:p-8 overflow-hidden hover:border-primary/40 hover:-translate-y-1 hover:shadow-[0_20px_40px_-15px_rgba(46,97,87,0.28)] transition-all duration-300"
            >
              <span className="absolute top-5 right-6 text-[44px] font-extrabold leading-none text-muted group-hover:text-primary/15 transition-colors duration-300 select-none">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="relative w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary transition-all duration-300">
                <Icon className="w-6 h-6 text-primary group-hover:text-primary-foreground transition-colors" />
              </div>
              <h3 className="relative text-[21px] md:text-[23px] font-bold text-foreground mb-2">{title}</h3>
              <p className="relative text-[17px] md:text-[19px] text-muted-foreground leading-relaxed mb-0">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}