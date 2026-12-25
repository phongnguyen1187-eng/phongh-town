@echo off
rem Mo Van phong PhongH (18 phong ban agency-agents) — server tinh cong 3421
cd /d "%~dp0.."
echo Mo: http://localhost:3421/phongh-office/
node tools\serve.mjs
pause
