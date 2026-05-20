@echo off
echo ==========================================
echo       INICIANDO RPG SOLO AI
echo ==========================================

REM 1. Iniciar Backend
echo [1/2] Iniciando Backend (Django)...
start "RPG Backend" cmd /k ".\venv\Scripts\activate && python manage.py runserver 0.0.0.0:8000"

REM Aguardar 5 segundos para o backend subir
timeout /t 5

REM 2. Iniciar Frontend
echo [2/2] Iniciando Frontend (React)...
cd rpg-frontend
echo Instalando dependencias caso faltem...
call npm install
echo Iniciando servidor web...
start "RPG Frontend" cmd /k "npm run dev"

REM 3. Abrir Navegador
echo [3/3] Abrindo Navegador...
timeout /t 3
start http://localhost:5173

echo ==========================================
echo       JOGO INICIADO!
echo ==========================================
echo Se a janelas nao abrirem, verifique se o Node.js e Python estao instalados.
pause
