# Forensix

The frontend is a digital evidence investigation workstation built with React, TypeScript, and Vite. Its current screens use clearly marked demo records; evidence upload, cryptographic verification, analysis, explainability, reports, audit, and authentication APIs are not connected.

The existing FastAPI transaction-analysis backend is retained separately and is not compatible with this frontend's workflow.

## Project Structure

- [`Transaction-Analysis-Engine/`](./Transaction-Analysis-Engine)
  - [`frontend/`](./Transaction-Analysis-Engine/frontend): Digital evidence investigation workstation
  - [`backend/`](./Transaction-Analysis-Engine/backend): Existing transaction-analysis API, not connected to the frontend

## Quick Start

### One-Click Start

- **PowerShell**: `.\run.ps1`
- **Command Prompt / Double Click**: `run.bat`

The runner starts the retained backend and frontend, but the frontend currently operates in demo mode and does not call the transaction-analysis API.

### Manual Start

#### 1. Backend

```powershell
cd Transaction-Analysis-Engine/backend
py -m pip install -r requirements.txt
py -m scripts.seed_data
python -m uvicorn app.main:app --reload --port 8000
```

#### 2. Frontend

```powershell
cd Transaction-Analysis-Engine/frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`. Backend runs independently on `http://localhost:8000`; no integration between them is currently implemented.

