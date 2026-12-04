import type { CSSProperties } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";

export type BlogsHeaderCategory = { label: string; href: string };

type BlogsHeaderProps = {
  title?: string;
  highlight?: string;
  description?: string;
  totalPosts?: number;
  categories?: BlogsHeaderCategory[];
  activeCategory?: string;
  searchQuery?: string;
  searchAction?: string;
  searchPlaceholder?: string;
};

const delay = (ms: number): CSSProperties => ({ "--d": `${ms}ms` } as CSSProperties);

export default function BlogsHeader({
  title = "Insights, Guides &",
  highlight = "Career Resources",
  description = "Expert articles, practical guides and industry updates to help you learn faster and grow your career.",
  totalPosts,
  categories,
  activeCategory,
  searchQuery = "",
  searchAction = "/blogs",
  searchPlaceholder = "Search articles, topics or skills",
}: BlogsHeaderProps) {
  return (
    <header className="relative isolate overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950">
      <style>{`
        @keyframes bh-rise { from { opacity: 0; transform: translateY(22px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bh-float { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(18px, -26px); } }
        @keyframes bh-shine { from { background-position: 0% 50%; } to { background-position: 200% 50%; } }
        @keyframes bh-dot { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .35; transform: scale(.7); } }

        .bh-rise { opacity: 0; animation: bh-rise .75s cubic-bezier(.2,.8,.2,1) both; animation-delay: var(--d, 0ms); }
        .bh-float { animation: bh-float 11s ease-in-out infinite; }
        .bh-shine { background-size: 200% auto; animation: bh-shine 5s linear infinite; }
        .bh-dot { animation: bh-dot 1.6s ease-in-out infinite; }
        .bh-grid {
          background-image:
            linear-gradient(to right, rgba(255,255,255,.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(255,255,255,.05) 1px, transparent 1px);
          background-size: 44px 44px;
          mask-image: radial-gradient(ellipse at center, black 30%, transparent 75%);
          -webkit-mask-image: radial-gradient(ellipse at center, black 30%, transparent 75%);
        }
        .bh-scroll { scrollbar-width: none; }
        .bh-scroll::-webkit-scrollbar { display: none; }

        @media (prefers-reduced-motion: reduce) {
          .bh-rise { opacity: 1; animation: none !important; }
          .bh-float, .bh-shine, .bh-dot { animation: none !important; }
        }
      `}</style>

      <div aria-hidden className="bh-grid absolute inset-0 -z-10" />
      <div aria-hidden className="bh-float pointer-events-none absolute -left-24 -top-24 -z-10 h-80 w-80 rounded-full bg-emerald-500/25 blur-3xl" />
      <div
        aria-hidden
        className="bh-float pointer-events-none absolute -bottom-32 -right-20 -z-10 h-96 w-96 rounded-full bg-teal-400/20 blur-3xl"
        style={{ animationDelay: "-5s" }}
      />

      <div className="mx-auto max-w-5xl px-4 pb-16 pt-10 text-center sm:px-6 sm:pb-20 sm:pt-12 lg:pb-24">

        <h1
          className="bh-rise text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl"
          style={delay(160)}
        >
          {title}{" "}
          <span className="bh-shine bg-gradient-to-r from-emerald-300 via-teal-200 to-emerald-300 bg-clip-text text-transparent">
            {highlight}
          </span>
        </h1>

        <p
          className="bh-rise mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base lg:text-lg"
          style={delay(240)}
        >
          {description}
        </p>

        <form
          action={searchAction}
          method="get"
          role="search"
          className="bh-rise mx-auto mt-9 max-w-2xl"
          style={delay(320)}
        >
          <label htmlFor="blog-search" className="sr-only">
            Search blog articles
          </label>
          <div className="group flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 p-1.5 shadow-2xl shadow-black/20 backdrop-blur transition-all duration-300 focus-within:border-emerald-400/60 focus-within:bg-white/15 focus-within:ring-4 focus-within:ring-emerald-400/20">
            <Search size={18} className="ml-3 shrink-0 text-white/50 transition-colors group-focus-within:text-emerald-300" />
            <input
              id="blog-search"
              type="search"
              name="q"
              defaultValue={searchQuery}
              placeholder={searchPlaceholder}
              autoComplete="off"
              className="min-w-0 flex-1 bg-transparent px-2 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none sm:text-base"
            />
            <button
              type="submit"
              className="shrink-0 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-300 hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 active:scale-95"
            >
              Search
            </button>
          </div>
        </form>

        {categories && categories.length > 0 && (
          <div className="bh-rise bh-scroll -mx-4 mt-8 overflow-x-auto px-4 sm:mx-0 sm:px-0" style={delay(400)}>
            <div className="mx-auto flex w-max gap-2 sm:w-auto sm:flex-wrap sm:justify-center">
              {categories.map((c) => {
                const active = c.href === activeCategory;
                return (
                  <Link
                    key={c.href}
                    href={c.href}
                    aria-current={active ? "true" : undefined}
                    className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 ${
                      active
                        ? "border-emerald-400 bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/20"
                        : "border-white/15 bg-white/5 text-white/75 hover:-translate-y-0.5 hover:border-emerald-400/50 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    {c.label}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-emerald-400/40 to-transparent" />
    </header>
  );
}