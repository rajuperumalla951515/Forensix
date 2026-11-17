@echo off
echo Starting Forensix Backend and Frontend...
start "Forensix Backend" cmd /k "cd /d "%~dp0Transaction-Analysis-Engine\backend" && python -m uvicorn app.main:app --reload --port 8000"
start "Forensix Frontend" cmd /k "cd /d "%~dp0Transaction-Analysis-Engine\frontend" && npm run dev"
echo Both services are starting!
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
