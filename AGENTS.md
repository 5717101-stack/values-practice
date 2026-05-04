# AGENTS.md — Values Practice

Extends `~/Projects/Bachar_Israeli_Lab/Itzik_Lab/AGENTS.md` (Lab brief).

Canonical brief: **[`PRODUCT_STATE.md`](./PRODUCT_STATE.md)**.
The repo `README.md` is a stock Vite/ESLint template — DO NOT trust it for
product behaviour or deployment.

---

## Build / Test / Run

| Task | Command |
|------|---------|
| Install | `npm install` |
| Local dev | `npm run dev` |
| Build (Vite) | `npm run build` |
| Tests | none |
| Production image | `docker build .` (multi-stage Node + nginx alpine; output `dist/` served on `:8080`) |
| Deploy | `cloudbuild.yaml` — docker build with `--build-arg VITE_GEMINI_API_KEY` → push → `gcloud run deploy values-practice` (`europe-west1`) |
| Alt deploy | Firebase Hosting (`firebase.json` configured for project `values-practice-app`) |

---

## Project structure

```
src/
  App.tsx                  Single-page wizard router
  steps/                   Welcome, SelectValues (15→10→5), RankValues, DefineValues, ReflectionStep variants, Summary
  components/              ProgressBar, ValueCard, DragRankList, LanguageToggle, etc.
  store/useValuesStore.ts  Zustand + persist (`values-practice-store` localStorage key)
  i18n/                    en/he string tables + ~62 standard values
  utils/
    geminiAnalysis.ts      Streamed Gemini call (gemini-2.0-flash, SSE)
    generatePdf.ts         Bilingual PDF (RTL handling)
public/
  fonts/                   Heebo-* TTF — required for Hebrew PDF
  icons.svg, favicon.svg   Static assets
Dockerfile                 Multi-stage build → nginx:alpine
nginx.conf                 SPA fallback + /health
cloudbuild.yaml            Cloud Run deploy
firebase.json              Optional Firebase Hosting (no Auth/Firestore/Functions)
.env.example               Documents VITE_GEMINI_API_KEY
```

---

## Code rules

- **No backend.** Gemini is called directly from the browser via SSE
  (`utils/geminiAnalysis.ts`). The Gemini API key is baked into the bundle at
  build time as `VITE_GEMINI_API_KEY`.
- **Step order is owned by the store** (`useValuesStore.ts`'s `STEP_ORDER`
  + `currentStep`). There is no React Router. Don't introduce one without a
  conscious decision.
- **State persists in localStorage** under `values-practice-store`. Schema
  changes need migration guards (clear or default-fill on read mismatch).
- **Bilingual content contract**: `geminiAnalysis.ts` parses
  `=== ENGLISH ===` / `=== HEBREW ===` markers from the model's response.
  Don't change the prompt without updating the parser, and vice versa.
- **PDF fonts** must remain at `public/fonts/Heebo-*.ttf` — `@react-pdf/renderer`
  loads them by relative URL.

## Restrictions

- **`VITE_*` keys are public.** Anyone who downloads the bundle can read the
  Gemini API key. Don't ship this app to untrusted public traffic without
  proxying the Gemini call through a backend / quota wall first. Today this
  is documented but not fixed.
- Don't commit a real `VITE_GEMINI_API_KEY` — only set it as a Cloud Build
  substitution.
- Don't add server logic — the app is intentionally static.
- Don't change `STEP_ORDER` without updating the persisted store migration.

## Require approval before

- Switching off `cloud_run` to a different deployment target (Firebase
  Hosting is configured but not the primary).
- Replacing Zustand or @react-pdf/renderer (their conventions are baked
  into many files).
- Bumping Tailwind v4 / React 19 majors (UI churn).

---

## Subagents

No per-product PM yet. Route through the Lab's generic Product Manager
(`.lab/agents/product-manager.md`) with `Project: values_practice`.

---

## Pointers

- `PRODUCT_STATE.md` — agent brief.
- `../values-practice-handoff/CURSOR_HANDOFF_EN.md` — the handoff branch's
  developer guide; structurally similar (it's a fork of this repo).
