@echo off
echo ========================================
echo    UdharBook - Windows Setup Script
echo ========================================
echo.

echo [1/4] Backend dependencies install ho rahi hain...
cd backend
call npm install
cd ..

echo [2/4] Frontend dependencies install ho rahi hain...
cd frontend
call npm install
cd ..

echo.
echo ========================================
echo  ✅ Setup complete!
echo ========================================
echo.
echo Ab do alag terminals mein ye commands chalayein:
echo.
echo  Terminal 1 (Backend):
echo    cd backend
echo    npm run dev
echo.
echo  Terminal 2 (Frontend):
echo    cd frontend
echo    npm run dev
echo.
echo  Browser: http://localhost:5173
echo ========================================
pause
