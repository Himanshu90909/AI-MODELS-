import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  FileText,
  Network,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

const crewTasks = [
  {
    id: "01",
    role: "Data Collector",
    goal: "Load and profile the dataset with pandas, using the source file rather than assumptions.",
    task: "Read the CSV in batches of 500 rows and summarize its structure.",
    tool: "FileReadTool · CSV access",
    output: "Row count, columns, data types, missing values, and five sample rows.",
    icon: FileText,
  },
  {
    id: "02",
    role: "Pattern Recognizer",
    goal: "Identify suspicious transaction patterns from the supplied data.",
    task: "Review very high amounts, TRANSFER / CASH_OUT activity, and balance inconsistencies.",
    tool: "FileReadTool · shared source",
    output: "Anomaly list with explanations and example row indices / amounts.",
    icon: Search,
  },
  {
    id: "03",
    role: "Fraud Reporter",
    goal: "Turn the preceding analysis into a professional report.",
    task: "Organize the findings and recommendations for a reader.",
    tool: "No tool assigned in the notebook",
    output: "Executive summary + findings + recommendations.",
    icon: ShieldCheck,
  },
];

const configuration = [
  { label: "Process", value: "Process.sequential", note: "Reference setting; not executed" },
  { label: "Planning", value: "planning=True", note: "Crew-level planning in the notebook" },
  { label: "Agent settings", value: "reasoning=True · memory=True", note: "Agent settings shown in the notebook" },
];

export default function CrewAIView() {
  return (
    <>
      <div className="page-intro compact-intro">
        <div className="eyebrow">
          <span className="eyebrow-rule" />
          CREWAI · FRAUD-ANALYSIS EXAMPLE
        </div>
        <div className="intro-row">
          <div>
            <h1>
              Three agents.
              <br />
              <em>One handoff at a time.</em>
            </h1>
            <p className="intro-subtitle">
              A visual guide to the attached CrewAI notebook—not a running fraud detector.
            </p>
          </div>
          <span className="pipeline-status crew-not-running">
            <span className="status-dot" />
            REFERENCE ONLY · NOT RUN
          </span>
        </div>
      </div>

      <div className="crewai-summary-band">
        <div className="crewai-summary-icon">
          <Users size={17} />
        </div>
        <div>
          <span>CREW STRUCTURE</span>
          <strong>3 agents · 3 tasks · sequential process</strong>
        </div>
        <div className="crewai-summary-divider" />
        <div>
          <span>DATA SOURCE</span>
          <strong>Synthetic transaction CSV · not loaded</strong>
        </div>
        <span className="preview-tag">
          <span />
          NO LIVE MODEL OR TOOLS
        </span>
      </div>

      <section className="crewai-flow-panel">
        <div className="crewai-section-heading">
          <div>
            <div className="section-kicker">SEQUENTIAL TASK FLOW</div>
            <h2>Each specialist hands work to the next</h2>
          </div>
          <span className="crewai-order-badge">
            <Network size={13} />
            01 → 02 → 03
          </span>
        </div>
        <div className="crewai-agent-grid">
          {crewTasks.map((agent, index) => {
            const Icon = agent.icon;
            return (
              <div className="crewai-agent-slot" key={agent.id}>
                <article className="crewai-agent-card">
                  <div className="crewai-agent-head">
                    <span className="crewai-agent-icon">
                      <Icon size={17} />
                    </span>
                    <span className="crewai-agent-id">AGENT {agent.id}</span>
                    <span className="crewai-agent-status">PLANNED</span>
                  </div>
                  <h3>{agent.role}</h3>
                  <p className="crewai-agent-goal">{agent.goal}</p>
                  <div className="crewai-task-block">
                    <span>TASK</span>
                    <p>{agent.task}</p>
                  </div>
                  <div className="crewai-tool-row">
                    <Bot size={13} />
                    <span>{agent.tool}</span>
                  </div>
                  <div className="crewai-output-block">
                    <span>
                      <Check size={12} /> EXPECTED OUTPUT · NOT GENERATED
                    </span>
                    <p>{agent.output}</p>
                  </div>
                </article>
                {index < crewTasks.length - 1 && (
                  <div className="crewai-connector" aria-hidden="true">
                    <ArrowRight size={16} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <p className="crewai-flow-disclaimer">
          The cards describe the notebook's planned task handoffs. No CSV was read, no agent was run,
          and no fraud findings or recommendations have been generated here.
        </p>
      </section>

      <div className="crewai-details-grid">
        <section className="architecture-card crewai-config-card">
          <div className="architecture-heading">
            <div>
              <div className="section-kicker">CREW CONFIGURATION</div>
              <h2>Settings shown in the notebook</h2>
            </div>
            <span className="preview-tag">
              <span />
              REFERENCE
            </span>
          </div>
          {configuration.map((item) => (
            <div className="crewai-setting-row" key={item.label}>
              <span>{item.label}</span>
              <div>
                <strong>{item.value}</strong>
                <small>{item.note}</small>
              </div>
            </div>
          ))}
          <div className="crewai-setting-note">
            <Bot size={14} />
            <span>CrewAI configuration is illustrative; model credentials and runtime are not connected.</span>
          </div>
        </section>

        <section className="architecture-card crewai-focus-card">
          <div className="architecture-heading">
            <div>
              <div className="section-kicker">ANALYSIS LENS</div>
              <h2>What the tasks look for</h2>
            </div>
            <span className="crewai-focus-icon">
              <AlertTriangle size={16} />
            </span>
          </div>
          <div className="crewai-focus-chips">
            <span>Very high amounts</span>
            <span>TRANSFER</span>
            <span>CASH_OUT</span>
            <span>Balance inconsistencies</span>
          </div>
          <p className="crewai-focus-copy">
            These are investigation criteria from the notebook, not a verdict about any transaction.
            The page intentionally displays no sample alerts or fraud scores.
          </p>
          <div className="crewai-report-outline">
            <span>REPORT SHAPE · EXPECTED</span>
            <strong>Executive summary</strong>
            <strong>Findings and evidence</strong>
            <strong>Recommendations</strong>
          </div>
        </section>
      </div>

      <aside className="crewai-path-warning" role="note">
        <div className="crewai-warning-icon">
          <AlertTriangle size={16} />
        </div>
        <div>
          <span>CHECK THE SOURCE PATH BEFORE A REAL RUN</span>
          <p>
            The notebook gives <code>FileReadTool</code> the path
            <code> /content/Synthetic_Financial_datasets_log.csv</code>, while
            <code> input_data.dataset_path</code> names
            <code> PS_20174392719_1491204439457_log.csv</code>. Confirm which CSV is intended before
            connecting this workflow.
          </p>
        </div>
      </aside>
    </>
  );
}
