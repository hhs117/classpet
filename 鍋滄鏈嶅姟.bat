@echo off
chcp 65001 >nul
title 停止星宠课堂

echo.
echo  正在停止星宠课堂服务...
echo.

:: Kill processes on port 3001 (backend)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3001" ^| findstr "LISTENING"') do (
    echo  停止后端服务 (PID: %%a)
    taskkill /PID %%a /F >nul 2>&1
)

:: Kill processes on port 5173 (frontend)
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5173" ^| findstr "LISTENING"') do (
    echo  停止前端服务 (PID: %%a)
    taskkill /PID %%a /F >nul 2>&1
)

:: Also close the named windows
taskkill /FI "WINDOWTITLE eq 星宠课堂-后端" /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq 星宠课堂-前端" /F >nul 2>&1

echo  ✅ 服务已停止
echo.
timeout /t 2 /nobreak >nul
