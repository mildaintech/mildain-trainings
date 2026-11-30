"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Code,
  RemoveFormatting,
  Upload,
  X,
} from "lucide-react";

interface BlogRichEditorProps {
  value: string;
  onChange: (html: string) => void;
}

function sanitizePastedHtml(html: string): string {
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");

  const allowedTags = new Set([
    "P",
    "BR",
    "B",
    "STRONG",
    "I",
    "EM",
    "U",
    "H1",
    "H2",
    "H3",
    "H4",
    "UL",
    "OL",
    "LI",
    "A",
    "IMG",
    "BLOCKQUOTE",
    "TABLE",
    "THEAD",
    "TBODY",
    "TR",
    "TH",
    "TD",
    "CODE",
    "PRE",
  ]);

  const cleanNode = (node: Element) => {
    const children = Array.from(node.children);
    for (const child of children) {
      cleanNode(child);
      if (!allowedTags.has(child.tagName)) {
        const fragment = doc.createDocumentFragment();
        while (child.firstChild) {
          fragment.appendChild(child.firstChild);
        }
        child.replaceWith(fragment);
      } else {
        const attrs = Array.from(child.attributes);
        for (const attr of attrs) {
          const name = attr.name.toLowerCase();
          if (child.tagName === "A" && (name === "href" || name === "target" || name === "rel")) {
            continue;
          }
          if (
            child.tagName === "IMG" &&
            (name === "src" || name === "alt" || name === "title")
          ) {
            continue;
          }
          child.removeAttribute(attr.name);
        }
        if (child.tagName === "A") {
          child.setAttribute("target", "_blank");
          child.setAttribute("rel", "noopener noreferrer");
        }
      }
    }
  };

  cleanNode(doc.body);
  return doc.body.innerHTML;
}

