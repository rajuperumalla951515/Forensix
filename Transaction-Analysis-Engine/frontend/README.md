# ForensiX Investigation Workstation

ForensiX is a React and TypeScript frontend scaffold for a digital evidence investigation workflow. This workspace contains no backend, authentication provider, or verified API contract. Screens that display example records are marked as demo data; verification, extraction, model analysis, explainability, and report-service operations are not simulated.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. Build and type-check with `npm run build`.

## Backend integration

Copy `.env.example` to `.env.local` and set `VITE_API_BASE_URL` only after a backend and its API contract are available. The reusable request helper lives in `src/services/api.ts`; no endpoints are assumed or called by the demo UI. Authentication should be integrated using the backend's documented session mechanism; this frontend does not store access tokens.

## Demo behavior and limitations

- The investigation and evidence records in `src/data/demo.ts` are static examples, not operational data.
- Creating an investigation or adding a selected file creates an in-memory demo record only. File bytes are never uploaded.
- The report preview is generated in the browser from demo case metadata and is clearly marked as not a forensic report.
- Cryptographic verification, feature extraction, anomaly analysis, SHAP output, server reports, immutable audit records, authentication, and role-based access require backend implementation.
- The UI currently uses in-memory navigation rather than URL-based routing.
