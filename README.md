# mashora
A lawyer assistant platform 

Mashoora.ai web platform: the React app (`frontend/`, C-01) and the thin Express API (`backend/`, C-02).
Design and contracts: `Docs/mashoora_web_blueprint_v1_0.md` and `Docs/mashoora_integration_map_v1_0.md`.

## Run locally

1. **Backend**: copy `backend/.env.example` to `backend/.env` and fill in `SUPABASE_SERVICE_ROLE_KEY` and `MASHOORA_WEBHOOK_SECRET`.
   ```
   cd backend && npm install && npm run dev      # http://localhost:4000/api/health
   ```
2. **Frontend**: copy `frontend/.env.example` to `frontend/.env.local` and fill in `VITE_SUPABASE_ANON_KEY`.
   ```
   cd frontend && npm install && npm run dev     # http://localhost:5173 (proxies /api to :4000)
   ```

## Rules (Architecture §8)

- The browser never holds the service-role key, the n8n URL or the webhook secret. `npm run build && npm run check:secrets` in `frontend/` verifies the bundle.
- The browser never calls n8n. File registration and every AI task go through the Express API.
- Never `select('*')` on `document_chunks`, `legal_sources` or `legal_source_files`.

## Status

- **W1 (done):** sign in / sign up, Arabic and English with right-to-left, cases (create, edit, search, archive), Files tab with direct upload to private storage, duplicate warning, live processing status, open original via signed link, retry. API: `POST /api/documents`, `POST /api/documents/:id/retry`, `GET /api/documents/:id/signed-url`.
- **W2 (done):** AI runs with live status (Realtime on `runs`), Stop and Retry; file checklist before every run (only Ready / Needs review files, New label, prefill from the last run of the same kind); Summary with versions, editable overview and claims (AI text kept), parties and roles, flags and "Unsupported"; Timeline with conflicts side by side, linked detention renewals, confirm / reject / restore, type and flag filters, show rejected; source viewer that opens the cited page with the excerpt and a warning on low-quality pages. API: `POST /api/runs`, `POST /api/runs/:id/retry`, `POST /api/runs/:id/cancel`.
- **W3–W4:** legal review, analysis, history, notes, ask; security checklist and polish.

### Development preview

`npm run dev` in `frontend/`, then open `http://localhost:5173/__dev/preview`. It shows the W2 screens with sample data and needs no sign-in. It exists only in development builds. To try the source viewer, put any PDF at `frontend/node_modules/.dev-sample/sample.pdf`.

PDF.js character maps, fonts and decoders are served from `/pdfjs/` on our own origin (see `frontend/vite.config.ts`), so Arabic PDFs render without a third-party CDN.
