@echo off
cd /d "c:\Users\balte\Desktop\Springboot\KumbhConnect"
echo Cleaning and building backend...
call mvnw.cmd clean compile -DskipTests
echo.
echo Starting backend on port 8080...
call mvnw.cmd spring-boot:run
pause
