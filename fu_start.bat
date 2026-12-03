@echo off
chcp 936 >nul
REM ������������ | ѧ�ţ�24001010929 | ʱ�䣺2026-11-30 | ��ģ�ͣ�DeepSeek-V4.1-Flash
setlocal enabledelayedexpansion
title ������̬��Ȼ���� - ��Ŀ������
cd /d "%~dp0"

echo ==================================================
echo   ������̬��Ȼ����  -  ������ 24001010929
echo ==================================================
echo.

if not exist "backend\node_modules" (
    echo [1/3] δ��⵽���������ڰ�װ������ʹ�� cnpm ...
    pushd backend
    call cnpm i
    if errorlevel 1 (
        echo cnpm ��װʧ�ܣ����� npm ��װ ...
        call npm i
    )
    popd
) else (
    echo [1/3] �����Ѱ�װ��������װ���衣
)

echo.
echo [2/3] ����˷���״̬ ...
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -Uri 'http://localhost:9929/api/stats/overview' -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if errorlevel 1 (
    echo ����������˷��񣬶˿� 9929 ...
    pushd backend
    start "fu_ecology_server" cmd /k "node app.js"
    popd
    timeout /t 3 /nobreak >nul
) else (
    echo ��˷������� 9929 �˿����С�
)

echo.
echo [3/3] ���ڴ�ǰ����ҳ ...
start "" "http://localhost:9929/index.html"
echo.
echo ������ɣ����񴰿��뱣�ֿ������رձ����ڲ���ֹͣ����
timeout /t 4 >nul
endlocal
