# Frontend outcomes

## RAG answer preview
- [x] After a natural-language query, show a context preview derived from the actual passages matched for that query; make clear that it is quoted retrieved text, not live LLM output.
- [x] Show the preview's source-document names and matching source passages so the evidence is visible beside the response.
- [x] If the user edits a query without submitting it, identify that the displayed passages still belong to the last submitted query.

## LangGraph orchestration view
- [x] Visualize the reference query flow as classify → retrieve → generate → refine, and mark the trace as conceptual rather than executed.
- [x] Explain that LangChain handles document loading/splitting, embeddings, and vector retrieval, while LangGraph coordinates state and node order; retain the original FAISS/similarity-search ingestion explanation.
- [x] Show the RAG article's reference model choices (`text-embedding-3-large` and GPT-4.1 at temperature 0.3) as example configuration only, not active credentials or execution.

## Agentic tools reference
- [x] Present the notebook's example tools: Document Retriever, Calculator, and Wikipedia, plus conversation memory.
- [x] Mark tool routing and memory as demonstration concepts only; do not imply live external-tool calls or persisted chat state.

## CrewAI fraud-analysis reference — source: `CrewAI_Project.ipynb`
- [x] Add a CrewAI view showing three sequential roles: Data Collector profiles the CSV and returns row count, columns, dtypes, missing values, and five sample rows; Pattern Recognizer returns anomaly explanations and row examples; Fraud Reporter produces an executive summary, findings, and recommendations.
- [x] Show that Data Collector and Pattern Recognizer share `FileReadTool`; the analysis uses pandas and 500-row batches, focusing on very high amounts, TRANSFER/CASH_OUT types, and balance inconsistencies. Do not invent findings or imply that the CSV was read.
- [x] Show `Process.sequential`, crew planning, and agent reasoning/memory as notebook settings only; make clear that no CrewAI run, model, or tool is connected.
- [x] Surface the source-path discrepancy (`/content/Synthetic_Financial_datasets_log.csv` in `FileReadTool` versus `PS_20174392719_1491204439457_log.csv` in `input_data.dataset_path`) as a setup issue to resolve before a real run.
- [x] Add `CrewAI_Project.ipynb` as a labeled sample source in the existing frontend library/search preview.

## Screenshot-inspired assistant home
- [x] Make the initial `/` screen resemble the supplied reference: a warm, minimal assistant canvas; slim window-like header with centered segmented tabs; generous space around a centered greeting and white message composer; and compact quick-action chips.
- [x] Keep the home composer and controls honest and usable: it submits to the existing local RAG passage preview, opens supported file selection, and links to the actual RAG assistant, CrewAI reference, document library, and workflow; do not imply that model, Cowork, Code, or Drive services are connected.

## Existing semantic-search frontend (retained)
- [x] Users can select PDF, DOCX, and TXT documents; newly selected TXT files are read in the browser session for a basic local keyword preview, while PDF/DOCX parsing waits for a backend.
- [x] The assistant displays ranked example passages, and the workflow view retains the original ingestion concepts: load/extract documents, split into chunks, embed, and use FAISS/vector similarity retrieval.
- [x] The interface identifies example text and match values as illustrative and does not claim live embeddings, a vector index, LLM generation, or persistence.
