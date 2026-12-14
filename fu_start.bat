@echo off
chcp 936 >nul
REM 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-13 | 大模型：DeepSeek-V4.1-Flash
REM 一键启动：检查依赖、检查 9929 服务状态、打开首页
setlocal enabledelayedexpansion
title 地球观测站 TERRA OBSERVATORY - 项目启动器
cd /d "%~dp0"

echo ==================================================
echo   地球观测站 TERRA OBSERVATORY - 学号 24001010929
echo ==================================================
echo.

if not exist "backend\node_modules" (
    echo [1/3] 未检测到后端依赖，正在安装（优先 cnpm）...
    pushd backend
    call cnpm i
    if errorlevel 1 (
        echo cnpm 安装失败，改用 npm 安装 ...
        call npm i
    )
    popd
) else (
    echo [1/3] 后端依赖已安装，跳过安装步骤。
)

echo.
echo [2/3] 检查服务运行状态 ...
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:9929/api/health' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 (
    echo 服务未运行，正在 9929 端口启动 ...
    pushd backend
    start "地球观测站服务" cmd /k "node app.js"
    popd
    timeout /t 4 /nobreak >nul
) else (
    echo 服务已在 9929 端口运行中。
)

echo.
echo [3/3] 正在打开首页 ...
start "" "http://localhost:9929/index.html"
echo.
echo 启动完成，服务窗口请保持打开，关闭窗口即停止服务。
timeout /t 4 >nul
endlocal
