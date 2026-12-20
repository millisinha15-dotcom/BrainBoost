@echo off
echo ====================================================
echo  BrainBoost - Full Setup (Backend + Frontend + Seed)
echo ====================================================
echo.

echo [1/3] Installing Backend Dependencies...
cd server
call npm install
echo.

echo [2/3] Seeding Questions into MongoDB...
node seedQuestions.js
echo.

echo [3/3] Installing Frontend Dependencies...
cd ..\client
call npm install
echo.

echo ====================================================
echo  Setup Completed Successfully!
echo  To run the project:
echo    1. Double-click "start_backend.bat"
echo    2. Double-click "start_frontend.bat"
echo ====================================================
pause
