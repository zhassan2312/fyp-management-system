# PowerShell script to start PostgreSQL database for FYP Management System
# Make sure Docker Desktop is running before executing this script

Write-Host "Starting PostgreSQL database for FYP Management System..." -ForegroundColor Green

# Check if container already exists
$existingContainer = docker ps -a --filter "name=fyp-postgres" --format "{{.Names}}"

if ($existingContainer) {
    Write-Host "Container 'fyp-postgres' already exists. Starting it..." -ForegroundColor Yellow
    docker start fyp-postgres
} else {
    Write-Host "Creating new PostgreSQL container..." -ForegroundColor Yellow
    docker run --name fyp-postgres `
        -e POSTGRES_PASSWORD=password `
        -e POSTGRES_DB=fyp-management-system `
        -e POSTGRES_USER=postgres `
        -p 5432:5432 `
        -d postgres:15
}

# Wait a moment for the database to start
Start-Sleep -Seconds 3

# Check if container is running
$runningContainer = docker ps --filter "name=fyp-postgres" --format "{{.Names}}"

if ($runningContainer) {
    Write-Host "✅ PostgreSQL database is running!" -ForegroundColor Green
    Write-Host "Database URL: postgresql://postgres:password@localhost:5432/fyp-management-system" -ForegroundColor Cyan
    Write-Host "You can now run: npx prisma db push" -ForegroundColor Cyan
} else {
    Write-Host "❌ Failed to start PostgreSQL database" -ForegroundColor Red
    Write-Host "Make sure Docker Desktop is running and try again" -ForegroundColor Red
}
