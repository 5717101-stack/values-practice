# Product State — Values Practice

Agent-facing canonical brief. The repo `README.md` is a stock template — do
not trust it. The Hebrew/English handoff doc in the sibling
`../values-practice-handoff/CURSOR_HANDOFF*.md` is a good detailed reference
to the same product structure.

---

## Product

A bilingual (EN/HE) personal-values practice wizard. The user:

1. Selects 15 values from a curated list (~62 standard values; can add custom).
2. Narrows to 10.
3. Narrows to 5.
4. **Ranks** the top five by drag-and-drop.
5. Writes a personal **definition** for each value.
6. Answers **reflection questions** in several themed blocks.
7. Gets a **Gemini coach-style analysis** (streamed) and a downloadable
   bilingual **PDF**.

---

## Architecture

```
[Single-page Vite + React SPA]
      │
      │  fetch (SSE) ──▶ Google Generative Language API (Gemini 2.0 Flash)
      │                  with VITE_GEMINI_API_KEY embedded in the bundle
      │
      └─ localStorage: values-practice-store  (Zustand persist)
```

No backend. No auth. Static site served by nginx in a Cloud Run container.

---

## Stack

| Layer | Tech |
|-------|------|
| Build | Vite + React 19 + TypeScript |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| State | Zustand + persist (localStorage) |
| Drag/drop | `@dnd-kit/sortable` |
| PDF | `@react-pdf/renderer` (with Heebo fonts in `public/fonts/`) |
| AI | Google Gemini (`gemini-2.0-flash`, SSE `streamGenerateContent`) |
| Hosting | Cloud Run (`values-practice`, `europe-west1`); Firebase Hosting also configured |

---

## Repo map

| Path | Purpose |
|------|---------|
| `src/App.tsx` | Single-page wizard router |
| `src/steps/` | Welcome, SelectValues (15→10→5), RankValues, DefineValues, ReflectionStep variants, Summary |
| `src/components/` | ProgressBar, ValueCard, DragRankList, language toggle, etc. |
| `src/store/useValuesStore.ts` | All state + step order |
| `src/i18n/` | en/he string tables + standard values |
| `src/utils/geminiAnalysis.ts` | Gemini SSE call + bilingual response parser |
| `src/utils/generatePdf.ts` | Bilingual PDF (RTL-aware) |
| `public/fonts/` | Heebo TTFs (required for Hebrew PDF) |
| `Dockerfile`, `nginx.conf` | Static container, port 8080 |
| `cloudbuild.yaml` | Cloud Run deploy with `_VITE_GEMINI_API_KEY` substitution |
| `firebase.json` | Hosting-only config (SPA rewrite, cache headers) |
| `.env.example` | Documents `VITE_GEMINI_API_KEY` |

---

## Key flows / screens

| Screen | Notes |
|--------|-------|
| Welcome | Entry, name |
| SelectValues | Progressive filter 15 → 10 → 5 |
| RankValues | Drag-and-drop ordering of top five (`@dnd-kit`) |
| DefineValues | Free-text definitions (custom values supported) |
| ReflectionStep | Themed reflection questionnaires (multiple blocks) |
| Summary | Recap + optional Gemini analysis + PDF download |

---

## External integrations

| Integration | Used for |
|-------------|----------|
| Google Gemini | Bilingual coaching analysis (SSE streaming) |

---

## Critical files / invariants

- `cloudbuild.yaml` — pins production deploy + injects `VITE_GEMINI_API_KEY`
  at build time.
- `src/store/useValuesStore.ts` — step order + persisted user progress
  drive the entire flow.
- `src/utils/geminiAnalysis.ts` — prompt shape and `=== ENGLISH ===` /
  `=== HEBREW ===` parsing contract.
- `vite.config.ts` + `Dockerfile` + `nginx.conf` — how the static app is
  built and served on port 8080.
- `.env.example` — documents the required Gemini env var.

---

## Known risks / gotchas

- **`VITE_*` is public.** The Gemini API key is in the client bundle. Anyone
  can extract it. Not safe for untrusted public traffic without a proxy /
  quota wall.
- **`README.md` is the stock Vite template** — agents that read it for
  product behaviour will be misled. PRODUCT_STATE.md (this file) is
  authoritative.
- **localStorage migrations** — schema change in the store requires a
  migration on read or users on the old version see broken UI.

---

## Documentation pointers

| Doc | Status |
|-----|--------|
| `README.md` | Stock Vite template — do NOT trust for product info |
| `PRODUCT_STATE.md` (this file) | Canonical |
| `../values-practice-handoff/CURSOR_HANDOFF_EN.md` | Detailed developer guide for the structurally identical handoff fork — useful reference |
