@echo off
rem Mo AGENT HQ (Van phong AI agent 3D) — server cong 4317
cd /d "%~dp0.."
echo Sau khi thay dong nay, mo: http://localhost:4317/van-phong-ai/
node van-phong-ai\server.mjs
pause
