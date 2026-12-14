@echo off
chcp 936 >nul
REM 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
REM 一键启动：检查依赖、检查 9929 状态、以守护模式启动服务、打开首页
setlocal enabledelayedexpansion

if /i "%~1"=="serve" goto fu_serve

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
    echo 服务未运行，正在打开守护服务窗口 ...
    start "地球观测站服务" cmd /k call "%~f0" serve
    timeout /t 5 /nobreak >nul
) else (
    echo 服务已在 9929 端口运行中。
)

echo.
echo [3/3] 正在打开首页 ...
start "" "http://localhost:9929/index.html"
echo.
echo 启动完成。守护服务窗口会自动重启服务，请保持该窗口打开。
echo 关闭标题为「地球观测站服务」的窗口，才会真正停止服务。
timeout /t 6 >nul
endlocal
exit /b 0

:fu_serve
chcp 936 >nul
cd /d "%~dp0backend"
title 地球观测站服务（守护模式，关闭本窗口即停止）
echo ==================================================
echo   TERRA OBSERVATORY SERVER
echo   端口 9929 · 崩溃或退出后 3 秒自动重启
echo ==================================================
:fu_loop
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:9929/api/health' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if not errorlevel 1 (
    echo [守护] 9929 已有服务在运行，5 秒后复查 ...
    timeout /t 5 /nobreak >nul
    goto fu_loop
)
node app.js
echo.
echo [守护] 服务进程已退出（退出码 %errorlevel%），3 秒后自动重启 ...
echo [守护] 如需彻底停止，请关闭本窗口。
timeout /t 3 /nobreak >nul
goto fu_loop
