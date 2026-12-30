import React from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Code2,
  Cloud,
  FolderKanban,
  Bug,
  BarChart3,
  Megaphone,
  Database,
  Cpu,
  Layers,
  Briefcase,
  Globe,
  Server,
  Workflow,
  BookOpen,
} from 'lucide-react';

export interface BlogCategoryItem {
  _id: string;
  name: string;
  slug: string;
  blogCount?: number;
}

function getCategoryIcon(name: string) {
  const key = name.toLowerCase();
  if (key.includes('cyber') || key.includes('security') || key.includes('privacy')) return ShieldCheck;
  if (key.includes('test') || key.includes('qa') || key.includes('tosca')) return Bug;
  if (key.includes('project') || key.includes('agile') || key.includes('scrum') || key.includes('pmp')) return FolderKanban;
  if (key.includes('cloud') || key.includes('aws') || key.includes('azure')) return Cloud;
  if (key.includes('data') || key.includes('analytics') || key.includes('bi')) return BarChart3;
  if (key.includes('ai') || key.includes('machine') || key.includes('rpa') || key.includes('automation')) return Cpu;
  if (key.includes('market') || key.includes('digital')) return Megaphone;
  if (key.includes('database') || key.includes('sql')) return Database;
  if (key.includes('devops') || key.includes('sap') || key.includes('erp')) return Workflow;
  if (key.includes('server') || key.includes('network')) return Server;
  if (key.includes('web') || key.includes('frontend') || key.includes('program') || key.includes('java')) return Code2;
  if (key.includes('business') || key.includes('management') || key.includes('leadership')) return Briefcase;
  if (key.includes('soft') || key.includes('career')) return BookOpen;
  if (key.includes('global') || key.includes('enterprise')) return Globe;
  return Layers;
}

export default function BlogCategoryGrid({
  categories,
  heading = 'What are you interested in learning?',
}: {
  categories: BlogCategoryItem[];
  heading?: string;
}) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="w-full py-12 sm:py-16 border-b border-slate-200/80 bg-gradient-to-b from-slate-50/90 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-8">
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-primary mb-1.5">
              Explore Topics
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {heading}
            </h2>
          </div>
          <p className="text-sm text-slate-500">
            Select a domain to browse curated guides and tutorials
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat.name);
            return (
              <Link
                key={cat._id}
                href={`/blogs/blogs/category/${encodeURIComponent(cat.slug)}`}
                className="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-6 text-center shadow-xs transition-all duration-300 hover:-translate-y-1.5 hover:border-primary hover:shadow-xl hover:shadow-primary/10 flex flex-col items-center justify-center min-h-[148px] cursor-pointer before:content-[''] before:absolute before:top-0 before:-left-full before:w-1/2 before:h-full before:bg-gradient-to-r before:from-transparent before:via-white/60 before:to-transparent before:skew-x-[-25deg] before:transition-all before:duration-700 hover:before:left-full"
              >
                <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/15 to-emerald-500/10 text-primary ring-1 ring-primary/20 transition-all duration-300 group-hover:bg-btn-gradient group-hover:text-primary-foreground group-hover:ring-0 group-hover:shadow-md group-hover:shadow-primary/25">
                  <Icon size={24} strokeWidth={2} />
                </div>

                <span className="text-sm sm:text-[15px] font-bold text-slate-800 group-hover:text-primary transition-colors line-clamp-2">
                  {cat.name}
                </span>

                {typeof cat.blogCount === 'number' && cat.blogCount > 0 && (
                  <span className="mt-1.5 inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                    {cat.blogCount} {cat.blogCount === 1 ? 'Blog' : 'Blogs'}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}