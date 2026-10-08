import { useEffect, useMemo, useRef, useState } from "react";
import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";

const TOOLS = [
  { id: "edit", title: "Edit PDF", description: "Add text to every page", icon: "✦", multiple: false },
  { id: "merge", title: "Merge PDFs", description: "Combine documents in order", icon: "⊞", multiple: true },
  { id: "split", title: "Split PDF", description: "Extract a selected page range", icon: "✂", multiple: false },
  { id: "compress", title: "Compress PDF", description: "Optimize and re-save a document", icon: "⇣", multiple: false },
  { id: "rotate", title: "Rotate pages", description: "Rotate every page clockwise", icon: "↻", multiple: false },
  { id: "watermark", title: "Watermark", description: "Add a text watermark to every page", icon: "W", multiple: false },
  { id: "numbers", title: "Page numbers", description: "Number every page automatically", icon: "#", multiple: false },
];

function download(bytes, filename) {
  const blob = new Blob([bytes], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function outputName(file, suffix) {
  return `${file.name.replace(/\.pdf$/i, "")}-${suffix}.pdf`;
}

async function readPdf(file) {
  return PDFDocument.load(await file.arrayBuffer());
}

export default function App() {
  const inputRef = useRef(null);
  const [tool, setTool] = useState(null);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [text, setText] = useState("CONFIDENTIAL");
  const [startPage, setStartPage] = useState(1);
  const [endPage, setEndPage] = useState(1);

  const selectedTool = useMemo(() => TOOLS.find((item) => item.id === tool), [tool]);

  useEffect(() => {
    if (!files[0]) {
      setPreviewUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(files[0]);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [files]);

  const openTool = (id) => {
    setTool(id);
    setFiles([]);
    setMessage("");
    setStartPage(1);
    setEndPage(1);
    window.setTimeout(() => document.getElementById("workspace")?.scrollIntoView({ behavior: "smooth" }), 0);
  };

  const selectFiles = (fileList) => {
    const pdfs = Array.from(fileList || []).filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    if (!pdfs.length) {
      setMessage("Select one or more valid PDF files.");
      return;
    }
    setFiles(selectedTool?.multiple ? pdfs : [pdfs[0]]);
    setMessage("");
  };

  const processPdf = async () => {
    if (!files.length) {
      setMessage("Choose a PDF before running this tool.");
      return;
    }
    setBusy(true);
    setMessage("");
    try {
      if (tool === "merge") {
        if (files.length < 2) throw new Error("Choose at least two PDFs to merge.");
        const merged = await PDFDocument.create();
        for (const file of files) {
          const source = await readPdf(file);
          const pages = await merged.copyPages(source, source.getPageIndices());
          pages.forEach((page) => merged.addPage(page));
        }
        download(await merged.save({ useObjectStreams: true }), "pdf-flow-merged.pdf");
      } else {
        const source = await readPdf(files[0]);
        const pageCount = source.getPageCount();

        if (tool === "split") {
          const first = Math.max(1, Number(startPage));
          const last = Math.min(pageCount, Number(endPage));
          if (!Number.isInteger(first) || !Number.isInteger(last) || first > last) {
            throw new Error(`Enter a valid range between 1 and ${pageCount}.`);
          }
          const result = await PDFDocument.create();
          const indices = Array.from({ length: last - first + 1 }, (_, index) => first - 1 + index);
          const pages = await result.copyPages(source, indices);
          pages.forEach((page) => result.addPage(page));
          download(await result.save(), outputName(files[0], `pages-${first}-${last}`));
        }

        if (tool === "rotate") {
          source.getPages().forEach((page) => page.setRotation(degrees((page.getRotation().angle + 90) % 360)));
          download(await source.save(), outputName(files[0], "rotated"));
        }

        if (tool === "compress") {
          const bytes = await source.save({ useObjectStreams: true, addDefaultPage: false, objectsPerTick: 50 });
          download(bytes, outputName(files[0], "optimized"));
        }

        if (["edit", "watermark", "numbers"].includes(tool)) {
          const font = await source.embedFont(StandardFonts.Helvetica);
          source.getPages().forEach((page, index) => {
            const { width, height } = page.getSize();
            if (tool === "numbers") {
              const label = `${index + 1} / ${pageCount}`;
              page.drawText(label, { x: width / 2 - font.widthOfTextAtSize(label, 10) / 2, y: 22, size: 10, font, color: rgb(0.25, 0.28, 0.27) });
            } else if (tool === "watermark") {
              const label = text.trim() || "CONFIDENTIAL";
              const size = Math.max(28, Math.min(64, width / Math.max(label.length * 0.55, 8)));
              page.drawText(label, { x: width * 0.16, y: height * 0.48, size, font, color: rgb(0.85, 0.2, 0.12), opacity: 0.22, rotate: degrees(35) });
            } else {
              const label = text.trim() || "Added with PDF Flow";
              page.drawRectangle({ x: 28, y: height - 66, width: font.widthOfTextAtSize(label, 14) + 22, height: 30, color: rgb(1, 1, 1), opacity: 0.88 });
              page.drawText(label, { x: 39, y: height - 56, size: 14, font, color: rgb(0.1, 0.13, 0.12) });
            }
          });
          download(await source.save(), outputName(files[0], tool === "edit" ? "edited" : tool === "watermark" ? "watermarked" : "numbered"));
        }
      }
      setMessage("Done — your processed PDF has been downloaded.");
    } catch (error) {
      setMessage(error?.message || "This PDF could not be processed. It may be encrypted or damaged.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <button className="brand brand-button" onClick={() => setTool(null)} aria-label="PDF Flow home"><span className="brand-mark">P</span><span>PDF Flow</span></button>
        <nav aria-label="Primary navigation"><a href="#tools">Tools</a><a href="#privacy">Privacy</a><button className="nav-button" onClick={() => openTool("edit")}>Open PDF</button></nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="eyebrow">PRIVATE PDF WORKSPACE</div>
          <h1>Every PDF task.<br /><span>One smooth flow.</span></h1>
          <p className="hero-copy">Edit, organize, and export PDF documents in your browser. Your files stay on your device.</p>
          <button className="primary-cta" onClick={() => openTool("edit")}>Open a PDF <span>→</span></button>
          <p className="privacy-note">No upload required · Your document stays local</p>
        </section>

        <section className="tools-section" id="tools">
          <div className="section-heading"><div><span>PDF TOOLKIT</span><h2>Everything you need</h2></div><p>Choose a tool, select your PDF, and download the result.</p></div>
          <div className="tool-grid">
            {TOOLS.map((item) => <button className="tool-card" key={item.id} onClick={() => openTool(item.id)}><span className="tool-icon">{item.icon}</span><h3>{item.title}</h3><p>{item.description}</p><span className="tool-link">Use tool →</span></button>)}
          </div>
        </section>

        {selectedTool && (
          <section className="workspace" id="workspace">
            <div className="workspace-head"><div><span className="section-label">ACTIVE TOOL</span><h2>{selectedTool.title}</h2><p>{selectedTool.description}. Processing happens locally in this browser.</p></div><button className="close-button" onClick={() => setTool(null)}>Close</button></div>
            <div className="workspace-grid">
              <div className="controls-panel">
                <div className="drop-zone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); selectFiles(event.dataTransfer.files); }}>
                  <input ref={inputRef} type="file" accept="application/pdf" multiple={selectedTool.multiple} hidden onChange={(event) => selectFiles(event.target.files)} />
                  <span className="upload-icon">↑</span><strong>{files.length ? `${files.length} PDF${files.length > 1 ? "s" : ""} selected` : selectedTool.multiple ? "Drop PDFs here" : "Drop a PDF here"}</strong>
                  <button onClick={() => inputRef.current?.click()}>{files.length ? "Change files" : "Choose PDF"}</button>
                </div>
                {files.length > 0 && <ul className="file-list">{files.map((file) => <li key={`${file.name}-${file.size}`}><span>{file.name}</span><small>{(file.size / 1024 / 1024).toFixed(2)} MB</small></li>)}</ul>}
                {["edit", "watermark"].includes(tool) && <label className="field-label">Text<input value={text} maxLength={80} onChange={(event) => setText(event.target.value)} /></label>}
                {tool === "split" && <div className="range-fields"><label className="field-label">From page<input type="number" min="1" value={startPage} onChange={(event) => setStartPage(event.target.value)} /></label><label className="field-label">To page<input type="number" min="1" value={endPage} onChange={(event) => setEndPage(event.target.value)} /></label></div>}
                <button className="process-button" disabled={busy || !files.length} onClick={processPdf}>{busy ? "Processing…" : `${selectedTool.title} and download`}</button>
                {message && <p className={`status-message ${message.startsWith("Done") ? "success" : ""}`}>{message}</p>}
              </div>
              <div className="preview-panel">{previewUrl && tool !== "merge" ? <iframe src={`${previewUrl}#toolbar=0`} title="Selected PDF preview" /> : <div className="preview-empty"><span>PDF</span><p>{tool === "merge" && files.length ? "Files will be merged in the order shown." : "Your PDF preview will appear here."}</p></div>}</div>
            </div>
          </section>
        )}

        <section className="privacy-section" id="privacy"><div className="privacy-art" aria-hidden="true"><span>✓</span></div><div><span className="section-label">BUILT FOR PRIVACY</span><h2>Your documents are yours.</h2><p>Every available operation runs locally in your browser. PDF Flow does not upload selected documents to a remote server.</p></div></section>
      </main>
      <footer><div className="brand"><span className="brand-mark">P</span><span>PDF Flow</span></div><p>Simple tools. Private documents. Better flow.</p></footer>
    </div>
  );
}
