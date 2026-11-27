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

The current implementation is a responsive React/TypeScript experience for selecting PDF, DOCX, and TXT files, entering natural-language questions, reviewing ranked snippets, and learning how extraction, chunking, embedding generation, and FAISS indexing fit together.

This is a frontend-only preview. Example snippets and scores are illustrative. TXT files can be read within the browser session for a basic keyword preview; PDF and DOCX are listed but require backend extraction. Real embeddings, cosine similarity, FAISS indexing, persistence, and cross-session access are not connected.

### Run the frontend

```sh
pnpm install --frozen-lockfile
pnpm dev:static
```

The static Vite development server uses port 3000 by default. `pnpm check` runs TypeScript diagnostics and `pnpm build:static` builds `dist/public`.

### Frontend source

- `client/src/pages/Home.tsx` — search, document-library, and pipeline views.
- `client/src/index.css` — responsive visual system.
- `client/public/manus-routes.json` — declared website routes.
- `app.config.ts` — project brand mark metadata.

The repository's earlier AI-model overview has been retained in [AI-MODELS-OVERVIEW.md](AI-MODELS-OVERVIEW.md).
