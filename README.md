# Semantic Document Search

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:migrate`: apply checked-in migrations. `pnpm db:push`: generate and apply new schema changes.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage, payments and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.


## Frontend preview

The current implementation is a responsive React/TypeScript semantic-search frontend. Its initial screen follows the supplied warm, minimal assistant-home reference, with a centered prompt composer and shortcuts into the actual RAG, CrewAI, document-library, and workflow views. The existing RAG experience retains document selection, browser-local TXT passage matching, ranked source context, and an illustrative answer preview. The workflow view explains LangGraph's classify → retrieve → generate → refine nodes and the supplied notebook's example tools and memory concepts. A separate CrewAI reference presents the three sequential fraud-analysis agents and the attached `CrewAI_Project.ipynb` as a sample source.

This is a frontend-only preview. Answer text, snippets, match scores, workflow settings, and tool-route labels are illustrative; no model, vector index, CrewAI run, or live tool calls are connected, and no transaction CSV has been loaded. The CrewAI page shows expected outputs and a source-path mismatch to resolve, not fraud findings. TXT files can be read within the browser session for a basic keyword preview; PDF and DOCX require backend extraction. Persistence and cross-session file access are not connected.

### Run the frontend

```
pnpm install --frozen-lockfile
pnpm dev:static
```

The static Vite development server uses port 3000 by default. `pnpm check` runs TypeScript diagnostics and `pnpm build:static` builds `dist/public`.

### Frontend source

The active `/` route renders the assistant home and the frontend views.

- `client/src/pages/AssistantHome.tsx` — screenshot-inspired home, local-preview composer, and real-view shortcuts.
- `client/src/pages/RagExperience.tsx` — sample search passages, RAG assistant, navigation, and document library.
- `client/src/pages/CrewAIView.tsx` — non-executing three-agent CrewAI notebook reference.
- `client/src/index.css` — responsive visual system.
- `client/public/manus-routes.json` — declared website routes.
- `app.config.ts` — project brand mark metadata.

The repository's earlier AI-model overview has been retained in [AI-MODELS-OVERVIEW.md](AI-MODELS-OVERVIEW.md).
