"use client";

import React, { useState } from "react";
import { X, AlertCircle } from "lucide-react";

export default function HeroSectionTab({ formData, setFormData }: { formData: any; setFormData: any }) {
  const [error, setError] = useState("");

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1 * 1024 * 1024) {
      setError("Image size must be less than 1MB");
      return;
    }
    setError("");
    try {
      const res = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
        method: "POST",
        body: file,
      });
      if (!res.ok) {
        throw new Error("Failed to upload image");
      }
      const data = await res.json();
      if (data.url) {
        setFormData((prev: any) => ({ ...prev, [field]: data.url }));
      }
    } catch {
      setError("Failed to upload image. Please try again.");
    }
  };

  const removeImage = (field: string) => {
    setFormData((prev: any) => ({ ...prev, [field]: "" }));
    setError("");
  };

  const updateBullet = (index: number, value: string) => {
    const current = Array.isArray(formData.heroSubtitleLines) ? [...formData.heroSubtitleLines] : [];
    current[index] = value;
    setFormData((prev: any) => ({ ...prev, heroSubtitleLines: current }));
  };

  const addBullet = () => {
    const current = Array.isArray(formData.heroSubtitleLines) ? [...formData.heroSubtitleLines] : [];
    current.push("");
    setFormData((prev: any) => ({ ...prev, heroSubtitleLines: current }));
  };

  const removeBullet = (index: number) => {
    const current = Array.isArray(formData.heroSubtitleLines) ? [...formData.heroSubtitleLines] : [];
    current.splice(index, 1);
    setFormData((prev: any) => ({ ...prev, heroSubtitleLines: current }));
  };

  const bullets = Array.isArray(formData.heroSubtitleLines) ? formData.heroSubtitleLines : [];
  const heroButtons = Array.isArray(formData.heroButtons) ? formData.heroButtons : [];

  const addHeroButton = () => {
    const next = [...heroButtons, { label: "", url: "", style: heroButtons.length === 0 ? "primary" : "outline" }];
    setFormData((prev: any) => ({ ...prev, heroButtons: next }));
  };

  const updateHeroButton = (index: number, field: string, value: string) => {
    const next = [...heroButtons];
    next[index] = { ...(next[index] || {}), [field]: value };
    setFormData((prev: any) => ({ ...prev, heroButtons: next }));
  };

  const removeHeroButton = (index: number) => {
    const next = [...heroButtons];
    next.splice(index, 1);
    setFormData((prev: any) => ({ ...prev, heroButtons: next }));
  };

  return (
    <div className="bg-white border border-gray-200 rounded-sm shadow-sm p-6 space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-sm flex items-center gap-2 text-[13px] font-medium">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button type="button" onClick={() => setError("")} className="ml-auto">
            <X size={14} />
          </button>
        </div>
      )}

      <h2 className="text-[12px] font-bold text-gray-900 uppercase tracking-wider border-b border-gray-100 pb-2">
        Hero Section Settings
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Main Hero Title (H1)</label>
          <input
            type="text"
            value={formData.heroTitle || ""}
            onChange={(e) => setFormData((prev: any) => ({ ...prev, heroTitle: e.target.value }))}
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all text-[13px]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Hero Subtitle</label>
          <textarea
            rows={2}
            value={formData.heroSubtitle || ""}
            onChange={(e) => setFormData((prev: any) => ({ ...prev, heroSubtitle: e.target.value }))}
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all text-[13px]"
          />
        </div>

        <div className="md:col-span-2 space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-[13px] font-bold text-gray-700">Bullet Points</label>
            <button
              type="button"
              onClick={addBullet}
              className="text-xs font-semibold text-gray-900 underline"
            >
              Add Bullet
            </button>
          </div>
          {bullets.map((bullet: string, idx: number) => (
            <div key={idx} className="flex items-center gap-2">
              <input
                type="text"
                value={bullet}
                onChange={(e) => updateBullet(idx, e.target.value)}
                className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
              />
              <button
                type="button"
                onClick={() => removeBullet(idx)}
                className="px-2.5 py-2 text-xs font-bold text-red-600 border border-red-200 rounded-sm"
              >
                X
              </button>
            </div>
          ))}
        </div>

        <div>
          <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Hero Banner Image URL</label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={formData.heroBannerImage || ""}
              onChange={(e) => setFormData((prev: any) => ({ ...prev, heroBannerImage: e.target.value }))}
              className="flex-1 px-3 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
            />
            <label className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-sm text-xs font-semibold cursor-pointer">
              Upload
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleImageUpload(e, "heroBannerImage")}
              />
            </label>
            {formData.heroBannerImage && (
              <button
                type="button"
                onClick={() => removeImage("heroBannerImage")}
                className="px-2.5 py-2 text-xs text-red-600 border border-red-200 rounded-sm"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div>
          <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Hero Banner Alt Text</label>
          <input
            type="text"
            value={formData.heroBannerAlt || ""}
            onChange={(e) => setFormData((prev: any) => ({ ...prev, heroBannerAlt: e.target.value }))}
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Hero Video URL (YouTube or MP4)</label>
          <input
            type="text"
            name="heroVideoUrl"
            value={formData.heroVideoUrl || ""}
            onChange={(e) => setFormData((prev: any) => ({ ...prev, heroVideoUrl: e.target.value }))}
            placeholder="https://www.youtube.com/watch?v=... or /uploads/video.mp4"
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Hero Video Title</label>
          <input
            type="text"
            name="heroVideoTitle"
            value={formData.heroVideoTitle || ""}
            onChange={(e) => setFormData((prev: any) => ({ ...prev, heroVideoTitle: e.target.value }))}
            placeholder="Course preview video title"
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Provider Name</label>
          <input
            type="text"
            value={formData.provider || ""}
            onChange={(e) => setFormData((prev: any) => ({ ...prev, provider: e.target.value }))}
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
          />
        </div>

        <div>
          <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Provider Logo URL</label>
          <input
            type="text"
            value={formData.heroProviderLogo || ""}
            onChange={(e) => setFormData((prev: any) => ({ ...prev, heroProviderLogo: e.target.value }))}
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
          />
        </div>

        <div className="md:col-span-2">
          <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Provider Logo Link URL</label>
          <input
            type="text"
            value={formData.heroProviderLogoUrl || ""}
            onChange={(e) => setFormData((prev: any) => ({ ...prev, heroProviderLogoUrl: e.target.value }))}
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all text-[13px]"
          />
        </div>

        <div className="md:col-span-2 space-y-2 border-t border-gray-100 pt-4">
          <div className="flex items-center justify-between">
            <label className="block text-[13px] font-bold text-gray-700">Hero CTA Buttons</label>
            <button type="button" onClick={addHeroButton} className="text-xs font-semibold text-gray-900 underline">
              Add Button
            </button>
          </div>
          {heroButtons.map((btn: any, idx: number) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2">
              <input
                type="text"
                value={btn?.label || ""}
                placeholder="Button label"
                onChange={(e) => updateHeroButton(idx, "label", e.target.value)}
                className="md:col-span-4 px-3 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
              />
              <input
                type="text"
                value={btn?.url || ""}
                placeholder="/url or #training-journey"
                onChange={(e) => updateHeroButton(idx, "url", e.target.value)}
                className="md:col-span-5 px-3 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
              />
              <select
                value={btn?.style || (idx === 0 ? "primary" : "outline")}
                onChange={(e) => updateHeroButton(idx, "style", e.target.value)}
                className="md:col-span-2 px-2 py-2 bg-white border border-gray-300 rounded-sm text-[13px]"
              >
                <option value="primary">Primary</option>
                <option value="outline">Outline</option>
              </select>
              <button
                type="button"
                onClick={() => removeHeroButton(idx)}
                className="md:col-span-1 px-2.5 py-2 text-xs font-bold text-red-600 border border-red-200 rounded-sm"
              >
                X
              </button>
            </div>
          ))}
        </div>

        <div className="md:col-span-2 border-t border-gray-100 pt-5 mt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-[13px] font-bold text-gray-700 mb-1.5">CPE Course Credits</label>
              <input
                type="number"
                value={formData.cpeCredits || ""}
                onChange={(e) => setFormData((prev: any) => ({ ...prev, cpeCredits: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Trustpilot Rating</label>
              <input
                type="number"
                step="0.1"
                value={formData.trustpilotRating || ""}
                onChange={(e) => setFormData((prev: any) => ({ ...prev, trustpilotRating: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all text-[13px]"
              />
            </div>
            <div>
              <label className="block text-[13px] font-bold text-gray-700 mb-1.5">Total Learners Count</label>
              <input
                type="number"
                value={formData.learnerCount || ""}
                onChange={(e) => setFormData((prev: any) => ({ ...prev, learnerCount: e.target.value }))}
                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-sm focus:border-gray-900 focus:ring-1 focus:ring-gray-900 outline-none transition-all text-[13px]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
