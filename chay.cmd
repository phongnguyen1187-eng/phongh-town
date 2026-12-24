@echo off
chcp 65001 > nul
cd /d "%~dp0"
echo ============================================
echo   PHONGH TOWN - dang chay
echo   Mo trinh duyet tai: http://localhost:3421/
echo   Nhan Ctrl+C de tat.
echo ============================================
node tools\serve.mjs
pause
