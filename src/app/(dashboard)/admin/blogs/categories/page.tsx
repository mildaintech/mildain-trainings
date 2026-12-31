'use client';

import React, { useEffect, useState } from 'react';
import { Save, Search, RefreshCw } from 'lucide-react';

interface CategoryItem {
  _id: string;
  name: string;
  slug: string;
  blogMetaTitle?: string;
  blogMetaDescription?: string;
  blogFocusKeyword?: string;
}

export default function BlogCategoriesSeoPage() {
  const [items, setItems] = useState<CategoryItem[]>([]);
  const [filtered, setFiltered] = useState<CategoryItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const loadCategories = async () => {
    setLoading(true);
    setMessage('');
    try {
      const res = await fetch('/api/admin/categories');
      const data = await res.json();
      const list = Array.isArray(data) ? data : data.data || [];
      setItems(list);
      setFiltered(list);
    } catch {
      setMessage('Failed to load categories.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  useEffect(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      setFiltered(items);
      return;
    }
    setFiltered(
      items.filter(
        (c) =>
          (c.name || '').toLowerCase().includes(q) ||
          (c.slug || '').toLowerCase().includes(q)
      )
    );
  }, [query, items]);

  const updateField = (
    id: string,
    field: 'blogMetaTitle' | 'blogMetaDescription' | 'blogFocusKeyword',
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) => (item._id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSave = async (item: CategoryItem) => {
    setSavingId(item._id);
    setMessage('');
    try {
      const res = await fetch(`/api/admin/categories/${item._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          blogMetaTitle: item.blogMetaTitle || '',
          blogMetaDescription: item.blogMetaDescription || '',
          blogFocusKeyword: item.blogFocusKeyword || '',
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      setMessage(`Saved blog SEO for ${item.name}.`);
    } catch {
      setMessage(`Failed to save blog SEO for ${item.name}.`);
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Blog Category SEO</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage meta title, description, and focus keyword for /category/[slug] blog pages.
          </p>
        </div>
        <button
          type="button"
          onClick={loadCategories}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      <div className="relative max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search category by name or slug..."
          className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm bg-white"
        />
      </div>

      {message && (
        <div className="px-4 py-2.5 rounded-md border border-emerald-200 bg-emerald-50 text-emerald-800 text-sm">
          {message}
        </div>
      )}

      {loading ? (
        <div className="text-sm text-gray-500 py-8">Loading categories...</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <div
              key={item._id}
              className="bg-white border border-gray-200 rounded-lg p-5 space-y-4 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h2 className="text-base font-semibold text-gray-900">{item.name}</h2>
                  <p className="text-xs text-gray-500">/category/{item.slug}</p>
                </div>
                <button
                  type="button"
                  disabled={savingId === item._id}
                  onClick={() => handleSave(item)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-medium w-fit"
                >
                  <Save size={15} />
                  {savingId === item._id ? 'Saving...' : 'Save SEO'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Blog Meta Title
                  </label>
                  <input
                    type="text"
                    value={item.blogMetaTitle || ''}
                    onChange={(e) => updateField(item._id, 'blogMetaTitle', e.target.value)}
                    placeholder="Enter blog category meta title"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Blog Focus Keyword
                  </label>
                  <input
                    type="text"
                    value={item.blogFocusKeyword || ''}
                    onChange={(e) => updateField(item._id, 'blogFocusKeyword', e.target.value)}
                    placeholder="Enter blog category focus keyword"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Blog Meta Description
                </label>
                <textarea
                  rows={2}
                  value={item.blogMetaDescription || ''}
                  onChange={(e) => updateField(item._id, 'blogMetaDescription', e.target.value)}
                  placeholder="Enter blog category meta description"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
