"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  FileText,
  Search,
  Users,
  Receipt,
  Mail,
  Building2,
  Tag,
  ArrowRight,
  Plus,
} from "lucide-react";

const quickActions = [
  {
    title: "Manage Courses",
    description: "Add, edit, or update course schedules, pricing, and banners.",
    href: "/admin/courses",
    icon: BookOpen,
  },
  {
    title: "Manage Blogs",
    description: "Create, publish, and organize articles and categories.",
    href: "/admin/blogs",
    icon: FileText,
  },
  {
    title: "SEO Management",
    description: "Update meta titles, descriptions, OG tags, and schema.",
    href: "/admin/seo",
    icon: Search,
  },
  {
    title: "Inquiries",
    description: "Review course leads, brochure requests, and callbacks.",
    href: "/admin/inquiries",
    icon: Mail,
  },
  {
    title: "Corporate Inquiries",
    description: "Manage B2B and team training requests.",
    href: "/admin/corporate-inquiries",
    icon: Building2,
  },
  {
    title: "Transactions",
    description: "Track payments, order statuses, and enrollments.",
    href: "/admin/transactions",
    icon: Receipt,
  },
  {
    title: "Users",
    description: "View registered students and admin accounts.",
    href: "/admin/users",
    icon: Users,
  },
  {
    title: "Coupons & Offers",
    description: "Create discount codes and manage active promotions.",
    href: "/admin/coupons",
    icon: Tag,
  },
];

export default function AdminDashboardOverview() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const fetchUser = async () => {
      try {
        const res = await fetch("/api/auth/profile");
        if (!res.ok) {
          router.push("/login");
          return;
        }
        const data = await res.json();
        if (data?.user?.role !== "admin") {
          router.push("/student");
          return;
        }
        if (active) {
          setUser(data.user);
        }
      } catch {
        router.push("/login");
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchUser();
    return () => {
      active = false;
    };
  }, [router]);

  if (loading) {
    return (
      <div className="space-y-6 pt-2">
        <div className="h-28 rounded-xl bg-background border border-border animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-36 rounded-xl bg-background border border-border animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 pt-2">
      <div className="rounded-xl bg-btn-gradient text-primary-foreground p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-semibold text-primary-foreground leading-tight">
            Dashboard Overview
          </h1>
          <span className="block text-sm sm:text-base text-primary-foreground/80">
            Welcome back, {user?.name || "Admin"}. Manage your platform from here.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/courses/new"
            className="inline-flex items-center gap-2 rounded-lg bg-background text-primary px-4 py-2.5 text-sm font-semibold shadow-sm hover:opacity-90 transition-opacity"
          >
            <Plus size={16} />
            <span>New Course</span>
          </Link>
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 text-primary-foreground px-4 py-2.5 text-sm font-semibold hover:bg-white/20 transition-colors"
          >
            <FileText size={16} />
            <span>Manage Blogs</span>
          </Link>
        </div>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl sm:text-2xl font-semibold text-foreground">
          Quick Access
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group rounded-xl bg-background border border-border p-5 shadow-sm hover:border-primary/40 hover:shadow-md transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-muted text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <item.icon size={20} />
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-semibold text-foreground font-sans">
                    {item.title}
                  </h3>
                  <span className="block text-sm text-muted-foreground leading-relaxed">
                    {item.description}
                  </span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                <span>Open</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
