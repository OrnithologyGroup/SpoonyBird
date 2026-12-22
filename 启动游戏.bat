@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
title 小勺，一路向南 - 本地游戏服务

where node >nul 2>nul
if errorlevel 1 (
  echo [无法启动] 未检测到 Node.js。
  echo 请先安装 Node.js 22 或更高版本：https://nodejs.org/
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo 首次运行，正在安装项目依赖，请稍候……
  call npm ci
  if errorlevel 1 (
    echo.
    echo [安装失败] 请检查网络，或在此目录手动运行 npm ci。
    pause
    exit /b 1
  )
)

echo.
echo 正在启动《小勺，一路向南》……
echo 服务就绪后将自动打开浏览器，游戏地址以终端输出为准。
echo 关闭本窗口即可停止游戏服务。
echo.
call npm run dev -- --host 127.0.0.1 --port 5173 --open

echo.
echo 游戏服务已停止。
pause
