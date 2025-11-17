@echo off
ECHO.
ECHO --- 1. Creating Production Build (React) ---
cd client
call npm run build
IF %ERRORLEVEL% NEQ 0 (
    ECHO Error: React build failed. Exiting.
    EXIT /B 1
)
cd ..
ECHO.

ECHO --- 2. Starting Node.js Backend with PM2 ---
cd server
ECHO Attempting to restart PM2 process...
call pm2 restart mern-logger-api
ECHO If restart failed, starting fresh...
call pm2 start server.js --name mern-logger-api --max-memory-restart 500M

IF %ERRORLEVEL% NEQ 0 (
    ECHO Warning: PM2 process could not start or is already running. Continuing...
)
cd ..
ECHO.



ECHO --- 3. Starting NGINX Web Server and Reloading Configuration ---
set NGINX_PATH=C:\nginx
IF NOT EXIST "%NGINX_PATH%\nginx.exe" (
    ECHO Error: NGINX not found at %NGINX_PATH%. Please check the path. Exiting.
    EXIT /B 1
)

ECHO Starting NGINX with explicit prefix...
REM **Use -p parameter to tell NGINX where its home directory (conf/logs) is**
start "" "%NGINX_PATH%\nginx.exe" -p "%NGINX_PATH%"

ECHO Giving NGINX a moment to start...
timeout /t 3 /nobreak >nul

ECHO Reloading NGINX configuration...
"%NGINX_PATH%\nginx.exe" -s reload -p "%NGINX_PATH%"
ECHO.


ECHO ===================================================
ECHO 🎉 DEPLOYMENT COMPLETE!
ECHO Application is running at http://localhost/
ECHO Press any key to continue...
ECHO ===================================================
pause >nul

ECHO.
ECHO --- 4. SHUTDOWN PROCESS (Cleanup) ---
ECHO Stopping NGINX...
"%NGINX_PATH%\nginx.exe" -s stop -p "%NGINX_PATH%"
ECHO Stopping PM2 Backend...
call pm2 stop mern-logger-api
ECHO Cleanup finished.
ECHO.

pause