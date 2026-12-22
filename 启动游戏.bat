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
echo 游戏地址：http://localhost:5173/
echo 若浏览器尚未显示游戏，请等待两秒后刷新。
echo 关闭本窗口即可停止游戏服务。
echo.
start "" "http://localhost:5173/"
call npm run dev -- --host 127.0.0.1 --port 5173

echo.
echo 游戏服务已停止。
pause
