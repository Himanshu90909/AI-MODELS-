import { useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import {
  Activity,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Command,
  Database,
  FileText,
  FileUp,
  Files,
  Filter,
  Layers3,
  Network,
  Search,
  Settings2,
  Sparkles,
  X,
} from "lucide-react";

type Page = "search" | "documents" | "pipeline";
type DocumentRecord = {
  id: string;
  name: string;
  size: string;
  kind: "PDF" | "DOCX" | "TXT";
  status: "Sample" | "Local text" | "Waiting for backend";
};
type SearchChunk = {
  id: string;
  title: string;
  source: string;
  text: string;
  kind: "PDF" | "DOCX" | "TXT";
  sample?: boolean;
};

const demoChunks: SearchChunk[] = [
  {
    id: "chunk-1",
    title: "Semantic search overview",
    source: "pasted_content.txt",
    kind: "TXT",
    sample: true,
    text: "Semantic search allows computers to understand the meaning behind user queries rather than relying only on exact keyword matching. It enables smarter, faster and more context-aware information retrieval.",
  },
  {
    id: "chunk-2",
    title: "FAISS similarity indexing",
    source: "pasted_content.txt",
    kind: "TXT",
    sample: true,
    text: "Embeddings are normalized and stored in a FAISS IndexFlatIP index. For cosine similarity, the query is encoded into the same vector space and FAISS finds the top matches efficiently.",
  },
  {
    id: "chunk-3",
    title: "From files to searchable chunks",
    source: "pasted_content.txt",
    kind: "TXT",
    sample: true,
    text: "PDF, DOCX and TXT documents are converted to plain text, split into smaller meaningful parts, and transformed into dense vector representations before search results are displayed.",
  },
  {
    id: "chunk-4",
    title: "Query encoding and result threshold",
    source: "pasted_content.txt",
    kind: "TXT",
    sample: true,
    text: "A natural-language query is embedded in the same vector space. Similarity search retrieves the most relevant document snippets and can filter out matches below a chosen threshold.",
  },
];

const steps = [
  { number: "01", title: "Extract text", detail: "Read PDF, DOCX and TXT files into plain text.", icon: FileText },
  { number: "02", title: "Chunk documents", detail: "Split long files into focused, meaningful passages.", icon: Layers3 },
  { number: "03", title: "Generate embeddings", detail: "Encode each passage as a dense vector.", icon: Network },
  { number: "04", title: "Index with FAISS", detail: "Normalize vectors and retrieve nearest matches.", icon: Database },
];

const stopWords = new Set(["a", "an", "and", "are", "as", "at", "by", "does", "for", "from", "how", "in", "into", "is", "it", "of", "on", "or", "the", "to", "what", "where", "which", "with", "why"]);
const relatedTerms: Record<string, string[]> = {
  meaning: ["semantic", "context", "similarity"],
  similar: ["cosine", "vector", "embedding"],
  find: ["search", "retrieve", "match"],
  documents: ["document", "files", "chunks"],
  fast: ["faiss", "index", "efficient"],
  embedding: ["vector", "sentence", "representation"],
  rank: ["top", "relevant", "score"],
  file: ["pdf", "docx", "txt", "extract"],
};

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function rankChunks(query: string, chunks: SearchChunk[]) {
  const terms = [...new Set((query.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((term) => !stopWords.has(term)))];
  return chunks
    .map((chunk) => {
      const text = `${chunk.title} ${chunk.text}`.toLowerCase();
      if (terms.length === 0) return { ...chunk, score: chunk.sample ? 0.91 - Number(chunk.id.slice(-1)) * 0.035 : 0.72, matched: 0 };
      let direct = 0;
      let related = 0;
      for (const term of terms) {
        if (text.includes(term)) direct += 1;
        else if ((relatedTerms[term] ?? []).some((relatedTerm) => text.includes(relatedTerm))) related += 1;
      }
      const matched = direct + related * 0.55;
      const score = Math.min(0.98, 0.43 + (matched / terms.length) * 0.43 + (direct > 0 ? 0.08 : 0));
      return { ...chunk, score, matched };
    })
    .filter((result) => result.matched === undefined || result.matched > 0)
    .sort((a, b) => (b.matched ?? b.score) - (a.matched ?? a.score))
    .slice(0, 5);
}

export default function Home() {
  const [page, setPage] = useState<Page>("search");
  const [query, setQuery] = useState("How does semantic search find relevant documents?");
  const [searchQuery, setSearchQuery] = useState("How does semantic search find relevant documents?");
  const [documents, setDocuments] = useState<DocumentRecord[]>([
    { id: "sample-brief", name: "pasted_content.txt", size: "Sample file", kind: "TXT", status: "Sample" },
  ]);
  const [localChunks, setLocalChunks] = useState<SearchChunk[]>([]);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => rankChunks(searchQuery, [...localChunks, ...demoChunks]), [searchQuery, localChunks]);
  const totalFiles = documents.length;

  async function addFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).filter((file) => /\.(pdf|docx|txt)$/i.test(file.name));
    if (files.length === 0) {
      setNotice("Choose PDF, DOCX, or TXT files to add.");
      return;
    }
    const added: DocumentRecord[] = [];
    const parsed: SearchChunk[] = [];
    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase();
      const kind = ext === "pdf" ? "PDF" : ext === "docx" ? "DOCX" : "TXT";
      added.push({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: formatSize(file.size),
        kind,
        status: kind === "TXT" ? "Local text" : "Waiting for backend",
      });
      if (kind === "TXT") {
        try {
          const content = await file.text();
          const paragraphs = content.split(/\n\s*\n|(?<=[.!?])\s+(?=[A-Z])/).map((part) => part.trim()).filter(Boolean);
          const pieces = paragraphs.length ? paragraphs : [content.trim()];
          pieces.forEach((text, index) => {
            if (text) parsed.push({
              id: `${file.name}-${index}`,
              title: `${file.name} · passage ${index + 1}`,
              source: file.name,
              text: text.slice(0, 1400),
              kind: "TXT",
            });
          });
        } catch {
          setNotice(`Could not read ${file.name} in this browser.`);
        }
      }
    }
    setDocuments((current) => [...added, ...current]);
    setLocalChunks((current) => [...parsed, ...current]);
    setNotice(`${files.length} ${files.length === 1 ? "file" : "files"} added to this browser session.`);
    setPage("documents");
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.currentTarget.files) void addFiles(event.currentTarget.files);
    event.currentTarget.value = "";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    void addFiles(event.dataTransfer.files);
  }

  function runSearch(nextQuery = query) {
    const cleanQuery = nextQuery.trim();
    if (!cleanQuery) return;
    setQuery(cleanQuery);
    setSearchQuery(cleanQuery);
    setPage("search");
    setNotice("");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setPage("search")} aria-label="Go to search home">
          <span className="brand-mark"><span /><span /><span /></span>
          <span className="brand-name">intent<span>.</span></span>
        </button>
        <div className="workspace-switcher">
          <div className="workspace-avatar">W</div>
          <div className="workspace-copy"><strong>Research workspace</strong><span>Free workspace</span></div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Workspace navigation">
          <button className={`nav-item ${page === "search" ? "active" : ""}`} onClick={() => setPage("search")}>
            <Search size={17} /><span>Semantic search</span><span className="nav-shortcut">⌘ K</span>
          </button>
          <button className={`nav-item ${page === "documents" ? "active" : ""}`} onClick={() => setPage("documents")}>
            <Files size={17} /><span>Documents</span><span className="nav-count">{totalFiles}</span>
          </button>
          <button className={`nav-item ${page === "pipeline" ? "active" : ""}`} onClick={() => setPage("pipeline")}>
            <Activity size={17} /><span>How it works</span>
          </button>
        </nav>
        <div className="sidebar-divider" />
        <div className="nav-label">YOUR LIBRARY</div>
        <button className="library-link" onClick={() => setPage("documents")}>
          <span className="library-dot" />All documents<span className="library-total">{totalFiles}</span>
        </button>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Sparkles size={15} /></div>
            <strong>Search by meaning</strong>
            <p>Ask a question the way you would ask a teammate.</p>
            <button onClick={() => setPage("pipeline")}>See how it works <ArrowRight size={13} /></button>
          </div>
          <button className="profile-row"><div className="profile-avatar">HG</div><span><strong>Himanshu</strong><small>Personal workspace</small></span><Settings2 size={16} /></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>Research workspace</span><ChevronRight size={14} /><strong>{page === "search" ? "Search" : page === "documents" ? "Documents" : "How it works"}</strong></div>
          <div className="topbar-actions">
            <span className="demo-status"><span className="status-dot" />Frontend demo</span>
            <button className="icon-button help-button" aria-label="Help"><CircleHelp size={17} /></button>
            <button className="avatar-small" aria-label="User profile">H</button>
          </div>
        </header>

        <div className="content-wrap">
          {page === "search" && (
            <>
              <div className="page-intro">
                <div className="eyebrow"><span className="eyebrow-rule" />YOUR DOCUMENTS, UNDERSTOOD</div>
                <div className="intro-row">
                  <div>
                    <h1>Find the idea,<br /><em>not just the keyword.</em></h1>
                    <p className="intro-subtitle">Ask a question in your own words. Find the passage that gets it.</p>
                  </div>
                  <button className="add-document-button" onClick={() => fileInputRef.current?.click()}><FileUp size={16} /> Add documents</button>
                </div>
              </div>

              <form className="search-composer" onSubmit={(event) => { event.preventDefault(); runSearch(); }}>
                <div className="composer-topline"><Sparkles size={15} /><span>SEARCH YOUR KNOWLEDGE</span><kbd>⌘ ↵</kbd></div>
                <textarea aria-label="Natural-language search query" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if ((event.metaKey || event.ctrlKey) && event.key === "Enter") { event.preventDefault(); runSearch(); } }} placeholder="Ask a question about your documents..." rows={2} />
                <div className="composer-footer">
                  <div className="search-scope"><BookOpen size={14} /><span>All documents</span><ChevronDown size={13} /></div>
                  <div className="composer-hint">Natural language works best</div>
                  <button type="submit" className="search-submit" aria-label="Search documents"><ArrowUp size={18} /></button>
                </div>
              </form>
              <div className="suggestions"><span>TRY ASKING</span>{["How does FAISS find similar items?", "What happens before indexing?", "Which file formats are supported?"].map((suggestion) => <button key={suggestion} onClick={() => runSearch(suggestion)}>{suggestion}<ArrowRight size={12} /></button>)}</div>

              <div className="results-heading">
                <div><div className="section-kicker">YOUR RESULTS <span className="result-number">{results.length.toString().padStart(2, "0")}</span></div><h2>Passages worth a closer look</h2></div>
                <button className="sort-button"><Filter size={14} /> Best match <ChevronDown size={13} /></button>
              </div>

              {results.length > 0 ? (
                <div className="results-layout">
                  <section className="result-list" aria-label="Ranked search results">
                    {results.map((result, index) => (
                      <article className="result-card" key={result.id}>
                        <div className="result-rank">{String(index + 1).padStart(2, "0")}</div>
                        <div className="result-main">
                          <div className="result-title-row"><h3>{result.title}</h3><span className="match-score"><span className="score-bar"><i style={{ width: `${Math.round(result.score * 100)}%` }} /></span>{Math.round(result.score * 100)}<small>%</small></span></div>
                          <p className="result-excerpt">“{result.text}”</p>
                          <div className="result-meta"><span className="file-pill">{result.kind === "TXT" ? <FileText size={13} /> : <Files size={13} />}{result.source}</span><span className="meta-separator">·</span><span>Passage {index + 1}</span><span className="demo-score-label">{result.sample ? "SAMPLE RESULT" : "LOCAL TEXT PREVIEW"}</span></div>
                        </div>
                        <button className="result-open" aria-label={`Open ${result.title}`}><ArrowRight size={16} /></button>
                      </article>
                    ))}
                    <div className="results-footnote"><span className="footnote-mark">i</span>Scores are illustrative in demo mode. Connect embeddings and FAISS for true semantic similarity.</div>
                  </section>
                  <aside className="search-side-panel">
                    <div className="panel-heading"><span>SEARCH PIPELINE</span><button aria-label="Pipeline details" onClick={() => setPage("pipeline")}><ArrowRight size={15} /></button></div>
                    <div className="pipeline-mini">
                      {steps.map((step, index) => {
                        const Icon = step.icon;
                        return <div className={`mini-step ${index === 0 ? "complete" : "pending"}`} key={step.number}>
                          <div className="mini-step-icon">{index === 0 ? <Check size={13} /> : <Icon size={14} />}</div>
                          <div><strong>{step.title}</strong><small>{index === 0 ? "Ready to connect" : "Backend not connected"}</small></div>
                        </div>;
                      })}
                    </div>
                    <div className="pipeline-note"><span className="note-spark"><Sparkles size={14} /></span><p><strong>Meaning over matching.</strong> The full build uses vector embeddings to find related ideas, even when words differ.</p></div>
                    <button className="text-link" onClick={() => setPage("pipeline")}>Explore the pipeline <ArrowRight size={14} /></button>
                  </aside>
                </div>
              ) : (
                <div className="empty-results"><div className="empty-icon"><Search size={20} /></div><h3>No matching passages yet</h3><p>Try a broader phrase, or add a TXT file to preview local text search.</p><button onClick={() => { setQuery("How does semantic search find relevant documents?"); runSearch("How does semantic search find relevant documents?"); }}>Restore example query</button></div>
              )}
            </>
          )}

          {page === "documents" && (
            <>
              <div className="page-intro compact-intro">
                <div className="eyebrow"><span className="eyebrow-rule" />YOUR SOURCE MATERIAL</div>
                <div className="intro-row"><div><h1>A library with<br /><em>room to grow.</em></h1><p className="intro-subtitle">Bring your files together. Search by what they mean.</p></div><button className="add-document-button" onClick={() => fileInputRef.current?.click()}><FileUp size={16} /> Add documents</button></div>
              </div>
              <div className={`drop-zone ${dragging ? "is-dragging" : ""}`} onClick={() => fileInputRef.current?.click()} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} role="button" tabIndex={0} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") fileInputRef.current?.click(); }}>
                <div className="drop-icon"><FileUp size={20} /></div><div><strong>Drop files here, or <span>browse</span></strong><p>PDF, DOCX or TXT · files stay in this browser demo</p></div><span className="drop-limit">MAX 25 MB</span>
              </div>
              {notice && <div className="notice-banner"><Sparkles size={15} />{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={14} /></button></div>}
              <div className="library-header"><div><div className="section-kicker">DOCUMENTS <span className="result-number">{String(totalFiles).padStart(2, "0")}</span></div><h2>Files in this workspace</h2></div><button className="sort-button"><Filter size={14} /> Recently added <ChevronDown size={13} /></button></div>
              <div className="document-list">
                {documents.map((doc) => <article className="document-card" key={doc.id}><div className={`document-type type-${doc.kind.toLowerCase()}`}>{doc.kind === "TXT" ? <FileText size={19} /> : <Files size={19} />}</div><div className="document-info"><strong>{doc.name}</strong><span>{doc.size} <i>·</i> {doc.kind} file</span></div><span className={`document-status ${doc.status === "Sample" ? "is-sample" : doc.status === "Local text" ? "is-local" : "is-waiting"}`}><span />{doc.status}</span><button className="document-more" aria-label={`More options for ${doc.name}`}><ChevronDown size={15} /></button></article>)}
              </div>
              <div className="scope-callout"><div className="callout-icon"><CircleHelp size={17} /></div><div><strong>What happens to files in this preview?</strong><p>TXT files can be read locally for a basic keyword preview. PDF and DOCX extraction, embeddings, and FAISS indexing need a connected backend. Nothing is uploaded from this demo.</p></div></div>
            </>
          )}

          {page === "pipeline" && (
            <>
              <div className="page-intro compact-intro">
                <div className="eyebrow"><span className="eyebrow-rule" />UNDER THE HOOD</div>
                <div className="intro-row"><div><h1>From file to<br /><em>finding.</em></h1><p className="intro-subtitle">A clear path from raw documents to answers that make sense.</p></div><span className="pipeline-status"><span className="status-dot" />BACKEND NOT CONNECTED</span></div>
              </div>
              <div className="pipeline-hero"><div className="pipeline-hero-copy"><div className="hero-icon"><Sparkles size={19} /></div><span>THE SEMANTIC SEARCH FLOW</span><h2>Four steps.<br />A better kind of search.</h2><p>Instead of matching exact words, the system compares meaning in a shared vector space and brings the closest passages forward.</p></div><div className="pipeline-visual"><div className="visual-orbit orbit-one" /><div className="visual-orbit orbit-two" /><div className="visual-core"><Network size={28} /></div><span className="visual-node node-a">PDF</span><span className="visual-node node-b">TXT</span><span className="visual-node node-c">DOCX</span><span className="visual-caption">TEXT → VECTORS → MATCHES</span></div></div>
              <div className="workflow-list">{steps.map((step, index) => { const Icon = step.icon; return <article className="workflow-step" key={step.number}><div className="workflow-number">{step.number}</div><div className="workflow-icon"><Icon size={20} /></div><div className="workflow-copy"><h3>{step.title}</h3><p>{step.detail}</p></div><span className={`workflow-tag ${index === 0 ? "tag-ready" : "tag-planned"}`}>{index === 0 ? "INPUT SUPPORTED" : "BACKEND STEP"}</span><ChevronRight className="workflow-chevron" size={17} /></article>; })}</div>
              <div className="method-note"><div className="method-mark"><Command size={16} /></div><p><strong>Cosine similarity, made practical.</strong> In the full implementation, embeddings are normalized and an inner-product index retrieves the nearest passages. A configurable threshold keeps weak matches out of view.</p><span>FAISS · INDEXFLATIP</span></div>
            </>
          )}
          <footer className="page-footer"><span>INTENT <b>·</b> SEMANTIC DOCUMENT SEARCH</span><span>FRONTEND PREVIEW <i>·</i> NO BACKEND CONNECTED</span></footer>
        </div>
      </main>

      {notice && page === "search" && <div className="toast-message" role="status">{notice}<button onClick={() => setNotice("")} aria-label="Dismiss"><X size={14} /></button></div>}
      <input ref={fileInputRef} className="visually-hidden" type="file" multiple accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" onChange={onFileChange} />
    </div>
  );
}
