import { useRef, useState } from "react";

const tools = [
  ["Edit PDF", "Add text, images, drawings, and shapes", "✦"],
  ["Merge PDFs", "Combine multiple documents into one", "⊞"],
  ["Split PDF", "Extract pages or divide a document", "✂"],
  ["Compress PDF", "Reduce file size for easier sharing", "⇣"],
  ["Rotate pages", "Turn and organize individual pages", "↻"],
  ["Watermark", "Add a reusable text or image mark", "W"],
];

export default function App() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);

  const chooseFile = (selectedFile) => {
    if (!selectedFile) return;
    if (selectedFile.type !== "application/pdf") {
      window.alert("Please select a PDF file.");
      return;
    }
    setFile(selectedFile);
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#top" aria-label="PDF Flow home">
          <span className="brand-mark">P</span>
          <span>PDF Flow</span>
        </a>
        <nav aria-label="Primary navigation">
          <a href="#tools">Tools</a>
          <a href="#privacy">Privacy</a>
          <a className="nav-button" href="#upload">Open PDF</a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <div className="eyebrow">PRIVATE PDF WORKSPACE</div>
          <h1>Every PDF task.<br /><span>One smooth flow.</span></h1>
          <p className="hero-copy">
            Edit, organize, and export PDF documents through a clean browser
            workspace designed to keep your files on your device.
          </p>

          <div
            id="upload"
            className="upload-card"
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              chooseFile(event.dataTransfer.files[0]);
            }}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf"
              onChange={(event) => chooseFile(event.target.files[0])}
              hidden
            />
            <div className="upload-icon">↑</div>
            <div>
              <strong>{file ? file.name : "Drop your PDF here"}</strong>
              <span>
                {file
                  ? `${(file.size / 1024 / 1024).toFixed(2)} MB selected`
                  : "or choose a document from your device"}
              </span>
            </div>
            <button type="button" onClick={() => inputRef.current?.click()}>
              {file ? "Choose another" : "Choose PDF"}
            </button>
          </div>
          <p className="privacy-note">No upload required · Your document stays local</p>
        </section>

        <section className="tools-section" id="tools">
          <div className="section-heading">
            <div>
              <span>PDF TOOLKIT</span>
              <h2>Everything you need</h2>
            </div>
            <p>Focused tools for the document jobs you do every day.</p>
          </div>
          <div className="tool-grid">
            {tools.map(([title, description, icon]) => (
              <article className="tool-card" key={title}>
                <span className="tool-icon">{icon}</span>
                <h3>{title}</h3>
                <p>{description}</p>
                <a href="#upload">Try tool <span>→</span></a>
              </article>
            ))}
          </div>
        </section>

        <section className="privacy-section" id="privacy">
          <div className="privacy-art" aria-hidden="true"><span>✓</span></div>
          <div>
            <span className="section-label">BUILT FOR PRIVACY</span>
            <h2>Your documents are yours.</h2>
            <p>
              PDF Flow is being designed for client-side processing. That means
              supported edits happen in your browser instead of sending sensitive
              documents to a remote server.
            </p>
          </div>
        </section>
      </main>

      <footer>
        <div className="brand"><span className="brand-mark">P</span><span>PDF Flow</span></div>
        <p>Simple tools. Private documents. Better flow.</p>
      </footer>
    </div>
  );
}
