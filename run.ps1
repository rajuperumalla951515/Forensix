# Start Backend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\Transaction-Analysis-Engine\backend'; python -m uvicorn app.main:app --reload --port 8000"

# Start Frontend in a new window
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\Transaction-Analysis-Engine\frontend'; npm run dev"

Write-Host "Both Backend (http://localhost:8000) and Frontend (http://localhost:5173) are starting up!" -ForegroundColor Green
