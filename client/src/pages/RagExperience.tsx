import {
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import {
  Activity,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Bot,
  Calculator,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Command,
  Database,
  FileText,
  FileUp,
  Files,
  Filter,
  Globe2,
  Layers3,
  MessageSquareText,
  Network,
  Search,
  Settings2,
  Sparkles,
  X,
} from "lucide-react";
import AssistantHome from "./AssistantHome";
import CrewAIView from "./CrewAIView";

type Page = "home" | "assistant" | "documents" | "workflow" | "crewai";
type FileKind = "PDF" | "DOCX" | "TXT";
type SourceKind = FileKind | "IPYNB";
type DocumentItem = {
  id: string;
  name: string;
  size: string;
  kind: SourceKind;
  status: "Sample" | "Local text" | "Waiting for backend";
};
type Passage = {
  id: string;
  title: string;
  source: string;
  text: string;
  kind: SourceKind;
  sample?: boolean;
};

const sampleDocuments: DocumentItem[] = [
  {
    id: "sample-semantic",
    name: "pasted_content.txt",
    size: "Sample source",
    kind: "TXT",
    status: "Sample",
  },
  {
    id: "sample-rag",
    name: "pasted_content_2.txt",
    size: "Sample source",
    kind: "TXT",
    status: "Sample",
  },
  {
    id: "sample-agent",
    name: "Agentic_rag.ipynb",
    size: "Sample source",
    kind: "IPYNB",
    status: "Sample",
  },
  {
    id: "sample-crewai",
    name: "CrewAI_Project.ipynb",
    size: "Sample source",
    kind: "IPYNB",
    status: "Sample",
  },
];

const samplePassages: Passage[] = [
  {
    id: "semantic-1",
    title: "Semantic search overview",
    source: "pasted_content.txt",
    kind: "TXT",
    sample: true,
    text: "Semantic search understands the meaning behind a user's query rather than relying only on exact keyword matching, enabling context-aware information retrieval.",
  },
  {
    id: "semantic-2",
    title: "FAISS similarity indexing",
    source: "pasted_content.txt",
    kind: "TXT",
    sample: true,
    text: "Normalized embeddings are stored in a FAISS IndexFlatIP index. A query is encoded into the same vector space and the closest matches are retrieved using cosine similarity.",
  },
  {
    id: "rag-1",
    title: "Retrieval-augmented generation",
    source: "pasted_content_2.txt",
    kind: "TXT",
    sample: true,
    text: "RAG combines a language model with document retrieval. The system retrieves relevant chunks first, then uses those passages as context to generate an accurate, context-aware answer.",
  },
  {
    id: "rag-2",
    title: "Classify, retrieve, generate, refine",
    source: "pasted_content_2.txt",
    kind: "TXT",
    sample: true,
    text: "LangGraph coordinates state through classify, retrieve, generate, and refine nodes. The state carries the user's question, retrieved context, and final answer.",
  },
  {
    id: "rag-3",
    title: "Chunking and vector store",
    source: "pasted_content_2.txt",
    kind: "TXT",
    sample: true,
    text: "LangChain splits documents into chunks of 1,000 characters with 200 characters of overlap, embeds each chunk, and stores vectors for similarity search.",
  },
  {
    id: "rag-4",
    title: "Reference model configuration",
    source: "pasted_content_2.txt",
    kind: "TXT",
    sample: true,
    text: "The article configures text-embedding-3-large for embeddings and GPT-4.1 with temperature 0.3 for answer generation. These are reference settings, not a connected service in this frontend.",
  },
  {
    id: "agent-1",
    title: "Tool-using agent examples",
    source: "Agentic_rag.ipynb",
    kind: "IPYNB",
    sample: true,
    text: "The notebook demonstrates a Document Retriever, Calculator, and Wikipedia tool, then uses conversation memory to carry recent turns. These tool calls are examples only.",
  },
  {
    id: "crewai-1",
    title: "CrewAI sequential fraud-analysis workflow",
    source: "CrewAI_Project.ipynb",
    kind: "IPYNB",
    sample: true,
    text: "The notebook describes a sequential CrewAI process with Data Collector, Pattern Recognizer, and Fraud Reporter agents. Their planned tasks pass profiling, anomaly review, and reporting in order.",
  },
  {
    id: "crewai-2",
    title: "Data Collector CSV profile",
    source: "CrewAI_Project.ipynb",
    kind: "IPYNB",
    sample: true,
    text: "The Data Collector uses FileReadTool and pandas to read CSV batches of 500 rows and return row count, columns, data types, missing values, and five sample rows.",
  },
  {
    id: "crewai-3",
    title: "Fraud pattern review criteria",
    source: "CrewAI_Project.ipynb",
    kind: "IPYNB",
    sample: true,
    text: "The Pattern Recognizer is tasked with reviewing very high transaction amounts, TRANSFER and CASH_OUT activity, and balance inconsistencies. The Fraud Reporter is expected to organize findings and recommendations; no findings are included in this reference passage.",
  },
  {
    id: "ingest-1",
    title: "Document ingestion",
    source: "pasted_content.txt",
    kind: "TXT",
    sample: true,
    text: "PDF, DOCX, and TXT files are read and converted to text, split into meaningful parts, embedded, and indexed before query-time retrieval.",
  },
];

const graphSteps = [
  {
    id: "01",
    title: "Classify",
    detail: "Understand the question and choose a route.",
    icon: Sparkles,
  },
  {
    id: "02",
    title: "Retrieve",
    detail: "Find the most relevant passages in the vector store.",
    icon: Search,
  },
  {
    id: "03",
    title: "Generate",
    detail: "Draft an answer using the question and retrieved context.",
    icon: Bot,
  },
  {
    id: "04",
    title: "Refine",
    detail: "Polish the response, then return answer and citations.",
    icon: Check,
  },
];

const ingestSteps = [
  {
    title: "Load documents",
    detail: "LangChain reads supported source files.",
    icon: Files,
  },
  {
    title: "Split into chunks",
    detail: "Recursive splitting keeps context with 1,000 / 200 overlap.",
    icon: Layers3,
  },
  {
    title: "Create embeddings",
    detail: "Reference model: text-embedding-3-large.",
    icon: Network,
  },
  {
    title: "Store vectors",
    detail: "FAISS or a vector store retrieves the nearest supporting chunks.",
    icon: Database,
  },
];

const toolCards = [
  {
    name: "Document Retriever",
    detail: "Search uploaded sources",
    icon: BookOpen,
    type: "CORE TOOL",
  },
  {
    name: "Calculator",
    detail: "Handle simple arithmetic",
    icon: Calculator,
    type: "OPTIONAL TOOL",
  },
  {
    name: "Wikipedia",
    detail: "Look up public context",
    icon: Globe2,
    type: "OPTIONAL TOOL",
  },
  {
    name: "Conversation memory",
    detail: "Carry context across turns",
    icon: MessageSquareText,
    type: "SESSION STATE",
  },
];

const stopWords = new Set([
  "a",
  "an",
  "and",
  "are",
  "as",
  "at",
  "by",
  "does",
  "for",
  "from",
  "how",
  "in",
  "into",
  "is",
  "it",
  "of",
  "on",
  "or",
  "the",
  "to",
  "what",
  "where",
  "which",
  "with",
  "why",
  "my",
]);
const synonyms: Record<string, string[]> = {
  meaning: ["semantic", "context"],
  similar: ["cosine", "vector", "embedding"],
  find: ["search", "retrieve", "match"],
  documents: ["document", "files", "chunks"],
  answer: ["generate", "response", "context"],
  workflow: ["classify", "retrieve", "generate", "refine"],
  tools: ["calculator", "wikipedia", "retriever"],
};

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function searchPassages(query: string, passages: Passage[]) {
  const terms = [
    ...new Set(
      (query.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(
        word => !stopWords.has(word)
      )
    ),
  ];
  return passages
    .map(passage => {
      const text = `${passage.title} ${passage.text}`.toLowerCase();
      let direct = 0;
      let related = 0;
      terms.forEach(term => {
        if (text.includes(term)) direct += 1;
        else if ((synonyms[term] ?? []).some(alt => text.includes(alt)))
          related += 1;
      });
      const hits = direct + related * 0.5;
      const score = terms.length
        ? Math.min(
            0.98,
            0.4 + (hits / terms.length) * 0.46 + (direct ? 0.08 : 0)
          )
        : passage.sample
          ? 0.9
          : 0.7;
      return { ...passage, score, hits };
    })
    .filter(passage => passage.hits > 0 || terms.length === 0)
    .sort((a, b) => b.hits - a.hits || b.score - a.score)
    .slice(0, 5);
}

function demoAnswer(passages: ReturnType<typeof searchPassages>) {
  if (!passages.length)
    return "No supporting passage matched this query in the current preview. A connected RAG service would need to answer from context or explain that the source set is insufficient.";
  const excerpts = passages
    .slice(0, 2)
    .map(passage => `“${passage.text}”`)
    .join("  ");
  return `Context-only preview (quoted from matched passages; no model output): ${excerpts}`;
}

export default function RagExperience() {
  const [page, setPage] = useState<Page>("home");
  const [query, setQuery] = useState(
    "How does RAG use retrieved documents to answer a question?"
  );
  const [submittedQuery, setSubmittedQuery] = useState(
    "How does RAG use retrieved documents to answer a question?"
  );
  const [documents, setDocuments] = useState<DocumentItem[]>(sampleDocuments);
  const [localPassages, setLocalPassages] = useState<Passage[]>([]);
  const [dragging, setDragging] = useState(false);
  const [notice, setNotice] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const passages = useMemo(
    () => searchPassages(submittedQuery, [...localPassages, ...samplePassages]),
    [submittedQuery, localPassages]
  );
  const answer = useMemo(
    () => demoAnswer(passages),
    [passages]
  );
  const suggestedTool = /\d+\s*[+*/-]\s*\d+/.test(submittedQuery)
    ? "Calculator · preview only"
    : /wikipedia|outside the documents/.test(submittedQuery.toLowerCase())
      ? "Wikipedia · preview only"
      : "Document Retriever · preview only";

  async function addFiles(incoming: FileList | File[]) {
    const supportedFiles = Array.from(incoming).filter(file =>
      /\.(pdf|docx|txt)$/i.test(file.name)
    );
    const oversizedCount = supportedFiles.filter(
      file => file.size > 25 * 1024 * 1024
    ).length;
    const files = supportedFiles.filter(file => file.size <= 25 * 1024 * 1024);
    if (!files.length) {
      setNotice(
        oversizedCount
          ? "Files must be 25 MB or smaller."
          : "Choose PDF, DOCX, or TXT files to add."
      );
      return;
    }
    const nextDocs: DocumentItem[] = [];
    const nextPassages: Passage[] = [];
    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase();
      const kind: FileKind =
        ext === "pdf" ? "PDF" : ext === "docx" ? "DOCX" : "TXT";
      nextDocs.push({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: fileSize(file.size),
        kind,
        status: kind === "TXT" ? "Local text" : "Waiting for backend",
      });
      if (kind === "TXT") {
        try {
          const words = (await file.text()).split(/\s+/).filter(Boolean);
          for (let start = 0; start < words.length; start += 220) {
            const text = words.slice(start, start + 220).join(" ");
            if (text)
              nextPassages.push({
                id: `${file.name}-${start}`,
                title: `${file.name} · passage ${Math.floor(start / 220) + 1}`,
                source: file.name,
                text,
                kind,
              });
          }
        } catch {
          setNotice(`Could not read ${file.name} in this browser.`);
        }
      }
    }
    setDocuments(current => [...nextDocs, ...current]);
    setLocalPassages(current => [...nextPassages, ...current]);
    setNotice(
      `${files.length} ${files.length === 1 ? "file" : "files"} added to this browser session.${oversizedCount ? ` ${oversizedCount} oversized ${oversizedCount === 1 ? "file was" : "files were"} skipped.` : ""}`
    );
    setPage("documents");
  }

  function runSearch(next = query) {
    if (!next.trim()) return;
    setQuery(next.trim());
    setSubmittedQuery(next.trim());
    setPage("assistant");
    setNotice("");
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

  return (
    <div className={`app-shell rag-shell ${page === "home" ? "is-home-screen" : ""}`}>
      <aside className="sidebar">
        <button
          className="brand"
          onClick={() => setPage("home")}
          aria-label="Go to intent home"
        >
          <span className="brand-mark">
            <span />
            <span />
            <span />
          </span>
          <span className="brand-name">
            intent<span>.</span>
          </span>
        </button>
        <div className="workspace-switcher">
          <div className="workspace-avatar">W</div>
          <div className="workspace-copy">
            <strong>Research workspace</strong>
            <span>RAG preview</span>
          </div>
          <ChevronDown size={15} />
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="primary-nav" aria-label="Workspace navigation">
          <button
            className={`nav-item ${page === "assistant" ? "active" : ""}`}
            onClick={() => setPage("assistant")}
          >
            <MessageSquareText size={17} />
            <span>RAG assistant</span>
          </button>
          <button
            className={`nav-item ${page === "documents" ? "active" : ""}`}
            onClick={() => setPage("documents")}
          >
            <Files size={17} />
            <span>Documents</span>
            <span className="nav-count">{documents.length}</span>
          </button>
          <button
            className={`nav-item ${page === "workflow" ? "active" : ""}`}
            onClick={() => setPage("workflow")}
          >
            <Activity size={17} />
            <span>Workflow</span>
          </button>
          <button
            className={`nav-item ${page === "crewai" ? "active" : ""}`}
            onClick={() => setPage("crewai")}
          >
            <Bot size={17} />
            <span>CrewAI reference</span>
          </button>
        </nav>
        <div className="sidebar-divider" />
        <div className="nav-label">YOUR LIBRARY</div>
        <button className="library-link" onClick={() => setPage("documents")}>
          <span className="library-dot" />
          All documents<span className="library-total">{documents.length}</span>
        </button>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon">
              <Sparkles size={15} />
            </div>
            <strong>Answers with sources</strong>
            <p>See how retrieved passages support an answer.</p>
            <button onClick={() => setPage("workflow")}>
              View the workflow <ArrowRight size={13} />
            </button>
          </div>
          <button className="profile-row">
            <div className="profile-avatar">HG</div>
            <span>
              <strong>Himanshu</strong>
              <small>Personal workspace</small>
            </span>
            <Settings2 size={16} />
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Research workspace</span>
            <ChevronRight size={14} />
            <strong>
              {page === "assistant"
                ? "RAG assistant"
                : page === "documents"
                  ? "Documents"
                  : page === "workflow"
                    ? "Workflow"
                    : "CrewAI reference"}
            </strong>
          </div>
          <div className="topbar-actions">
            <span className="demo-status">
              <span className="status-dot" />
              Frontend demo
            </span>
            <button
              className="icon-button help-button"
              aria-label="About this demo"
            >
              <CircleHelp size={17} />
            </button>
            <button className="avatar-small" aria-label="User profile">
              H
            </button>
          </div>
        </header>

        <div className={`content-wrap ${page === "home" ? "home-content-wrap" : ""}`}>
          {page === "home" ? (
            <AssistantHome
              sampleCount={sampleDocuments.length}
              onAsk={question => runSearch(question)}
              onChat={() => setPage("assistant")}
              onAgents={() => setPage("crewai")}
              onLibrary={() => setPage("documents")}
              onWorkflow={() => setPage("workflow")}
              onUpload={() => inputRef.current?.click()}
            />
          ) : (
            <>
          {page === "assistant" && (
            <>
              <div className="page-intro">
                <div className="eyebrow">
                  <span className="eyebrow-rule" />
                  RETRIEVAL-AUGMENTED GENERATION
                </div>
                <div className="intro-row">
                  <div>
                    <h1>
                      Answers with
                      <br />
                      <em>something behind them.</em>
                    </h1>
                    <p className="intro-subtitle">
                      Ask your documents. See the context before you trust the
                      answer.
                    </p>
                  </div>
                  <button
                    className="add-document-button"
                    onClick={() => inputRef.current?.click()}
                  >
                    <FileUp size={16} /> Add documents
                  </button>
                </div>
              </div>
              <form
                className="search-composer"
                onSubmit={event => {
                  event.preventDefault();
                  runSearch();
                }}
              >
                <div className="composer-topline">
                  <Sparkles size={15} />
                  <span>ASK YOUR KNOWLEDGE BASE</span>
                  <kbd>⌘ ↵</kbd>
                </div>
                <textarea
                  aria-label="Ask a natural-language question"
                  value={query}
                  onChange={event => setQuery(event.target.value)}
                  onKeyDown={event => {
                    if (
                      (event.metaKey || event.ctrlKey) &&
                      event.key === "Enter"
                    ) {
                      event.preventDefault();
                      runSearch();
                    }
                  }}
                  placeholder="Ask a question about your documents..."
                  rows={2}
                />
                <div className="composer-footer">
                  <div className="search-scope">
                    <BookOpen size={14} />
                    <span>{documents.length} source files</span>
                    <ChevronDown size={13} />
                  </div>
                  <div className="composer-hint">
                    Local keyword preview · no live model
                  </div>
                  <button
                    type="submit"
                    className="search-submit"
                    aria-label="Run demo query"
                  >
                    <ArrowUp size={18} />
                  </button>
                </div>
              </form>
              <div className="suggestions">
                <span>TRY ASKING</span>
                {[
                  "What is retrieval-augmented generation?",
                  "How does LangGraph coordinate retrieval?",
                  "Which tools can an agent use?",
                ].map(example => (
                  <button key={example} onClick={() => runSearch(example)}>
                    {example}
                    <ArrowRight size={12} />
                  </button>
                ))}
              </div>
              {query.trim() !== submittedQuery && (
                <div className="stale-results-note" role="status">
                  <Activity size={14} />
                  <span>
                    Showing the last submitted preview for “{submittedQuery}”.
                    Submit your edited question to refresh it.
                  </span>
                </div>
              )}

              <div className="rag-answer-card">
                <div className="answer-head">
                  <div className="answer-heading">
                    <span className="answer-icon">
                      <Bot size={17} />
                    </span>
                    <div>
                      <div className="section-kicker">ANSWER PREVIEW</div>
                      <strong>Retrieved context excerpt</strong>
                    </div>
                  </div>
                  <span className="preview-tag">
                    <span />
                    CONTEXT TEXT · NO MODEL OUTPUT
                  </span>
                </div>
                <p className="answer-copy">{answer}</p>
                <div className="answer-source-row">
                  <span className="source-label">SOURCES</span>
                  {passages.slice(0, 3).map(passage => (
                    <span className="answer-source" key={passage.id}>
                      <FileText size={12} />
                      {passage.source}
                    </span>
                  ))}
                </div>
              </div>

              <div className="results-layout rag-results-layout">
                <section
                  className="result-list"
                  aria-label="Retrieved supporting passages"
                >
                  <div className="results-heading">
                    <div>
                      <div className="section-kicker">
                        MATCHED CONTEXT · LOCAL PREVIEW{" "}
                        <span className="result-number">
                          {String(passages.length).padStart(2, "0")}
                        </span>
                      </div>
                      <h2>Passages matched to the query</h2>
                    </div>
                    <button className="sort-button">
                      <Filter size={14} /> Best match <ChevronDown size={13} />
                    </button>
                  </div>
                  {passages.length ? (
                    passages.map((passage, index) => (
                      <article className="result-card" key={passage.id}>
                        <div className="result-rank">
                          {String(index + 1).padStart(2, "0")}
                        </div>
                        <div className="result-main">
                          <div className="result-title-row">
                            <h3>{passage.title}</h3>
                            <span className="match-score">
                              <span className="score-bar">
                                <i
                                  style={{
                                    width: `${Math.round(passage.score * 100)}%`,
                                  }}
                                />
                              </span>
                              {Math.round(passage.score * 100)}
                              <small>%</small>
                            </span>
                          </div>
                          <p className="result-excerpt">“{passage.text}”</p>
                          <div className="result-meta">
                            <span className="file-pill">
                              <FileText size={13} />
                              {passage.source}
                            </span>
                            <span className="meta-separator">·</span>
                            <span>Chunk {index + 1}</span>
                            <span className="demo-score-label">
                              {passage.sample ? "SAMPLE CONTEXT" : "LOCAL TEXT"}
                            </span>
                          </div>
                        </div>
                        <button
                          className="result-open"
                          aria-label={`View source ${passage.source}`}
                        >
                          <ArrowRight size={16} />
                        </button>
                      </article>
                    ))
                  ) : (
                    <div className="empty-results">
                      <div className="empty-icon">
                        <Search size={20} />
                      </div>
                      <h3>No supporting passages found</h3>
                      <p>
                        Try a broader question or add a TXT source. The demo
                        won't invent an answer without context.
                      </p>
                    </div>
                  )}
                  <div className="results-footnote">
                    <span className="footnote-mark">i</span>Match scores are
                    illustrative; real embeddings, retrieval, and generation
                    need a connected backend.
                  </div>
                </section>
                <aside className="search-side-panel rag-trace-panel">
                  <div className="panel-heading">
                    <span>LANGGRAPH · CONCEPT ONLY</span>
                    <button
                      aria-label="Open workflow details"
                      onClick={() => setPage("workflow")}
                    >
                      <ArrowRight size={15} />
                    </button>
                  </div>
                  <div className="trace-question">
                    <span>ROUTE SUGGESTION · NOT EXECUTED</span>
                    <strong>{suggestedTool}</strong>
                  </div>
                  <div className="pipeline-mini">
                    {graphSteps.map((step, index) => {
                      const Icon = step.icon;
                      return (
                        <div
                          className="mini-step pending"
                          key={step.id}
                        >
                          <div className="mini-step-icon">
                            <Icon size={14} />
                          </div>
                          <div>
                            <strong>{step.title}</strong>
                            <small>
                              {index === 0
                                ? "Would classify · concept only"
                                : index === 1
                                  ? `${passages.length} local matches · preview only`
                                  : "No model/backend execution"}
                            </small>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="pipeline-note">
                    <span className="note-spark">
                      <Command size={14} />
                    </span>
                    <p>
                      <strong>Conceptual state flow.</strong> The reference
                      graph carries question, context, and answer; no graph
                      nodes execute in this frontend.
                    </p>
                  </div>
                  <button
                    className="text-link"
                    onClick={() => setPage("workflow")}
                  >
                    Explore the full graph <ArrowRight size={14} />
                  </button>
                </aside>
              </div>
            </>
          )}

          {page === "documents" && (
            <>
              <div className="page-intro compact-intro">
                <div className="eyebrow">
                  <span className="eyebrow-rule" />
                  YOUR SOURCE MATERIAL
                </div>
                <div className="intro-row">
                  <div>
                    <h1>
                      A library with
                      <br />
                      <em>room to grow.</em>
                    </h1>
                    <p className="intro-subtitle">
                      Add PDFs, Word files, and text. Preview files stay in this
                      browser.
                    </p>
                  </div>
                  <button
                    className="add-document-button"
                    onClick={() => inputRef.current?.click()}
                  >
                    <FileUp size={16} /> Add documents
                  </button>
                </div>
              </div>
              <div
                className={`drop-zone ${dragging ? "is-dragging" : ""}`}
                onClick={() => inputRef.current?.click()}
                onDragOver={event => {
                  event.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                role="button"
                tabIndex={0}
                onKeyDown={event => {
                  if (event.key === "Enter" || event.key === " ")
                    inputRef.current?.click();
                }}
              >
                <div className="drop-icon">
                  <FileUp size={20} />
                </div>
                <div>
                  <strong>
                    Drop files here, or <span>browse</span>
                  </strong>
                  <p>PDF, DOCX or TXT · files stay in this browser demo</p>
                </div>
                <span className="drop-limit">MAX 25 MB</span>
              </div>
              {notice && (
                <div className="notice-banner">
                  <Sparkles size={15} />
                  {notice}
                  <button onClick={() => setNotice("")} aria-label="Dismiss">
                    <X size={14} />
                  </button>
                </div>
              )}
              <div className="library-header">
                <div>
                  <div className="section-kicker">
                    SOURCES{" "}
                    <span className="result-number">
                      {String(documents.length).padStart(2, "0")}
                    </span>
                  </div>
                  <h2>Files in this workspace</h2>
                </div>
                <span className="preview-tag">
                  <span />
                  LOCAL DEMO ONLY
                </span>
              </div>
              <div className="document-list">
                {documents.map(doc => (
                  <article className="document-card" key={doc.id}>
                    <div
                      className={`document-type type-${doc.kind.toLowerCase()}`}
                    >
                      {doc.kind === "TXT" ? (
                        <FileText size={19} />
                      ) : (
                        <Files size={19} />
                      )}
                    </div>
                    <div className="document-info">
                      <strong>{doc.name}</strong>
                      <span>
                        {doc.size} <i>·</i> {doc.kind} file
                      </span>
                    </div>
                    <span
                      className={`document-status ${doc.status === "Sample" ? "is-sample" : doc.status === "Local text" ? "is-local" : "is-waiting"}`}
                    >
                      <span />
                      {doc.status}
                    </span>
                    <button
                      className="document-more"
                      aria-label={`More options for ${doc.name}`}
                    >
                      <ChevronDown size={15} />
                    </button>
                  </article>
                ))}
              </div>
              <div className="scope-callout">
                <div className="callout-icon">
                  <CircleHelp size={17} />
                </div>
                <div>
                  <strong>Frontend-only file handling</strong>
                  <p>
                    TXT passages are read locally for a basic preview. PDF/DOCX
                    parsing, vector indexing, and model calls need a connected
                    backend; this demo uploads nothing and does not persist
                    files.
                  </p>
                </div>
              </div>
            </>
          )}

          {page === "workflow" && (
            <>
              <div className="page-intro compact-intro">
                <div className="eyebrow">
                  <span className="eyebrow-rule" />
                  UNDER THE HOOD
                </div>
                <div className="intro-row">
                  <div>
                    <h1>
                      From question
                      <br />
                      <em>to grounded answer.</em>
                    </h1>
                    <p className="intro-subtitle">
                      LangChain prepares the knowledge. LangGraph directs the
                      response.
                    </p>
                  </div>
                  <span className="pipeline-status">
                    <span className="status-dot" />
                    REFERENCE FLOW · NOT RUNNING
                  </span>
                </div>
              </div>
              <div className="pipeline-hero rag-hero">
                <div className="pipeline-hero-copy">
                  <div className="hero-icon">
                    <Network size={19} />
                  </div>
                  <span>LANGGRAPH · QUERY WORKFLOW</span>
                  <h2>
                    One question.
                    <br />
                    Four connected nodes.
                  </h2>
                  <p>
                    State carries the question, retrieved context, and answer.
                    Each step has a clear job before the response returns with
                    its sources.
                  </p>
                </div>
                <div className="graph-visual">
                  <div className="graph-line" />
                  {graphSteps.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <div
                        className={`graph-node graph-node-${index + 1}`}
                        key={step.id}
                      >
                        <span className="graph-node-icon">
                          <Icon size={16} />
                        </span>
                        <strong>{step.title}</strong>
                        <small>{step.id}</small>
                      </div>
                    );
                  })}
                  <span className="graph-visual-caption">
                    QUESTION → CONTEXT → ANSWER
                  </span>
                </div>
              </div>
              <div className="workflow-list">
                {graphSteps.map((step, index) => {
                  const Icon = step.icon;
                  return (
                    <article className="workflow-step" key={step.id}>
                      <div className="workflow-number">{step.id}</div>
                      <div className="workflow-icon">
                        <Icon size={20} />
                      </div>
                      <div className="workflow-copy">
                        <h3>{step.title}</h3>
                        <p>{step.detail}</p>
                      </div>
                      <span
                        className={`workflow-tag ${index === 0 ? "tag-ready" : "tag-planned"}`}
                      >
                        {index === 0
                          ? "INPUT"
                          : index === 1
                            ? "CONTEXT"
                            : "ANSWER"}
                      </span>
                      <ChevronRight className="workflow-chevron" size={17} />
                    </article>
                  );
                })}
              </div>
              <div className="architecture-grid">
                <section className="architecture-card">
                  <div className="architecture-heading">
                    <div>
                      <div className="section-kicker">
                        KNOWLEDGE PREPARATION
                      </div>
                      <h2>LangChain · ingestion and retrieval</h2>
                    </div>
                    <span className="preview-tag">
                      <span />
                      REFERENCE
                    </span>
                  </div>
                  {ingestSteps.map((step, index) => {
                    const Icon = step.icon;
                    return (
                      <div className="architecture-row" key={step.title}>
                        <span className="architecture-number">
                          0{index + 1}
                        </span>
                        <span className="architecture-icon">
                          <Icon size={15} />
                        </span>
                        <div>
                          <strong>{step.title}</strong>
                          <small>{step.detail}</small>
                        </div>
                      </div>
                    );
                  })}
                  <div className="model-reference">
                    <span>MODEL CONFIG EXAMPLE</span>
                    <strong>
                      text-embedding-3-large <i>+</i> GPT-4.1
                    </strong>
                    <small>
                      Temperature 0.3 · from the supplied article · not
                      connected
                    </small>
                  </div>
                </section>
                <section className="architecture-card tools-card">
                  <div className="architecture-heading">
                    <div>
                      <div className="section-kicker">AGENT NOTEBOOK</div>
                      <h2>Optional tools & memory</h2>
                    </div>
                    <span className="preview-tag">
                      <span />
                      NOT CONNECTED
                    </span>
                  </div>
                  <div className="tool-card-grid">
                    {toolCards.map(tool => {
                      const Icon = tool.icon;
                      return (
                        <div className="tool-card" key={tool.name}>
                          <div className="tool-icon">
                            <Icon size={17} />
                          </div>
                          <span>{tool.type}</span>
                          <strong>{tool.name}</strong>
                          <small>{tool.detail}</small>
                        </div>
                      );
                    })}
                  </div>
                  <p className="tool-disclaimer">
                    The notebook shows a separate LangChain/LlamaIndex agent
                    example with GPT-3.5 and tool routing. This UI visualizes
                    those concepts only; it does not call Wikipedia, calculate
                    expressions, or store conversation memory.
                  </p>
                </section>
              </div>
              <div className="method-note">
                <div className="method-mark">
                  <Command size={16} />
                </div>
                <p>
                  <strong>Grounding rule.</strong> The supplied prompt says to
                  use retrieved context and clearly state when it is
                  insufficient. The demo answer is fixed illustrative text, not
                  an LLM result.
                </p>
                <span>RAG · TRACEABLE</span>
              </div>
            </>
          )}
          {page === "crewai" && <CrewAIView />}
          <footer className="page-footer">
            <span>
              INTENT <b>·</b> RAG DOCUMENT ASSISTANT
            </span>
            <span>
              FRONTEND PREVIEW <i>·</i> NO LIVE MODEL OR TOOLS
            </span>
          </footer>
            </>
          )}
        </div>
      </main>
      {notice && page === "assistant" && (
        <div className="toast-message" role="status">
          {notice}
          <button onClick={() => setNotice("")} aria-label="Dismiss">
            <X size={14} />
          </button>
        </div>
      )}
      <input
        ref={inputRef}
        className="visually-hidden"
        type="file"
        multiple
        accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
        onChange={onFileChange}
      />
    </div>
  );
}
