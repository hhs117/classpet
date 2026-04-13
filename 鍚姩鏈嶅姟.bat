@echo off
chcp 65001 >nul
title 星宠课堂 - 启动中...
color 0A

echo.
echo  ================================================
echo   🌟 星宠课堂 ClassPet — 一键启动脚本
echo  ================================================
echo.

:: Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo  ❌ 未检测到 Node.js！
    echo.
    echo  请先安装 Node.js：https://nodejs.org
    echo  下载 LTS 版本，安装完后重新运行此脚本
    echo.
    pause
    exit /b 1
)

echo  ✅ Node.js 已安装: 
node --version

:: Get script directory
set "ROOT=%~dp0"
set "BACKEND=%ROOT%backend"
set "FRONTEND=%ROOT%frontend"

:: Install backend deps if needed
if not exist "%BACKEND%\node_modules" (
    echo.
    echo  📦 首次运行，安装后端依赖（约1分钟）...
    cd /d "%BACKEND%"
    call npm install
    if %errorlevel% neq 0 (
        echo  ❌ 后端依赖安装失败！请检查网络连接
        pause
        exit /b 1
    )
    echo  ✅ 后端依赖安装完成
)

:: Install frontend deps if needed
if not exist "%FRONTEND%\node_modules" (
    echo.
    echo  📦 首次运行，安装前端依赖（约1分钟）...
    cd /d "%FRONTEND%"
    call npm install
    if %errorlevel% neq 0 (
        echo  ❌ 前端依赖安装失败！请检查网络连接
        pause
        exit /b 1
    )
    echo  ✅ 前端依赖安装完成
)

:: Create .env if not exists
if not exist "%BACKEND%\.env" (
    echo.
    echo  ⚙️  创建后端配置文件...
    copy "%BACKEND%\.env.example" "%BACKEND%\.env" >nul
    echo  ✅ 配置文件已创建
)

echo.
echo  ================================================
echo   🚀 正在启动服务...
echo  ================================================
echo.
echo  后端 API:  http://localhost:3001
echo  前端页面:  http://localhost:5173
echo.
echo  关闭此窗口将停止所有服务
echo  ================================================
echo.

:: Start backend in new window
start "星宠课堂-后端" cmd /k "cd /d "%BACKEND%" && echo 🔧 后端服务启动中... && node server.js"

:: Wait for backend to start
echo  ⏳ 等待后端启动（3秒）...
timeout /t 3 /nobreak >nul

:: Start frontend in new window
start "星宠课堂-前端" cmd /k "cd /d "%FRONTEND%" && echo 🎨 前端服务启动中... && npm run dev"

:: Wait for frontend to start
echo  ⏳ 等待前端启动（5秒）...
timeout /t 5 /nobreak >nul

:: Open browser
echo  🌐 正在打开浏览器...
start "" "http://localhost:5173"

echo.
echo  ✅ 启动完成！
echo.
echo  📌 使用说明：
echo     - 老师：访问首页点击「老师免费注册」
echo     - 学生：访问首页点击「学生加入班级」
echo.
echo  ⚠️  不要关闭「星宠课堂-后端」和「星宠课堂-前端」两个黑色窗口
echo     关闭它们会导致网站停止运行
echo.
echo  按任意键关闭此提示窗口（不影响服务运行）...
pause >nul
