@echo off
chcp 65001
echo ========================================================
echo       🛡️ Aegis v1.0 - Cronos Hackathon Agent
echo ========================================================

:: 1. Start backend
echo [1/2] Starting Python backend...
:: Enter the backend folder -> Activate .venv -> Run run.py
start "Aegis Backend" cmd /k "cd backend && call .venv\Scripts\activate && python run.py"

:: Wait for 3 seconds to prevent port conflicts
timeout /t 3 /nobreak >nul

:: 2. Start the front-end
echo [2/2] Starting React frontend...
:: Go to the frontend/dashboard folder -> npm run dev
start "Aegis Frontend" cmd /k "cd frontend\dashboard && npm run dev"

echo.
echo ✅ All services have been started!
echo.
pause