"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Eye,
  Users,
  ExternalLink,
  Search,
} from "lucide-react";

interface BlogRow {
  _id: string;
  title: string;
  slug: string;
  coverImage: string;
  coverImageAlt: string;
  author?: { _id: string; name: string };
  categories?: { _id: string; name: string }[];
  publishedAt: string;
  views: number;
  showOnHome: boolean;
  homeOrder: number;
  status: "draft" | "published";
}

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<BlogRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchBlogs = async () => {
    try {
      const res = await fetch("/api/admin/blogs");
      const data = await res.json();
      setBlogs(data.blogs || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const toggleField = async (id: string, payload: Record<string, any>) => {
    const res = await fetch(`/api/admin/blogs/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      fetchBlogs();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this blog?")) return;
    const res = await fetch(`/api/admin/blogs/${id}`, { method: "DELETE" });
    if (res.ok) {
      fetchBlogs();
    }
  };

  const filteredBlogs = blogs.filter((b) => {
    const matchesSearch =
      b.title.toLowerCase().includes(search.toLowerCase()) ||
      (b.author?.name || "").toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || b.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Manage Blogs</h1>
          <p className="text-sm text-muted-foreground">
            Control blog articles, category assignments, home page visibility, and authors
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/authors"
            className="inline-flex items-center gap-2 px-4 py-2.5 border border-border rounded-lg text-sm font-semibold hover:bg-muted"
          >
            <Users size={16} />
            <span>Authors</span>
          </Link>
          <Link
            href="/admin/blogs/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold hover:opacity-90"
          >
            <Plus size={16} />
            <span>Add New Blog</span>
          </Link>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 bg-card border border-border p-4 rounded-xl">
        <div className="relative flex-1 min-w-[240px]">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by blog title or author..."
            className="w-full pl-9 pr-3 py-2 border border-border rounded-lg bg-background text-sm"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-border rounded-lg bg-background text-sm"
        >
          <option value="all">All Status</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-x-auto">
        {loading ? (
          <div className="p-8 text-center text-muted-foreground">Loading blogs...</div>
        ) : filteredBlogs.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            No blogs found. Click &quot;Add New Blog&quot; to publish your first article.
          </div>
        ) : (
          <table className="w-full border-collapse text-sm">
            <thead className="border-b border-slate-200 bg-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-700">
              <tr className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Blog</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Author</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Categories</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Views</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Home Page</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Status</th>
                <th className="px-3 py-2.5 text-left whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {filteredBlogs.map((blog) => (
                <tr key={blog._id} className="hover:bg-muted/20">
                  <td className="px-3 py-2 align-middle text-slate-900">
                    <div className="flex items-center gap-3">
                      {blog.coverImage && (
                        <img
                          src={blog.coverImage}
                          alt={blog.coverImageAlt || blog.title}
                          className="w-14 h-10 rounded object-cover border border-border shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground truncate">{blog.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(blog.publishedAt).toLocaleDateString("en-IN", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-3 py-2 align-middle text-slate-900">
                    {blog.author?.name || "Unassigned"}
                  </td>

                  <td className="px-3 py-2 align-middle text-slate-900">
                    <div className="flex flex-wrap gap-1">
                      {blog.categories && blog.categories.length > 0 ? (
                        blog.categories.map((c) => (
                          <span
                            key={c._id}
                            className="px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary"
                          >
                            {c.name}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-muted-foreground">None</span>
                      )}
                    </div>
                  </td>

                  <td className="px-3 py-2 align-middle text-slate-900">
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
                      <Eye size={14} />
                      {blog.views || 0}
                    </span>
                  </td>

                  <td className="px-3 py-2 align-middle text-slate-900">
                    <button
                      type="button"
                      onClick={() => toggleField(blog._id, { showOnHome: !blog.showOnHome })}
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                        blog.showOnHome
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {blog.showOnHome ? `Visible (#${blog.homeOrder})` : "Hidden"}
                    </button>
                  </td>

                  <td className="px-3 py-2 align-middle text-slate-900">
                    <button
                      type="button"
                      onClick={() =>
                        toggleField(blog._id, {
                          status: blog.status === "published" ? "draft" : "published",
                        })
                      }
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer ${
                        blog.status === "published"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {blog.status === "published" ? "Published" : "Draft"}
                    </button>
                  </td>

                  <td className="px-3 py-2 align-middle text-slate-900">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/blogs/${blog.slug}`}
                        target="_blank"
                        title="View Live"
                        className="p-2 rounded-lg border border-border hover:bg-muted"
                      >
                        <ExternalLink size={15} />
                      </Link>
                      <Link
                        href={`/admin/blogs/${blog._id}`}
                        title="Edit Blog"
                        className="p-2 rounded-lg border border-border hover:bg-muted"
                      >
                        <Pencil size={15} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(blog._id)}
                        title="Delete Blog"
                        className="p-2 rounded-lg border border-border text-destructive hover:bg-destructive/10"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}