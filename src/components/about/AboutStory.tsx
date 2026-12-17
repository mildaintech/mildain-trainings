'use client';

import React from 'react';
import { CheckCircle2, GraduationCap, Users, Award, Globe2 } from 'lucide-react';

const highlights = [
  '10+ Years of Training and Upskilling Experience',
  '9K+ Corporate Trainings Delivered Globally',
  'Over 25,000 Professionals Trained Successfully',
  'Certified Trainers with Over a Decade of Experience',
];

const tiles = [
  { icon: GraduationCap, title: 'Expert-led', text: 'Learn from experienced instructors' },
  { icon: Users, title: 'Corporate Ready', text: 'Programs for teams of every size' },
  { icon: Award, title: 'Certification Focus', text: 'Aligned with leading credentials' },
  { icon: Globe2, title: 'Global Reach', text: 'Offices in India and the USA' },
];

export default function AboutStory() {
  return (
    <section className="relative py-16 md:py-24 bg-background overflow-hidden border-t border-border">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-12 xl:px-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div>
            <span className="inline-flex items-center gap-2 text-[12px] md:text-[13px] font-semibold tracking-[0.2em] uppercase text-primary mb-4">
              <span className="w-8 h-[2px] bg-primary rounded-full" />
              Our Story
            </span>
            <h2 className="mb-5 text-foreground">
              Smart Training that{' '}
              <span className="text-primary/90">
                Powers Career Growth
              </span>
            </h2>
            <p className="text-[18px] md:text-[20px] text-muted-foreground leading-relaxed mb-5">
              Mildain Trainings is a platform dedicated to upskilling professionals and corporate teams in boosting their technical capabilities. We began this journey in 2012, from one-on-one and self-paced learning to instructor-led corporate programs; we have grown our offerings to support unique learning requirements across global markets. We have dedicated trainers with over a decade of experience in delivering interactive and practical training with flexible schedules to meet learners' needs.
            </p>

            <ul className="flex flex-col gap-3.5">
              {highlights.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-[17px] md:text-[19px] text-foreground font-medium">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-br from-primary/15 to-transparent rounded-[2rem] blur-2xl" />
            <div className="relative rounded-3xl bg-btn-gradient p-6 md:p-8 shadow-[0_30px_70px_-20px_rgba(46,97,87,0.5)] overflow-hidden">
              <div
                className="absolute inset-0 opacity-[0.1] pointer-events-none"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, hsl(var(--primary-foreground)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--primary-foreground)) 1px, transparent 1px)',
                  backgroundSize: '40px 40px',
                }}
              />
              <div className="relative grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tiles.map(({ icon: Icon, title, text }) => (
                  <div
                    key={title}
                    className="rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md p-5 hover:bg-white/15 transition-colors duration-300"
                  >
                    <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-primary-foreground" />
                    </div>
                    <h3 className="text-[20px] font-bold text-primary-foreground mb-1">{title}</h3>
                    <p className="text-[17px] text-primary-foreground/80 leading-relaxed mb-0">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}