export default function BlogRichEditor({ value, onChange }: BlogRichEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const [sourceMode, setSourceMode] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");

  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imageTitle, setImageTitle] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (editorRef.current && !sourceMode && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || "";
    }
  }, [value, sourceMode]);

  const saveSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      savedRangeRef.current = selection.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    const selection = window.getSelection();
    if (selection && savedRangeRef.current) {
      selection.removeAllRanges();
      selection.addRange(savedRangeRef.current);
    }
  };

  const syncHtml = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  const execCmd = (command: string, commandValue?: string) => {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    syncHtml();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    const htmlData = e.clipboardData.getData("text/html");
    if (htmlData) {
      e.preventDefault();
      const cleaned = sanitizePastedHtml(htmlData);
      document.execCommand("insertHTML", false, cleaned);
      syncHtml();
    }
  };

  const openLinkModal = () => {
    saveSelection();
    const selectedText = window.getSelection()?.toString() || "";
    setLinkText(selectedText);
    setLinkUrl("");
    setShowLinkModal(true);
  };

  const insertLink = () => {
    if (!linkUrl.trim()) return;
    const formattedUrl =
      linkUrl.startsWith("http://") || linkUrl.startsWith("https://") || linkUrl.startsWith("/")
        ? linkUrl.trim()
        : `https://${linkUrl.trim()}`;

    editorRef.current?.focus();
    restoreSelection();

    const anchorText = linkText.trim() || formattedUrl;
    const html = `<a href="${formattedUrl}" target="_blank" rel="noopener noreferrer">${anchorText}</a>`;
    document.execCommand("insertHTML", false, html);
    syncHtml();
    setShowLinkModal(false);
    setLinkUrl("");
    setLinkText("");
  };

  const openImageModal = () => {
    saveSelection();
    setImageUrl("");
    setImageAlt("");
    setImageTitle("");
    setShowImageModal(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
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
        setImageUrl(uploadedUrl);
      } else {
        alert(data.error || "Image upload failed");
      }
    } catch {
      alert("Image upload failed");
    } finally {
      setUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const insertImage = () => {
    if (!imageUrl.trim()) return;
    editorRef.current?.focus();
    restoreSelection();

    const safeAlt = imageAlt.replace(/"/g, "&quot;");
    const safeTitle = imageTitle.replace(/"/g, "&quot;");
    const html = `<figure class="my-6"><img src="${imageUrl.trim()}" alt="${safeAlt}" title="${safeTitle}" class="rounded-lg max-w-full h-auto" /></figure><p><br/></p>`;
    document.execCommand("insertHTML", false, html);
    syncHtml();
    setShowImageModal(false);
    setImageUrl("");
    setImageAlt("");
    setImageTitle("");
  };

  return (
    <div className="border border-border rounded-lg overflow-hidden bg-background">
      <div className="flex flex-wrap items-center gap-1 p-2 bg-muted/50 border-b border-border">
        {!sourceMode && (
          <>
            <button
              type="button"
              onClick={() => execCmd("formatBlock", "<h2>")}
              title="Heading 2"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Heading2 size={16} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("formatBlock", "<h3>")}
              title="Heading 3"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Heading3 size={16} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("formatBlock", "<p>")}
              title="Paragraph"
              className="px-2 py-1 text-xs font-semibold rounded hover:bg-background text-foreground transition-colors"
            >
              P
            </button>

            <span className="h-5 w-px bg-border mx-1" />

            <button
              type="button"
              onClick={() => execCmd("bold")}
              title="Bold"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Bold size={16} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("italic")}
              title="Italic"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Italic size={16} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("underline")}
              title="Underline"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Underline size={16} />
            </button>

            <span className="h-5 w-px bg-border mx-1" />

            <button
              type="button"
              onClick={() => execCmd("insertUnorderedList")}
              title="Bullet List"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <List size={16} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("insertOrderedList")}
              title="Numbered List"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <ListOrdered size={16} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("formatBlock", "<blockquote>")}
              title="Quote"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Quote size={16} />
            </button>

            <span className="h-5 w-px bg-border mx-1" />

            <button
              type="button"
              onClick={openLinkModal}
              title="Insert Link"
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded hover:bg-background text-foreground transition-colors"
            >
              <LinkIcon size={15} />
              <span>Link</span>
            </button>
            <button
              type="button"
              onClick={openImageModal}
              title="Insert Image"
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded hover:bg-background text-foreground transition-colors"
            >
              <ImageIcon size={15} />
              <span>Image</span>
            </button>
            <button
              type="button"
              onClick={() => execCmd("removeFormat")}
              title="Clear Formatting"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <RemoveFormatting size={16} />
            </button>
          </>
        )}

        <div className="ml-auto">
          <button
            type="button"
            onClick={() => setSourceMode(!sourceMode)}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded transition-colors ${
              sourceMode
                ? "bg-primary text-primary-foreground"
                : "hover:bg-background text-muted-foreground"
            }`}
          >
            <Code size={14} />
            <span>{sourceMode ? "Visual Editor" : "HTML Source"}</span>
          </button>
        </div>
      </div>

      {sourceMode ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={18}
          className="w-full p-4 font-mono text-sm bg-background text-foreground outline-none resize-y"
          placeholder="<p>Paste or write HTML content here...</p>"
        />
      ) : (
        <div
          ref={editorRef}
          contentEditable
          onInput={syncHtml}
          onPaste={handlePaste}
          className="min-h-[380px] max-h-[650px] overflow-y-auto p-5 text-[15px] leading-relaxed text-foreground outline-none prose prose-slate max-w-none [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic"
        />
      )}

      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border rounded-xl max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Insert Hyperlink</h3>
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Link Text</label>
              <input
                type="text"
                value={linkText}
                onChange={(e) => setLinkText(e.target.value)}
                placeholder="e.g. Explore CISA Course"
                className="w-full p-2.5 border border-border rounded-md bg-background text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">URL*</label>
              <input
                type="text"
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://mildaintrainings.com/courses/..."
                className="w-full p-2.5 border border-border rounded-md bg-background text-sm"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowLinkModal(false)}
                className="px-4 py-2 text-sm border border-border rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={insertLink}
                className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md font-semibold"
              >
                Insert Link
              </button>
            </div>
          </div>
        </div>
      )}

      {showImageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border rounded-xl max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Insert Image in Blog</h3>
              <button
                type="button"
                onClick={() => setShowImageModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Upload Image</label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadingImage}
                onClick={() => fileInputRef.current?.click()}
                className="w-full flex items-center justify-center gap-2 p-2.5 border border-dashed border-border rounded-md text-sm hover:bg-muted/50"
              >
                <Upload size={16} />
                <span>{uploadingImage ? "Uploading..." : "Choose File from Computer"}</span>
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Or Image URL*</label>
              <input
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/uploads/... or https://..."
                className="w-full p-2.5 border border-border rounded-md bg-background text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Image Alt Tag*</label>
                <input
                  type="text"
                  value={imageAlt}
                  onChange={(e) => setImageAlt(e.target.value)}
                  placeholder="Describe image for SEO"
                  className="w-full p-2.5 border border-border rounded-md bg-background text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Image Title</label>
                <input
                  type="text"
                  value={imageTitle}
                  onChange={(e) => setImageTitle(e.target.value)}
                  placeholder="Hover title"
                  className="w-full p-2.5 border border-border rounded-md bg-background text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowImageModal(false)}
                className="px-4 py-2 text-sm border border-border rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={insertImage}
                disabled={!imageUrl.trim()}
                className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md font-semibold disabled:opacity-50"
              >
                Insert Image
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}