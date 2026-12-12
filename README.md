# CA Companion

A personal CA Foundation (ICAI May 2027) study platform for Pooja. React + TypeScript + Vite + Tailwind CSS + React Router + Recharts, with Supabase (free tier) for login and data. No paid services are required.

## What's included
Dashboard · My Subjects (4 papers, chapters, chapter workspace) · Study Planner · Revision Centre (flashcards with spaced repetition) · Practice Zone (MCQ and descriptive, CSV/JSON import) · My Notes · Mistake Notebook · Mock Exams (timed, negative marking, palette, mark for review) · My Progress · Study Library (YouTube/ICAI/website/PDF links) · AI Study Tutor (optional) · Settings.

Coaching, self-study, practice and revision are tracked as four separate statuses per chapter.

## 1. Run locally (Windows PowerShell)
```powershell
# Install Node.js 20 or newer from https://nodejs.org first
cd ca-companion
npm install
npm run dev          # http://localhost:5173
```
With no `.env` the app runs in **local mode**: no login, and everything is stored in this browser only.

Other commands: `npm test` (37 tests) · `npm run build` · `npm run seed:generate` (rebuild `supabase/seed.sql` from `src/data/`).

## 2. Connect Supabase (free) for login and cloud data
1. Create a project at https://supabase.com (free plan).
2. **SQL Editor**: run these files in order, one at a time:
   `supabase/migrations/0001_schema.sql` → `supabase/migrations/0002_revision_unique.sql` → `supabase/seed.sql`
3. **Project Settings → API**: copy the Project URL and the `anon` public key.
4. ```powershell
   Copy-Item .env.example .env
   notepad .env      # fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
   npm run dev
   ```
5. Choose **Create account**. While testing you can turn off "Confirm email" under Authentication → Providers → Email.

Only the `anon` key belongs in `.env`. Never use the `service_role` key in this project. Row Level Security keeps every student's notes, progress, attempts and resources private; the syllabus and sample questions are shared.

## 3. Optional AI tutor setup
The tutor is separate from the rest of the app. If it isn't configured (or a free quota runs out) the Tutor screen shows a fallback and everything else keeps working. Keys and model names live only on the server (`server/aiHandler.ts`, `api/ai.ts`); they are never sent to the browser.

**Option A: Ollama on your own computer (free, no account)**
```powershell
winget install Ollama.Ollama
ollama pull llama3.2
# in .env:
#   AI_PROVIDER=ollama
npm run dev        # restart so .env is re-read
```
A laptop-only Ollama cannot be reached from Vercel, so this option works for local use.

**Option B: Hugging Face Inference (works when deployed; free tier has quotas)**
Create a token at https://huggingface.co/settings/tokens, pick an instruct model your account can call, and set `AI_PROVIDER=huggingface`, `HF_TOKEN`, `HF_MODEL` (in `.env` locally, in Vercel Environment Variables when deployed). Hugging Face changes its free offering from time to time; check their current docs if requests fail.

AI replies are always labelled "AI-generated · not official ICAI material". AI-written practice questions are never added to the question bank automatically.

## 4. Deploy to Vercel (free tier)
1. Push this folder to a GitHub repository (`.env` is git-ignored).
2. At https://vercel.com choose **Add New → Project**, import the repository (framework: Vite, defaults are fine).
3. Add Environment Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and, only if you want the tutor, `AI_PROVIDER=huggingface`, `HF_TOKEN`, `HF_MODEL`.
4. Deploy. In Supabase **Authentication → URL Configuration**, set the Site URL and a redirect URL to your Vercel address so confirmation emails return to the app.

`vercel.json` routes all non-API paths to the app. The `api/ai.ts` function uses Vercel's web-standard handler style; if a future Vercel change affects it, only that one file needs updating.

## 5. Syllabus and question content
- `src/data/syllabus.ts` is the single source for papers, units and topics. It follows the ICAI new-scheme syllabus as published by Taxscan (Jan 2024) and is flagged `verifiedAgainstOfficialMay2027: false`. Compare it with the official syllabus on icai.org, correct it, then set the flag to `true` (this hides the in-app notice) and run `npm run seed:generate`.
- `src/data/sampleQuestions.ts` holds 16 original **sample** questions for testing. They are not ICAI questions and have no official answer key.
- Import your own question bank in Practice Zone → Import questions. CSV columns: `chapter_id, kind, difficulty, body, option_a..option_d, correct (A-D), explanation, marks`; JSON is an array of the same fields (`options` as an array, `correct_option` as a 0-based index). A template can be downloaded from the import panel. Valid chapter ids look like `accounting-3` (see `src/data/syllabus.ts`).

## 6. Project structure
```
api/ai.ts                 Vercel function for the AI tutor
server/aiHandler.ts       provider logic (Ollama / Hugging Face), validation
supabase/                 migrations + generated seed
src/ai/                   browser client + quick prompts (no keys, no model names)
src/components/           layout, ui, dashboard, practice, subjects
src/context/              auth, data store, progress
src/lib/data/             one DataStore interface, Supabase and local backends
src/pages/                one file per screen (lazy-loaded)
src/test/                 Vitest tests
```

## 7. Known limits
- Mock exams are MCQ only; descriptive answers are self-assessed in Practice Zone. Negative marking is a setting (default 0.25 of a question's marks), not a claim about ICAI rules for your attempt.
- No recurring planner tasks; notes are plain text; resources are saved as links (no file uploads).
- The exam countdown targets 1 May 2027 until ICAI publishes the schedule (`src/config/app.ts`).
