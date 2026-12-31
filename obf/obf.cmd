@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo [错误] 找不到 node，请先安装 Node.js 并加入 PATH
  pause
  exit /b 1
)
node "%~dp0obf.build.js" %*
set ERR=%errorlevel%
echo.
if %ERR%==0 (echo 构建成功) else (echo 构建失败，错误码 %ERR%)
pause
exit /b %ERR%
