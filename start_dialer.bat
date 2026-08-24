@echo off
title Call Centre Dialer Admin Portal
echo ====================================================
echo Starting Call Centre Dialer - Admin Portal v2.4
echo ====================================================
echo.

if not exist node_modules (
    echo Installing dependencies, please wait...
    npm install
)

echo.
echo Starting application server...
echo.
npm run dev
pause
