@echo off
chcp 65001 >nul
title 24005240119-吕墨涵 - 后端服务（端口 9119）
cd /d "%~dp0backend"

if not exist node_modules (
    echo [信息] 未检测到依赖，正在安装...
    call cnpm i
    if errorlevel 1 (
        echo [信息] cnpm 安装失败，改用 npm 安装...
        call npm i
    )
)

echo [信息] 启动后端服务：http://localhost:9119
start "" http://localhost:9119
node app.js
echo.
echo [信息] 服务已停止，按任意键关闭窗口。
pause >nul
