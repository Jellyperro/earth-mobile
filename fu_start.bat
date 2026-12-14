@echo off
chcp 936 >nul
REM 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-14 | 大模型：DeepSeek-V4.1-Flash
REM 一键启动：检查依赖、打开服务端窗口（直接运行 node）、打开首页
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
echo [2/3] 正在打开服务端窗口（标题：地球观测站服务端）...
start "地球观测站服务端" cmd /k call "%~f0" serve
timeout /t 6 /nobreak >nul

echo.
echo [3/3] 正在打开首页 ...
start "" "http://localhost:9929/index.html"
echo.
echo 启动完成：
echo   窗口一 本启动器，几秒后自动关闭，属正常；
echo   窗口二「地球观测站服务端」= node 服务进程，里面有接口日志，请保持打开。
timeout /t 7 >nul
endlocal
exit /b 0

:fu_serve
chcp 936 >nul
cd /d "%~dp0backend"
title 地球观测站服务端 SERV · 端口 9929
echo ==================================================
echo   TERRA OBSERVATORY SERVER
echo   端口 9929 · 这里是服务端进程本身
echo   关闭本窗口即停止服务 · 异常退出 3 秒后自动重启
echo ==================================================
echo [服务端] 正在接管 9929 端口，若存在旧服务会先停止 ...
powershell -NoProfile -Command "$p=(Get-NetTCPConnection -LocalPort 9929 -State Listen -ErrorAction SilentlyContinue).OwningProcess; if($p){ $p | Sort-Object -Unique | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue } }; exit 0"
timeout /t 2 /nobreak >nul
:fu_loop
node app.js
echo.
echo [服务端] node 进程已退出（退出码 %errorlevel%），3 秒后自动重启 ...
echo [服务端] 如需彻底停止，请关闭本窗口。
timeout /t 3 /nobreak >nul
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:9929/api/health' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if not errorlevel 1 (
    echo [服务端] 9929 已被另一个服务端窗口占用，本窗口待命，10 秒后复查 ...
    timeout /t 10 /nobreak >nul
)
goto fu_loop
