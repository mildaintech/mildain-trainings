"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Plus, Trash2, Upload, Save } from "lucide-react";
import BlogRichEditor from "./BlogRichEditor";

interface BlogFormProps {
  blogId?: string;
}

interface AuthorOption {
  _id: string;
  name: string;
  designation?: string;
}

interface CategoryOption {
  _id: string;
  name: string;
  slug: string;
}

interface SubCategoryOption {
  _id: string;
  name: string;
  slug: string;
  category?: string | { _id: string };
}

interface FaqItem {
  question: string;
  answer: string;
}

export default function BlogForm({ blogId }: BlogFormProps) {
  const router = useRouter();
  const coverInputRef = useRef<HTMLInputElement>(null);
  const ogInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<"content" | "placement" | "seo">("content");
  const [loading, setLoading] = useState(Boolean(blogId));
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingOg, setUploadingOg] = useState(false);
  const [error, setError] = useState("");

  const [authors, setAuthors] = useState<AuthorOption[]>([]);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [subcategories, setSubcategories] = useState<SubCategoryOption[]>([]);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [coverImageTitle, setCoverImageTitle] = useState("");
  const [coverImageAlt, setCoverImageAlt] = useState("");

  const [author, setAuthor] = useState("");
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [publishedAt, setPublishedAt] = useState(() => new Date().toISOString().slice(0, 16));
  const [views, setViews] = useState<number>(0);
  const [readTime, setReadTime] = useState("5 min read");
  const [tags, setTags] = useState("");
  const [showOnHome, setShowOnHome] = useState(false);
  const [homeOrder, setHomeOrder] = useState<number>(0);
  const [isFeatured, setIsFeatured] = useState(false);
  const [status, setStatus] = useState<"draft" | "published">("published");

  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [focusKeywords, setFocusKeywords] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [ogImageTitle, setOgImageTitle] = useState("");
  const [ogImageAlt, setOgImageAlt] = useState("");
  const [customSchema, setCustomSchema] = useState("");
  const [faqs, setFaqs] = useState<FaqItem[]>([]);

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [authorsRes, catsRes, subsRes] = await Promise.all([
          fetch("/api/admin/authors"),
          fetch("/api/admin/categories"),
          fetch("/api/admin/subcategories"),
        ]);

        const authorsData = await authorsRes.json();
        const catsData = await catsRes.json();
        const subsData = await subsRes.json();

        const loadedAuthors = Array.isArray(authorsData)
          ? authorsData
          : authorsData.authors || [];
        const loadedCats = Array.isArray(catsData)
          ? catsData
          : catsData.categories || [];
        const loadedSubs = Array.isArray(subsData)
          ? subsData
          : subsData.subcategories || [];

        setAuthors(loadedAuthors);
        setCategories(loadedCats);
        setSubcategories(loadedSubs);

        if (!blogId && loadedAuthors.length > 0) {
          setAuthor(loadedAuthors[0]._id);
        }

        if (blogId) {
          const blogRes = await fetch(`/api/admin/blogs/${blogId}`);
          const blogData = await blogRes.json();
          if (blogRes.ok && blogData.blog) {
            const b = blogData.blog;
            setTitle(b.title || "");
            setSlug(b.slug || "");
            setSlugEdited(true);
            setExcerpt(b.excerpt || "");
            setContent(b.content || "");
            setCoverImage(b.coverImage || "");
            setCoverImageTitle(b.coverImageTitle || "");
            setCoverImageAlt(b.coverImageAlt || "");
            setAuthor(typeof b.author === "object" ? b.author?._id || "" : b.author || "");
            setSelectedCategories(
              Array.isArray(b.categories)
                ? b.categories.map((c: any) => (typeof c === "object" ? c._id : c))
                : []
            );
            setSelectedSubcategories(
              Array.isArray(b.subcategories)
                ? b.subcategories.map((s: any) => (typeof s === "object" ? s._id : s))
                : []
            );
            if (b.publishedAt) {
              setPublishedAt(new Date(b.publishedAt).toISOString().slice(0, 16));
            }
            setViews(Number(b.views) || 0);
            setReadTime(b.readTime || "5 min read");
            setTags(Array.isArray(b.tags) ? b.tags.join(", ") : "");
            setShowOnHome(Boolean(b.showOnHome));
            setHomeOrder(Number(b.homeOrder) || 0);
            setIsFeatured(Boolean(b.isFeatured));
            setStatus(b.status === "draft" ? "draft" : "published");
            setMetaTitle(b.metaTitle || "");
            setMetaDescription(b.metaDescription || "");
            setFocusKeywords(b.focusKeywords || "");
            setOgImage(b.ogImage || "");
            setOgImageTitle(b.ogImageTitle || "");
            setOgImageAlt(b.ogImageAlt || "");
            setCustomSchema(b.customSchema || "");
            setFaqs(Array.isArray(b.faqs) ? b.faqs : []);
          }
        }
      } catch {
        setError("Failed to load blog form data");
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [blogId]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugEdited) {
      const generated = val
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
      setSlug(generated);
    }
  };

  const handleImageUpload = async (
    file: File | undefined,
    target: "cover" | "og"
  ) => {
    if (!file) return;
    if (target === "cover") setUploadingCover(true);
    else setUploadingOg(true);

    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      const uploadedUrl = data.url || data.fileUrl || data.secure_url;
      if (res.ok && uploadedUrl) {
        if (target === "cover") {
          setCoverImage(uploadedUrl);
          if (!ogImage) setOgImage(uploadedUrl);
        } else {
          setOgImage(uploadedUrl);
        }
      } else {
        alert(data.error || "Image upload failed");
      }
    } catch {
      alert("Image upload failed");
    } finally {
      if (target === "cover") setUploadingCover(false);
      else setUploadingOg(false);
    }
  };

  const toggleCategory = (catId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const toggleSubcategory = (subId: string) => {
    setSelectedSubcategories((prev) =>
      prev.includes(subId) ? prev.filter((id) => id !== subId) : [...prev, subId]
    );
  };

  const addFaq = () => {
    setFaqs((prev) => [...prev, { question: "", answer: "" }]);
  };

  const updateFaq = (index: number, field: "question" | "answer", value: string) => {
    setFaqs((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeFaq = (index: number) => {
    setFaqs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Blog title is required");
      setActiveTab("content");
      return;
    }
    if (!content.trim()) {
      setError("Blog content is required");
      setActiveTab("content");
      return;
    }
    if (!author) {
      setError("Please select an author");
      setActiveTab("placement");
      return;
    }

    setSaving(true);
    try {
      const endpoint = blogId ? `/api/admin/blogs/${blogId}` : "/api/admin/blogs";
      const method = blogId ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          excerpt,
          content,
          coverImage,
          coverImageTitle,
          coverImageAlt,
          author,
          categories: selectedCategories,
          subcategories: selectedSubcategories,
          publishedAt,
          views,
          readTime,
          tags,
          showOnHome,
          homeOrder,
          isFeatured,
          status,
          metaTitle,
          metaDescription,
          focusKeywords,
          ogImage,
          ogImageTitle,
          ogImageAlt,
          customSchema,
          faqs,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save blog");
      }

      router.push("/admin/blogs");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "Failed to save blog");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading blog details...</div>;
  }

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/blogs"
            className="p-2 rounded-lg border border-border hover:bg-muted transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              {blogId ? "Edit Blog Post" : "Create New Blog Post"}
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage content, category placement, author, views, and full SEO metadata
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-primary-foreground rounded-lg font-semibold text-sm hover:opacity-90 disabled:opacity-60 cursor-pointer"
        >
          <Save size={16} />
          <span>{saving ? "Saving..." : blogId ? "Update Blog" : "Publish Blog"}</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm font-medium">
          {error}
        </div>
      )}

      <div className="flex border-b border-border gap-2">
        <button
          type="button"
          onClick={() => setActiveTab("content")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === "content"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          1. Content & Cover Image
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("placement")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === "placement"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          2. Author, Categories & Display
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("seo")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-colors ${
            activeTab === "seo"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          3. SEO, OG Tags, Schema & FAQs
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {activeTab === "content" && (
          <div className="space-y-6 bg-card border border-border rounded-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Blog Name / Title<span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Complete CISA Certification Roadmap for 2026"
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">
                  URL Slug<span className="text-destructive">*</span>
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value);
                  }}
                  placeholder="complete-cisa-certification-roadmap-2026"
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Live URL: /blogs/{slug || "your-blog-slug"}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Short Excerpt / Summary</label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={3}
                placeholder="Brief summary shown on blog cards..."
                className="w-full p-3 border border-border rounded-lg bg-background text-sm"
              />
            </div>

            <div className="border border-border rounded-lg p-4 space-y-4 bg-muted/20">
              <h3 className="font-semibold text-sm">Cover Image & Image SEO</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-medium mb-1">Cover Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="/uploads/... or https://..."
                      className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
                    />
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e.target.files?.[0], "cover")}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingCover}
                      onClick={() => coverInputRef.current?.click()}
                      className="px-3 py-2 border border-border rounded-lg bg-background hover:bg-muted text-xs font-medium inline-flex items-center gap-1 shrink-0"
                    >
                      <Upload size={14} />
                      <span>{uploadingCover ? "..." : "Upload"}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Cover Image Alt Tag</label>
                  <input
                    type="text"
                    value={coverImageAlt}
                    onChange={(e) => setCoverImageAlt(e.target.value)}
                    placeholder="SEO alt description"
                    className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Cover Image Title</label>
                  <input
                    type="text"
                    value={coverImageTitle}
                    onChange={(e) => setCoverImageTitle(e.target.value)}
                    placeholder="Image title attribute"
                    className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
                  />
                </div>
              </div>

              {coverImage && (
                <div className="pt-2">
                  <img
                    src={coverImage}
                    alt={coverImageAlt || title}
                    title={coverImageTitle}
                    className="h-36 w-auto rounded-lg object-cover border border-border"
                  />
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">
                Blog Content (Paste formatted text or insert images & links)<span className="text-destructive">*</span>
              </label>
              <BlogRichEditor value={content} onChange={setContent} />
            </div>
          </div>
        )}

        {activeTab === "placement" && (
          <div className="space-y-6 bg-card border border-border rounded-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-sm font-medium">
                    Select Author<span className="text-destructive">*</span>
                  </label>
                  <Link href="/admin/authors" className="text-xs text-primary hover:underline">
                    + Manage Authors
                  </Link>
                </div>
                <select
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                >
                  <option value="">-- Choose Author --</option>
                  {authors.map((a) => (
                    <option key={a._id} value={a._id}>
                      {a.name} {a.designation ? `(${a.designation})` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Publish Date & Time</label>
                <input
                  type="datetime-local"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Views Count (Eye Icon)</label>
                <input
                  type="number"
                  min={0}
                  value={views}
                  onChange={(e) => setViews(Number(e.target.value))}
                  placeholder="e.g. 1250"
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium mb-1.5">Read Time</label>
                <input
                  type="text"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="e.g. 6 min read"
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Tags (comma separated)</label>
                <input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="CISA, Cyber Security, Audit"
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Publication Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                >
                  <option value="published">Published (Live)</option>
                  <option value="draft">Draft (Hidden)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 border border-border rounded-lg bg-muted/20">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={showOnHome}
                  onChange={(e) => setShowOnHome(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                <div>
                  <span className="block text-sm font-semibold">Show on Home Page</span>
                  <span className="text-xs text-muted-foreground">Display in Home insights/blogs</span>
                </div>
              </label>

              <div>
                <label className="block text-xs font-medium mb-1">Home Display Order</label>
                <input
                  type="number"
                  value={homeOrder}
                  onChange={(e) => setHomeOrder(Number(e.target.value))}
                  placeholder="0"
                  className="w-full p-2 border border-border rounded-md bg-background text-sm"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-primary"
                />
                <div>
                  <span className="block text-sm font-semibold">Featured on /blogs</span>
                  <span className="text-xs text-muted-foreground">Highlight at top of Blogs page</span>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border border-border rounded-lg p-4">
                <h3 className="font-semibold text-sm mb-3">
                  Assign Categories (Shows on Category & Course pages)
                </h3>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {categories.map((cat) => (
                    <label
                      key={cat._id}
                      className="flex items-center gap-2.5 p-2 rounded hover:bg-muted/50 cursor-pointer text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={selectedCategories.includes(cat._id)}
                        onChange={() => toggleCategory(cat._id)}
                        className="h-4 w-4 accent-primary"
                      />
                      <span>{cat.name}</span>
                    </label>
                  ))}
                  {categories.length === 0 && (
                    <p className="text-xs text-muted-foreground">No categories found.</p>
                  )}
                </div>
              </div>

              <div className="border border-border rounded-lg p-4">
                <h3 className="font-semibold text-sm mb-3">
                  Assign Subcategories (Save by Subcategory)
                </h3>
                <div className="max-h-60 overflow-y-auto space-y-2">
                  {subcategories.map((sub) => (
                    <label
                      key={sub._id}
                      className="flex items-center gap-2.5 p-2 rounded hover:bg-muted/50 cursor-pointer text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSubcategories.includes(sub._id)}
                        onChange={() => toggleSubcategory(sub._id)}
                        className="h-4 w-4 accent-primary"
                      />
                      <span>{sub.name}</span>
                    </label>
                  ))}
                  {subcategories.length === 0 && (
                    <p className="text-xs text-muted-foreground">No subcategories found.</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "seo" && (
          <div className="space-y-6 bg-card border border-border rounded-xl p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium mb-1.5">Meta Title</label>
                <input
                  type="text"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="SEO Page Title (60 chars recommended)"
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Focus Keywords</label>
                <input
                  type="text"
                  value={focusKeywords}
                  onChange={(e) => setFocusKeywords(e.target.value)}
                  placeholder="cisa certification, cisa exam guide, cyber security"
                  className="w-full p-3 border border-border rounded-lg bg-background text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Meta Description</label>
              <textarea
                value={metaDescription}
                onChange={(e) => setMetaDescription(e.target.value)}
                rows={3}
                placeholder="Compelling search snippet description (155-160 chars)..."
                className="w-full p-3 border border-border rounded-lg bg-background text-sm"
              />
            </div>

            <div className="border border-border rounded-lg p-4 space-y-4 bg-muted/20">
              <h3 className="font-semibold text-sm">Open Graph (OG) Image Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="block text-xs font-medium mb-1">OG Image URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ogImage}
                      onChange={(e) => setOgImage(e.target.value)}
                      placeholder="/uploads/... or https://..."
                      className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
                    />
                    <input
                      ref={ogInputRef}
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e.target.files?.[0], "og")}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadingOg}
                      onClick={() => ogInputRef.current?.click()}
                      className="px-3 py-2 border border-border rounded-lg bg-background hover:bg-muted text-xs font-medium inline-flex items-center gap-1 shrink-0"
                    >
                      <Upload size={14} />
                      <span>{uploadingOg ? "..." : "Upload"}</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">OG Image Alt Tag</label>
                  <input
                    type="text"
                    value={ogImageAlt}
                    onChange={(e) => setOgImageAlt(e.target.value)}
                    placeholder="OG image alt text"
                    className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">OG Image Title</label>
                  <input
                    type="text"
                    value={ogImageTitle}
                    onChange={(e) => setOgImageTitle(e.target.value)}
                    placeholder="OG image title"
                    className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">
                Custom Blog Page Schema (JSON-LD)
              </label>
              <textarea
                value={customSchema}
                onChange={(e) => setCustomSchema(e.target.value)}
                rows={6}
                placeholder='{"@context":"https://schema.org","@type":"BlogPosting","headline":"..."}'
                className="w-full p-3 border border-border rounded-lg bg-background font-mono text-xs"
              />
            </div>

            <div className="space-y-3 border-t border-border pt-5">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm">Blog FAQs</h3>
                <button
                  type="button"
                  onClick={addFaq}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-primary text-primary-foreground rounded-md"
                >
                  <Plus size={14} />
                  <span>Add FAQ</span>
                </button>
              </div>

              {faqs.map((faq, idx) => (
                <div key={idx} className="p-4 border border-border rounded-lg space-y-3 bg-muted/10">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-muted-foreground">
                      FAQ #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFaq(idx)}
                      className="text-destructive hover:opacity-80"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) => updateFaq(idx, "question", e.target.value)}
                    placeholder="Question"
                    className="w-full p-2.5 border border-border rounded-md bg-background text-sm"
                  />
                  <textarea
                    value={faq.answer}
                    onChange={(e) => updateFaq(idx, "answer", e.target.value)}
                    rows={2}
                    placeholder="Answer"
                    className="w-full p-2.5 border border-border rounded-md bg-background text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </form>
    </div>
  );
}