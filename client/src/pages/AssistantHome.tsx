import { useState, type FormEvent, type KeyboardEvent } from "react";
import {
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  FileUp,
  Files,
  MessageSquareText,
  Network,
  PanelLeft,
  Search,
  Sparkles,
  Users,
} from "lucide-react";

type AssistantHomeProps = {
  sampleCount: number;
  onAsk: (question: string) => void;
  onChat: () => void;
  onAgents: () => void;
  onLibrary: () => void;
  onWorkflow: () => void;
  onUpload: () => void;
};

function greetingForHour(hour: number) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function AssistantHome({
  sampleCount,
  onAsk,
  onChat,
  onAgents,
  onLibrary,
  onWorkflow,
  onUpload,
}: AssistantHomeProps) {
  const [prompt, setPrompt] = useState("");
  const greeting = greetingForHour(new Date().getHours());

  function submitPrompt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (prompt.trim()) onAsk(prompt.trim());
  }

  function handlePromptKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
      event.preventDefault();
      if (prompt.trim()) onAsk(prompt.trim());
    }
  }

  return (
    <section className="assistant-home" aria-label="Assistant home">
      <header className="assistant-home-chrome">
        <div className="home-chrome-left">
          <div className="home-traffic-lights" aria-hidden="true">
            <i className="traffic-red" />
            <i className="traffic-amber" />
            <i className="traffic-green" />
          </div>
          <span className="home-chrome-divider" />
          <button className="home-chrome-icon" onClick={onChat} aria-label="Open RAG chat">
            <PanelLeft size={17} />
          </button>
          <button className="home-chrome-icon muted" disabled aria-label="Back">
            <ChevronLeft size={19} />
          </button>
          <button className="home-chrome-icon muted" disabled aria-label="Forward">
            <ChevronRight size={19} />
          </button>
        </div>

        <nav className="home-mode-tabs" aria-label="Primary views">
          <button className="active" onClick={onChat} aria-current="page">
            Chat
          </button>
          <button onClick={onAgents}>Agents</button>
          <button onClick={onLibrary}>Library</button>
        </nav>

        <button className="home-help-button" onClick={onWorkflow} aria-label="About this preview">
          <CircleHelp size={19} />
        </button>
      </header>

      <div className="assistant-home-center">
        <div className="assistant-home-greeting">
          <Sparkles className="greeting-spark" size={27} strokeWidth={1.7} />
          <h1>
            {greeting}, <span>Himanshu</span>
          </h1>
        </div>
        <p className="assistant-home-subtitle">
          Search your documents and explore the workflows behind them.
        </p>

        <form className="home-prompt-composer" onSubmit={submitPrompt}>
          <label className="visually-hidden" htmlFor="home-prompt">
            Ask about documents or workflows
          </label>
          <textarea
            id="home-prompt"
            value={prompt}
            onChange={event => setPrompt(event.target.value)}
            onKeyDown={handlePromptKeyDown}
            placeholder="Ask about your documents, notebooks, or workflows…"
            rows={2}
          />
          <div className="home-composer-footer">
            <button
              className="home-add-button"
              type="button"
              onClick={onUpload}
              aria-label="Add supported files"
              title="Add PDF, DOCX, or TXT files"
            >
              <FileUp size={17} />
            </button>
            <span className="home-composer-note">
              {sampleCount} sample sources · local preview
            </span>
            <span className="home-composer-spacer" />
            <span className="home-mode-label">No live model</span>
            <button
              className="home-submit-button"
              type="submit"
              aria-label="Search matching passages"
              disabled={!prompt.trim()}
            >
              <ArrowUp size={19} />
            </button>
          </div>
        </form>

        <div className="home-quick-actions" aria-label="Quick actions">
          <button onClick={onChat}>
            <MessageSquareText size={15} />
            <span>RAG assistant</span>
          </button>
          <button onClick={onAgents}>
            <Users size={15} />
            <span>Explore agents</span>
          </button>
          <button onClick={onWorkflow}>
            <Network size={15} />
            <span>Learn workflow</span>
          </button>
          <button onClick={onLibrary}>
            <Files size={15} />
            <span>Browse sources</span>
          </button>
          <button onClick={onUpload}>
            <Search size={15} />
            <span>Add files</span>
          </button>
        </div>

        <p className="home-disclaimer">
          Matching uses sample passages and TXT files added in this browser. No model, cloud drive, or agent run is connected.
        </p>
      </div>
    </section>
  );
}
