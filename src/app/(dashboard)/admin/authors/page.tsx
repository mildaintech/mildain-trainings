"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, Upload, UserCheck, ArrowLeft } from "lucide-react";

interface AuthorItem {
  _id: string;
  name: string;
  slug: string;
  image: string;
  imageTitle: string;
  imageAlt: string;
  designation: string;
  description: string;
  isActive: boolean;
  blogCount?: number;
}

export default function AdminAuthorsPage() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [authors, setAuthors] = useState<AuthorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [imageTitle, setImageTitle] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [designation, setDesignation] = useState("");
  const [description, setDescription] = useState("");
  const [isActive, setIsActive] = useState(true);

  const fetchAuthors = async () => {
    try {
      const res = await fetch("/api/admin/authors");
      const data = await res.json();
      setAuthors(data.authors || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuthors();
  }, []);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setImage("");
    setImageTitle("");
    setImageAlt("");
    setDesignation("");
    setDescription("");
    setIsActive(true);
  };

  const handleEdit = (author: AuthorItem) => {
    setEditingId(author._id);
    setName(author.name);
    setImage(author.image || "");
    setImageTitle(author.imageTitle || "");
    setImageAlt(author.imageAlt || "");
    setDesignation(author.designation || "");
    setDescription(author.description || "");
    setIsActive(author.isActive !== false);
  };

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const res = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
        method: "POST",
        body: file,
      });
      const data = await res.json();
      const uploadedUrl = data.url || data.pathname;
      if (res.ok && uploadedUrl) {
        setImage(uploadedUrl);
      } else {
        alert(data.error || "Upload failed");
      }
    } finally {
      setUploading(false);
      if (fileRef.current) {
        fileRef.current.value = "";
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Author name is required");
      return;
    }

    setSaving(true);
    try {
      const url = editingId ? `/api/admin/authors/${editingId}` : "/api/admin/authors";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          image,
          imageTitle,
          imageAlt,
          designation,
          description,
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to save author");
        return;
      }

      resetForm();
      fetchAuthors();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this author?")) return;
    const res = await fetch(`/api/admin/authors/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Cannot delete author");
      return;
    }
    fetchAuthors();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/blogs"
            className="p-2 rounded-lg border border-border hover:bg-muted transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Blog Authors</h1>
            <p className="text-sm text-muted-foreground">
              Save authors separately and assign them to blog posts
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleSubmit}
          className="bg-card border border-border rounded-xl p-5 space-y-4 h-fit"
        >
          <h2 className="font-bold text-base flex items-center gap-2">
            <UserCheck size={18} className="text-primary" />
            <span>{editingId ? "Edit Author" : "Add New Author"}</span>
          </h2>

          <div>
            <label className="block text-xs font-medium mb-1">
              Author Name<span className="text-destructive">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ravendra Singh"
              className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Author Designation</label>
            <input
              type="text"
              value={designation}
              onChange={(e) => setDesignation(e.target.value)}
              placeholder="e.g. Senior Cybersecurity Architect"
              className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Author Photo</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="/uploads/... or https://..."
                className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
              />
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleUpload(e.target.files?.[0])}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploading}
                onClick={() => fileRef.current?.click()}
                className="px-3 py-2 border border-border rounded-lg text-xs font-medium inline-flex items-center gap-1 shrink-0"
              >
                <Upload size={14} />
                <span>{uploading ? "..." : "Upload"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Image Alt Tag</label>
              <input
                type="text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="Author photo alt"
                className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Image Title</label>
              <input
                type="text"
                value={imageTitle}
                onChange={(e) => setImageTitle(e.target.value)}
                placeholder="Author photo title"
                className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Author Description / Bio</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Short author bio displayed on blog and author profile page..."
              className="w-full p-2.5 border border-border rounded-lg bg-background text-sm"
            />
          </div>

          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="h-4 w-4 accent-primary"
            />
            <span>Active Author</span>
          </label>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 bg-primary text-primary-foreground rounded-lg text-sm font-semibold"
            >
              <Plus size={16} />
              <span>{saving ? "Saving..." : editingId ? "Update Author" : "Save Author"}</span>
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2.5 border border-border rounded-lg text-sm"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-2 bg-card border border-border rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground">Loading authors...</div>
          ) : authors.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No authors saved yet. Add your first author on the left.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {authors.map((author) => (
                <div
                  key={author._id}
                  className="p-4 flex items-center justify-between gap-4 hover:bg-muted/20"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {author.image ? (
                      <img
                        src={author.image}
                        alt={author.imageAlt || author.name}
                        title={author.imageTitle}
                        className="w-12 h-12 rounded-full object-cover border border-border shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center shrink-0">
                        {author.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-sm truncate">{author.name}</h3>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                          {author.blogCount || 0} Blogs
                        </span>
                      </div>
                      {author.designation && (
                        <p className="text-xs text-muted-foreground truncate">
                          {author.designation}
                        </p>
                      )}
                      <Link
                        href={`/blogs/author/${author.slug}`}
                        target="_blank"
                        className="text-xs text-primary hover:underline"
                      >
                        /blogs/author/{author.slug}
                      </Link>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleEdit(author)}
                      className="p-2 rounded-lg border border-border hover:bg-muted"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(author._id)}
                      className="p-2 rounded-lg border border-border text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}