# FileSure — CIN & LLPIN Checker

A client-side compliance utility built for **FileSure** ([filesure.in](https://www.filesure.in/)) that validates and decodes Indian **Corporate Identity Numbers (CIN)** and **LLP Identification Numbers (LLPIN)** in bulk.

Designed for Chartered Accountants (CAs), Company Secretaries (CSs), lawyers, finance teams, and business owners.

> **Important scope note:** This tool performs structural format validation and local reference-dictionary decoding strictly in the browser. A **Valid format** result does **not** confirm live registration, active legal status, or stock-exchange listing on the official Ministry of Corporate Affairs (MCA) portal.

---

## Features

- **Automatic Identifier Detection** — Mix CINs and LLPINs in any order, one per line.
- **Component-Level CIN Validation (21 characters)** — Independently checks length, listing status (`L`/`U`), 5-digit NIC industry code, 2-letter state/ROC code, configurable incorporation year range, 3-letter company classification code, and 6-digit ROC registration number without stopping at the first error.
- **LLPIN Validation (`AAA-1234` / `AAA1234`)** — Supports optional hyphen, validates 3-letter prefix and 4-digit registration segment, catches misplaced separators and invalid characters, and explicitly labels non-encoded metadata as `"Not encoded in LLPIN"`.
- **NIC-2004 & NIC-2008 Awareness** — Uses incorporation-year-aware division lookups (and verified exact 5-digit sub-classes) without inventing descriptions.
- **Legacy MCA State/ROC Codes** — Recognises current codes (`TS`, `OD`, `UT`, `MH`, `KA`, `DL`, `TN`, etc.) alongside documented legacy/regional codes (`TG`, `OR`, `UR`, `UA`, `BH`, `CG`, `PN`) with informational notes.
- **Duplicate Detection** — Case-insensitive, whitespace-trimmed, and LLPIN hyphen-agnostic (`AAA-1234` === `AAA1234`). Preserves all original occurrences while highlighting duplicates and tracking unique vs. total counts.
- **Bulk Processing & Pagination** — Chunked async processor handles 1,000+ entries without freezing the UI, paired with 50-row pagination and progress feedback.
- **Instant Filtering & Search** — Filter by `All`, `Valid`, `Invalid`, `Companies`, `LLPs`, or `Unrecognised codes`, and search across identifiers, states, codes, and descriptions. Summary cards always represent the complete processed dataset.
- **Export & Spreadsheet Copy** — Formula-safe **Download CSV** (PapaParse, dated filename, enabled even when all rows are invalid) and **Copy Results** (tab-separated format for Excel / Google Sheets).
- **Responsive Design** — Desktop table view and mobile/tablet card view designed for 375px, 390px, and widescreen viewports.

---

## Tech Stack

| Layer | Technology |
|---|---|
| UI Framework | React 18 + TypeScript + Vite |
| Styling | Tailwind CSS + Inter & JetBrains Mono fonts + Lucide React icons |
| Reference Data | Static JSON dictionaries (`states.json`, `companyTypes.json`, `industryCodes.json`) |
| CSV Export | PapaParse |
| Testing | Vitest + React Testing Library + Playwright |

Everything runs **100% client-side** — no backend, database, auth, or external API calls are required.

---

## Project Structure

```text
filesure-cin-checker/
├── public/
│   └── favicon.svg
├──ai-chats
      └──chatgpt-review.md
├── src/
│   ├── components/
│   │   ├── ErrorMessage.tsx
│   │   ├── ExportButtons.tsx
│   │   ├── FilterBar.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── Hero.tsx
│   │   ├── InputSection.tsx
│   │   ├── ReferenceGuide.tsx
│   │   ├── ResultCard.tsx
│   │   ├── ResultsTable.tsx
│   │   └── SummaryCards.tsx
│   ├── data/
│   │   ├── companyTypes.json
│   │   ├── industryCodes.json
│   │   └── states.json
│   ├── types/
│   │   └── index.ts
│   ├── utils/
│   │   ├── decodeCIN.ts
│   │   ├── detectDuplicates.ts
│   │   ├── exportCSV.ts
│   │   ├── parseInput.ts
│   │   ├── processBatch.ts
│   │   ├── sampleData.ts
│   │   ├── validateCIN.ts
│   │   └── validateLLPIN.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tests/
│   ├── App.test.tsx
│   ├── setup.ts
│   ├── validation.test.ts
│   └── e2e/
│       └── app.spec.ts
├── playwright.config.ts
├── tailwind.config.js
├── tsconfig.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites

- Node.js 18+ (tested with Node 26)
- npm 9+

### Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Available Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start development server |
| `npm run typecheck` | Run TypeScript strict type-checking |
| `npm run build` | Type-check and build production bundle to `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run test` | Run Vitest unit & React Testing Library tests |
| `npm run test:e2e` | Run Playwright E2E & responsive viewport checks |

*(On Windows PowerShell where script execution policies restrict `npm.ps1`, use `npm.cmd` instead of `npm`.)*

---

## Deployment

This is a static SPA build (`dist/`). It can be deployed directly to Vercel, Netlify, Cloudflare Pages, or GitHub Pages with:

- **Build command:** `npm run build`
- **Output directory:** `dist`
