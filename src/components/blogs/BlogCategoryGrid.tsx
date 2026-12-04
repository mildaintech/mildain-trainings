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
    <section className="w-full py-10 sm:py-14 border-b border-border bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-8">
          {heading}
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {categories.map((cat) => {
            const Icon = getCategoryIcon(cat.name);
            return (
              <Link
                key={cat._id}
                href={`/blogs/${encodeURIComponent(cat.slug)}`}
                className="group relative overflow-hidden rounded-xl border border-border bg-card p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg hover:shadow-primary/10 flex flex-col items-center justify-center min-h-[136px] before:content-[''] before:absolute before:top-0 before:-left-full before:w-1/2 before:h-full before:bg-gradient-to-r before:from-transparent before:via-primary/15 before:to-transparent before:skew-x-[-25deg] before:transition-all before:duration-700 hover:before:left-full"
              >
                <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all duration-300 group-hover:bg-btn-gradient group-hover:text-primary-foreground group-hover:shadow-md group-hover:shadow-primary/25">
                  <Icon size={24} strokeWidth={2} />
                </div>

                <span className="text-sm sm:text-[15px] font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                  {cat.name}
                </span>

                {typeof cat.blogCount === 'number' && cat.blogCount > 0 && (
                  <span className="mt-1 text-xs text-muted-foreground">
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