# Bank Management System - Runner Script

# Set local tools path
$LocalMvn = "$PSScriptRoot\.tools\maven\bin\mvn.cmd"
$LocalJava = "$PSScriptRoot\.tools\jdk-17\bin\java.exe"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  Bank Management System Runner Script   " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Start the Backend (Spring Boot) in a new window
Write-Host "[1/2] Starting backend (Spring Boot) on port 8080..." -ForegroundColor Yellow
$BackendDir = "$PSScriptRoot\backend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME = '$PSScriptRoot\.tools\jdk-17'; cd '$BackendDir'; & '$LocalMvn' spring-boot:run '-Dspring-boot.run.profiles=demo'" -WindowStyle Normal

# 2. Start the Frontend (Vite) in a new window
Write-Host "[2/2] Starting frontend (Vite React) on port 5173..." -ForegroundColor Yellow
$FrontendDir = "$PSScriptRoot\frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$FrontendDir'; npm run dev" -WindowStyle Normal

Write-Host "-----------------------------------------" -ForegroundColor Green
Write-Host "Both frontend and backend are starting up!" -ForegroundColor Green
Write-Host "Backend API: http://localhost:8080/api" -ForegroundColor Green
Write-Host "Frontend Web UI: http://localhost:5173" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
