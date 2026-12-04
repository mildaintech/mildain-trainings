'use client';

import React, { useState } from 'react';
import { Share2, Bookmark, Check, Link2 } from 'lucide-react';

export default function BlogShareBar({
  title,
  slug,
}: {
  title: string;
  slug: string;
}) {
  const [copied, setCopied] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  const getShareUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}/blogs/${slug}`;
    }
    return `https://mildaintrainings.com/blogs/${slug}`;
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleSocialShare = (platform: 'linkedin' | 'x' | 'facebook') => {
    const url = encodeURIComponent(getShareUrl());
    const text = encodeURIComponent(title);
    let shareLink = '';

    if (platform === 'linkedin') {
      shareLink = `https://www.linkedin.com/sharing/share-offsite/?url=${url}`;
    } else if (platform === 'x') {
      shareLink = `https://twitter.com/intent/tweet?url=${url}&text=${text}`;
    } else {
      shareLink = `https://www.facebook.com/sharer/sharer.php?u=${url}`;
    }

    window.open(shareLink, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="mt-6 pt-4 border-t border-border flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground">
          <Share2 size={16} />
        </span>

        <button
          type="button"
          onClick={() => handleSocialShare('linkedin')}
          aria-label="Share on LinkedIn"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-primary text-primary-foreground text-xs font-bold transition-opacity hover:opacity-90"
        >
          in
        </button>

        <button
          type="button"
          onClick={() => handleSocialShare('x')}
          aria-label="Post on X"
          className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-full bg-foreground px-3 text-xs font-semibold text-background transition-opacity hover:opacity-90"
        >
          <span>𝕏</span>
          <span>Post</span>
        </button>

        <button
          type="button"
          onClick={() => handleSocialShare('facebook')}
          aria-label="Share on Facebook"
          className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-md bg-primary/15 text-primary text-xs font-bold transition-colors hover:bg-primary hover:text-primary-foreground"
        >
          f
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          aria-label="Copy article link"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md border border-border bg-background px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary hover:text-primary"
        >
          {copied ? <Check size={14} className="text-primary" /> : <Link2 size={14} />}
          <span>{copied ? 'Copied' : 'Copy Link'}</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => setBookmarked((prev) => !prev)}
        className={`inline-flex cursor-pointer items-center gap-1.5 text-sm font-medium transition-colors ${
          bookmarked ? 'text-primary font-semibold' : 'text-foreground hover:text-primary'
        }`}
      >
        <Bookmark size={16} className={bookmarked ? 'fill-primary text-primary' : ''} />
        <span>{bookmarked ? 'Bookmarked' : 'Bookmark'}</span>
      </button>
    </div>
  );
}