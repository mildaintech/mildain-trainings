"use client";

import "react-quill-new/dist/quill.snow.css";
import { useEffect, useState } from "react";
import {
  Bell,
  Search,
  LayoutDashboard,
  BookOpen,
  Users,
  Receipt,
  Tag,
  Settings,
  LogOut,
  ShieldCheck,
  Layers,
  FileText,
  UserCheck,
  Menu,
  X,
  ExternalLink,
  Building2,
  Mail,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const navGroups = [
  {
    label: "Overview",
    items: [
      { name: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
      { name: "SEO Management", href: "/admin/seo", icon: Search },
    ],
  },
  {
    label: "Content",
    items: [
      { name: "Manage Courses", href: "/admin/courses", icon: BookOpen },
      { name: "Categories", href: "/admin/categories", icon: Layers },
      { name: "Manage Blogs", href: "/admin/blogs", icon: FileText },
      { name: "Blog Category SEO", href: "/admin/blogs/categories", icon: Search },
      { name: "Blog Authors", href: "/admin/authors", icon: UserCheck },
    ],
  },
  {
    label: "Operations",
    items: [
      { name: "Users", href: "/admin/users", icon: Users },
      // { name: "Transactions", href: "/admin/transactions", icon: Receipt },
      { name: "All Inquiries (Export)", href: "/admin/all-inquiries", icon: Mail },
      { name: "Inquiries", href: "/admin/inquiries", icon: Mail },
      { name: "Corporate Inquiries", href: "/admin/corporate-inquiries", icon: Building2 },
      { name: "Contact Inquiries", href: "/admin/contact-inquiries", icon: Users },
      { name: "Coupons & Offers", href: "/admin/coupons", icon: Tag },
      // { name: "Settings", href: "/admin/settings", icon: Settings },
    ],
  },
];

interface AdminUser {
  name?: string;
  email?: string;
  role?: string;
}

function getInitials(name?: string): string {
  if (!name) return "AD";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/auth/profile")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.user) return;
        setAdminUser(data.user);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!showLogoutModal) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loggingOut) {
        setShowLogoutModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showLogoutModal, loggingOut]);

  const handleLogoutConfirm = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setShowLogoutModal(false);
      router.push("/login");
    } catch {
      setLoggingOut(false);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    router.push(`/admin/users?search=${encodeURIComponent(trimmed)}`);
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full bg-primary text-primary-foreground border-r border-white/10">
      <div className="h-20 shrink-0 flex items-center justify-between px-6 border-b border-white/10">
        <Link href="/admin" className="flex items-center gap-3 text-primary-foreground hover:opacity-90">
          <div className="w-9 h-9 bg-background text-primary rounded-lg flex items-center justify-center shadow-sm">
            <ShieldCheck size={20} className="stroke-[2.5]" />
          </div>
          <div className="leading-tight">
            <span className="font-bold tracking-wide text-base block">MILDAIN</span>
            <span className="text-[11px] uppercase tracking-widest text-primary-foreground/60">
              Admin Panel
            </span>
          </div>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-md text-primary-foreground/70 hover:text-primary-foreground hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-5 px-3 space-y-6">
        {navGroups.map((group) => (
          <div key={group.label} className="space-y-1">
            <div className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-primary-foreground/45">
              {group.label}
            </div>
            {group.items.map((item) => {
              const isActive = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-white/15 text-primary-foreground shadow-sm"
                      : "text-primary-foreground/70 hover:bg-white/10 hover:text-primary-foreground"
                  }`}
                >
                  <item.icon
                    size={18}
                    className={isActive ? "text-primary-foreground" : "text-primary-foreground/60"}
                  />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-4 shrink-0 border-t border-white/10 space-y-2">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-[14px] font-medium text-primary-foreground/75 hover:bg-white/10 hover:text-primary-foreground transition-colors"
        >
          <ExternalLink size={17} />
          <span>View Website</span>
        </Link>
        <button
          type="button"
          onClick={() => setShowLogoutModal(true)}
          className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-[14px] font-medium text-red-300 hover:bg-red-500/15 hover:text-red-200 transition-colors cursor-pointer"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-muted">
      <aside className="hidden lg:block w-64 shrink-0 h-full">
        {renderSidebarContent()}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10 shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        <header className="h-20 shrink-0 bg-background border-b border-border flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 z-10">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-border text-foreground hover:bg-muted transition-colors"
              aria-label="Open sidebar"
            >
              <Menu size={20} />
            </button>

            <form
              onSubmit={handleSearchSubmit}
              className="hidden sm:flex items-center bg-muted border border-border rounded-full px-4 py-2 w-full max-w-[400px] focus-within:ring-2 focus-within:ring-ring focus-within:bg-background transition-all"
            >
              <Search size={16} className="text-muted-foreground shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users, transactions..."
                className="bg-transparent border-none outline-none text-[14px] w-full ml-3 text-foreground placeholder:text-muted-foreground"
              />
            </form>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <Link
              href="/admin/inquiries"
              className="relative p-2 text-muted-foreground hover:bg-muted hover:text-foreground rounded-full transition-colors"
              aria-label="Inquiries"
            >
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-destructive rounded-full" />
            </Link>

            <div className="h-6 w-px bg-border hidden sm:block" />

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-btn-gradient flex items-center justify-center text-primary-foreground font-bold text-sm shadow-sm">
                {getInitials(adminUser?.name)}
              </div>
              <div className="hidden md:block leading-tight">
                <span className="block text-[14px] font-semibold text-foreground">
                  {adminUser?.name || "Mildain Admin"}
                </span>
                <span className="block text-[12px] text-muted-foreground capitalize">
                  {adminUser?.role || "admin"}
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>

      {showLogoutModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4"
          onClick={() => {
            if (!loggingOut) setShowLogoutModal(false);
          }}
        >
          <div
            className="w-full max-w-md rounded-xl bg-background border border-border shadow-2xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-destructive/10 text-destructive flex items-center justify-center shrink-0">
                <LogOut size={20} />
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-semibold text-foreground leading-snug">
                  Confirm Logout
                </h3>
                <p className="text-sm text-muted-foreground font-sans leading-relaxed">
                  Are you sure you want to log out of the Mildain Admin Panel?
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={loggingOut}
                onClick={() => setShowLogoutModal(false)}
                className="px-4 py-2 rounded-lg border border-border bg-background text-sm font-semibold text-foreground hover:bg-muted transition-colors disabled:opacity-50 cursor-pointer"
              >
                No, Cancel
              </button>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogoutConfirm}
                className="px-4 py-2 rounded-lg bg-destructive text-destructive-foreground text-sm font-semibold hover:bg-destructive/90 transition-colors disabled:opacity-50 cursor-pointer"
              >
                {loggingOut ? "Logging out..." : "Yes, Logout"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
