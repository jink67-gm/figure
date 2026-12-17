@echo off
setlocal
cd /d "%~dp0"
if not exist firebase.local.json (
  echo Missing firebase.local.json - read FIREBASE.md
  goto end
)
node prepare.cjs || goto end
for /f "delims=" %%P in ('node -p "require('./firebase.local.json').projectId"') do set "PROJECT=%%P"
if not defined PROJECT goto end
echo Deploy duelGate and duelMove to %PROJECT% on the Firebase Blaze plan.
echo Existing database rules will NOT be changed. Check database.rules.json first.
choice /C YN /M "Continue"
if errorlevel 2 goto end
call npm ci --prefix functions --ignore-scripts --no-fund || goto end
call npx --yes firebase-tools@16.0.0 login || goto end
call npx --yes firebase-tools@16.0.0 deploy --project "%PROJECT%" --only functions:duelGate,functions:duelMove || goto end
echo Deployment complete. Give one code from invites.local.txt to each student.
:end
pause
