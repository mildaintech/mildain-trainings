"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Image as ImageIcon,
  Code,
  RemoveFormatting,
  Upload,
  X,
  Table as TableIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo2,
  Redo2,
  Minus,
  Indent,
  Outdent,
  Plus,
  Trash2,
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
    "S",
    "STRIKE",
    "SUB",
    "SUP",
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
    "HR",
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
          if (
            (child.tagName === "TD" || child.tagName === "TH") &&
            (name === "colspan" || name === "rowspan")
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
  const [blockType, setBlockType] = useState("P");
  const [textColor, setTextColor] = useState("#0f172a");
  const [highlightColor, setHighlightColor] = useState("#fef08a");

  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkText, setLinkText] = useState("");

  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const [imageAlt, setImageAlt] = useState("");
  const [imageTitle, setImageTitle] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const [showTableModal, setShowTableModal] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);
  const [tableHasHeader, setTableHasHeader] = useState(true);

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

  const handleBlockChange = (tag: string) => {
    setBlockType(tag);
    if (tag === "PRE") {
      execCmd("formatBlock", "<pre>");
    } else if (tag === "BLOCKQUOTE") {
      execCmd("formatBlock", "<blockquote>");
    } else {
      execCmd("formatBlock", `<${tag.toLowerCase()}>`);
    }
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

  const getActiveCell = (): HTMLTableCellElement | null => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return null;
    let node: Node | null = selection.anchorNode;
    while (node && node !== editorRef.current) {
      if (node.nodeName === "TD" || node.nodeName === "TH") {
        return node as HTMLTableCellElement;
      }
      node = node.parentNode;
    }
    return null;
  };

  const openTableModal = () => {
    saveSelection();
    setTableRows(3);
    setTableCols(3);
    setTableHasHeader(true);
    setShowTableModal(true);
  };

  const insertTable = () => {
    const rows = Math.max(1, Math.min(30, Number(tableRows) || 3));
    const cols = Math.max(1, Math.min(12, Number(tableCols) || 3));

    let html = "<table>";
    if (tableHasHeader) {
      html += "<thead><tr>";
      for (let c = 0; c < cols; c++) {
        html += `<th>Header ${c + 1}</th>`;
      }
      html += "</tr></thead>";
    }
    html += "<tbody>";
    const bodyRows = tableHasHeader ? Math.max(1, rows - 1) : rows;
    for (let r = 0; r < bodyRows; r++) {
      html += "<tr>";
      for (let c = 0; c < cols; c++) {
        html += "<td>Cell</td>";
      }
      html += "</tr>";
    }
    html += "</tbody></table><p><br/></p>";

    editorRef.current?.focus();
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    syncHtml();
    setShowTableModal(false);
  };

  const addTableRow = (position: "above" | "below") => {
    const cell = getActiveCell();
    if (!cell) {
      alert("Click inside a table cell first.");
      return;
    }
    const row = cell.parentElement as HTMLTableRowElement;
    const table = row.closest("table");
    if (!table) return;

    const colCount = row.cells.length;
    const newRow = document.createElement("tr");
    for (let i = 0; i < colCount; i++) {
      const td = document.createElement("td");
      td.textContent = "Cell";
      newRow.appendChild(td);
    }

    if (position === "above") {
      row.parentNode?.insertBefore(newRow, row);
    } else {
      row.parentNode?.insertBefore(newRow, row.nextSibling);
    }
    syncHtml();
  };

  const addTableColumn = (position: "left" | "right") => {
    const cell = getActiveCell();
    if (!cell) {
      alert("Click inside a table cell first.");
      return;
    }
    const row = cell.parentElement as HTMLTableRowElement;
    const table = row.closest("table");
    if (!table) return;

    const cellIndex = cell.cellIndex;
    const allRows = Array.from(table.rows);
    for (const r of allRows) {
      const isHeader = r.parentElement?.tagName === "THEAD";
      const newCell = document.createElement(isHeader ? "th" : "td");
      newCell.textContent = isHeader ? "Header" : "Cell";
      const refCell = position === "left" ? r.cells[cellIndex] : r.cells[cellIndex + 1];
      r.insertBefore(newCell, refCell || null);
    }
    syncHtml();
  };

  const deleteTableRow = () => {
    const cell = getActiveCell();
    if (!cell) {
      alert("Click inside a table cell first.");
      return;
    }
    const row = cell.parentElement as HTMLTableRowElement;
    const table = row.closest("table");
    if (!table) return;

    if (table.rows.length <= 1) {
      table.remove();
    } else {
      row.remove();
    }
    syncHtml();
  };

  const deleteTableColumn = () => {
    const cell = getActiveCell();
    if (!cell) {
      alert("Click inside a table cell first.");
      return;
    }
    const row = cell.parentElement as HTMLTableRowElement;
    const table = row.closest("table");
    if (!table) return;

    if (row.cells.length <= 1) {
      table.remove();
    } else {
      const cellIndex = cell.cellIndex;
      for (const r of Array.from(table.rows)) {
        if (r.cells[cellIndex]) {
          r.deleteCell(cellIndex);
        }
      }
    }
    syncHtml();
  };

  const deleteTable = () => {
    const cell = getActiveCell();
    if (!cell) {
      alert("Click inside a table cell first.");
      return;
    }
    const table = cell.closest("table");
    if (table) {
      table.remove();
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
      const res = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
        method: "POST",
        body: file,
      });

      const data = await res.json();
      const uploadedUrl = data.url || data.pathname;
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
              onClick={() => execCmd("undo")}
              title="Undo"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Undo2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("redo")}
              title="Redo"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Redo2 size={15} />
            </button>

            <span className="h-5 w-px bg-border mx-1" />

            <select
              value={blockType}
              onChange={(e) => handleBlockChange(e.target.value)}
              title="Text Style"
              className="px-2 py-1.5 text-xs font-semibold rounded border border-border bg-background text-foreground"
            >
              <option value="P">Paragraph</option>
              <option value="H1">Heading 1</option>
              <option value="H2">Heading 2</option>
              <option value="H3">Heading 3</option>
              <option value="H4">Heading 4</option>
              <option value="BLOCKQUOTE">Blockquote</option>
              <option value="PRE">Code Block</option>
            </select>

            <span className="h-5 w-px bg-border mx-1" />

            <button
              type="button"
              onClick={() => execCmd("bold")}
              title="Bold"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Bold size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("italic")}
              title="Italic"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Italic size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("underline")}
              title="Underline"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Underline size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("strikeThrough")}
              title="Strikethrough"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Strikethrough size={15} />
            </button>

            <label
              title="Text Color"
              className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-background text-xs font-semibold cursor-pointer"
            >
              <span>A</span>
              <input
                type="color"
                value={textColor}
                onChange={(e) => {
                  setTextColor(e.target.value);
                  execCmd("foreColor", e.target.value);
                }}
                className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
              />
            </label>

            <label
              title="Highlight Color"
              className="inline-flex items-center gap-1 px-2 py-1 rounded hover:bg-background text-xs font-semibold cursor-pointer"
            >
              <span className="px-1 bg-yellow-200 text-slate-900 rounded">H</span>
              <input
                type="color"
                value={highlightColor}
                onChange={(e) => {
                  setHighlightColor(e.target.value);
                  execCmd("hiliteColor", e.target.value);
                }}
                className="w-4 h-4 p-0 border-0 bg-transparent cursor-pointer"
              />
            </label>

            <span className="h-5 w-px bg-border mx-1" />

            <button
              type="button"
              onClick={() => execCmd("justifyLeft")}
              title="Align Left"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <AlignLeft size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("justifyCenter")}
              title="Align Center"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <AlignCenter size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("justifyRight")}
              title="Align Right"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <AlignRight size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("justifyFull")}
              title="Justify"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <AlignJustify size={15} />
            </button>

            <span className="h-5 w-px bg-border mx-1" />

            <button
              type="button"
              onClick={() => execCmd("insertUnorderedList")}
              title="Bullet List"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <List size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("insertOrderedList")}
              title="Numbered List"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <ListOrdered size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("indent")}
              title="Increase Indent"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Indent size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("outdent")}
              title="Decrease Indent"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Outdent size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("formatBlock", "<blockquote>")}
              title="Quote"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Quote size={15} />
            </button>
            <button
              type="button"
              onClick={() => execCmd("insertHorizontalRule")}
              title="Insert Horizontal Divider"
              className="p-2 rounded hover:bg-background text-foreground transition-colors"
            >
              <Minus size={15} />
            </button>

            <span className="h-5 w-px bg-border mx-1" />

            <button
              type="button"
              onClick={openTableModal}
              title="Insert Table"
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded hover:bg-background text-foreground transition-colors"
            >
              <TableIcon size={15} />
              <span>Table</span>
            </button>

            <button
              type="button"
              onClick={() => addTableRow("below")}
              title="Add Row Below"
              className="flex items-center gap-0.5 px-2 py-1.5 text-xs rounded hover:bg-background text-foreground transition-colors"
            >
              <Plus size={12} />
              <span>Row</span>
            </button>

            <button
              type="button"
              onClick={() => addTableColumn("right")}
              title="Add Column Right"
              className="flex items-center gap-0.5 px-2 py-1.5 text-xs rounded hover:bg-background text-foreground transition-colors"
            >
              <Plus size={12} />
              <span>Col</span>
            </button>

            <button
              type="button"
              onClick={deleteTableRow}
              title="Delete Current Row"
              className="flex items-center gap-0.5 px-2 py-1.5 text-xs rounded hover:bg-background text-destructive transition-colors"
            >
              <Trash2 size={12} />
              <span>Row</span>
            </button>

            <button
              type="button"
              onClick={deleteTableColumn}
              title="Delete Current Column"
              className="flex items-center gap-0.5 px-2 py-1.5 text-xs rounded hover:bg-background text-destructive transition-colors"
            >
              <Trash2 size={12} />
              <span>Col</span>
            </button>

            <button
              type="button"
              onClick={deleteTable}
              title="Delete Entire Table"
              className="flex items-center gap-0.5 px-2 py-1.5 text-xs rounded hover:bg-background text-destructive transition-colors"
            >
              <Trash2 size={12} />
              <span>Table</span>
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
              <RemoveFormatting size={15} />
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
          className="min-h-[420px] max-h-[700px] overflow-y-auto p-5 text-[15px] leading-relaxed text-foreground outline-none prose prose-slate max-w-none [&_h1]:text-3xl [&_h1]:font-bold [&_h1]:mt-6 [&_h1]:mb-3 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-6 [&_h2]:mb-3 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:mt-5 [&_h3]:mb-2 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:mt-4 [&_h4]:mb-2 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-3 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-primary [&_blockquote]:pl-4 [&_blockquote]:italic [&_pre]:bg-muted [&_pre]:p-3 [&_pre]:rounded-md [&_pre]:font-mono [&_pre]:text-xs [&_table]:w-full [&_table]:border-collapse [&_table]:my-4 [&_th]:border [&_th]:border-border [&_th]:bg-muted/60 [&_th]:p-2.5 [&_th]:text-left [&_th]:font-semibold [&_td]:border [&_td]:border-border [&_td]:p-2.5"
        />
      )}

      {showTableModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-card border border-border rounded-xl max-w-sm w-full p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Insert Table</h3>
              <button
                type="button"
                onClick={() => setShowTableModal(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Rows</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={tableRows}
                  onChange={(e) => setTableRows(Number(e.target.value))}
                  className="w-full p-2.5 border border-border rounded-md bg-background text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Columns</label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={tableCols}
                  onChange={(e) => setTableCols(Number(e.target.value))}
                  className="w-full p-2.5 border border-border rounded-md bg-background text-sm"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={tableHasHeader}
                onChange={(e) => setTableHasHeader(e.target.checked)}
                className="h-4 w-4 accent-primary"
              />
              <span>Include Header Row</span>
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowTableModal(false)}
                className="px-4 py-2 text-sm border border-border rounded-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={insertTable}
                className="px-4 py-2 text-sm bg-primary text-primary-foreground rounded-md font-semibold"
              >
                Insert Table
              </button>
            </div>
          </div>
        </div>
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