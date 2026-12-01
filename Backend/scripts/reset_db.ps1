# Бэкап ticktick_db → удаление volume → новая БД (schema + Alembic через контейнер api)
# Из корня проекта: powershell -File Backend\scripts\reset_db.ps1
# Без бэкапа (БД уже остановлена): powershell -File Backend\scripts\reset_db.ps1 -SkipBackup

param(
    [switch]$SkipBackup
)

$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
Set-Location $root

$backupDir = Join-Path $root "Backend\backups"
New-Item -ItemType Directory -Force -Path $backupDir | Out-Null

$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
$backupFile = Join-Path $backupDir "ticktick_db_$stamp.sql"

$dbUp = $false
try {
    $status = docker compose -p ticktick ps db --format json 2>$null | ConvertFrom-Json
    if ($status -and $status.State -eq "running") { $dbUp = $true }
} catch {
    $dbUp = $false
}

if ($dbUp -and -not $SkipBackup) {
    Write-Host "Сохраняем старую БД: $backupFile"
    docker compose -p ticktick exec -T db pg_dump `
        -U ticktick_user `
        -d ticktick_db `
        --clean --if-exists --no-owner --no-acl `
        | Set-Content -Path $backupFile -Encoding utf8
    $sizeKb = [math]::Round((Get-Item $backupFile).Length / 1kb, 1)
    Write-Host "Готово ($sizeKb KB)"
} elseif (-not $SkipBackup) {
    Write-Warning "Контейнер db не запущен — бэкап не создан. Для пустого сброса: -SkipBackup"
}

Write-Host "Останавливаем контейнеры и удаляем volume pgdata (старая БД удаляется)..."
docker compose -p ticktick down -v

Write-Host "Поднимаем db и api (schema из ticktick_schema.sql + alembic upgrade head)..."
docker compose -p ticktick up -d --build db api

Write-Host "Ждём PostgreSQL..."
$ok = $false
foreach ($i in 1..30) {
    Start-Sleep -Seconds 2
    docker compose -p ticktick exec -T db pg_isready -U ticktick_user -d ticktick_db 2>$null | Out-Null
    if ($LASTEXITCODE -eq 0) { $ok = $true; break }
}
if (-not $ok) {
    Write-Error "PostgreSQL не поднялся. Смотри: docker compose -p ticktick logs db"
}

Write-Host "Таблицы в новой ticktick_db:"
docker compose -p ticktick exec -T db psql -U ticktick_user -d ticktick_db -c "\dt"

Write-Host ""
Write-Host "Новая БД готова. API: http://localhost:8000/docs"
if (Test-Path $backupFile) {
    Write-Host "Бэкап старой БД: $backupFile"
}