# Применяет пароль ticktick_user в уже работающей БД (после смены в .env / docker-compose)
# Старый пароль по умолчанию — ticktick_user; новый — TickTickPg2026
# Из корня: powershell -File Backend\scripts\apply_db_password.ps1

$ErrorActionPreference = "Stop"
$root = Resolve-Path (Join-Path $PSScriptRoot "..\..")
Set-Location $root

$newPass = "TickTickPg2026"
$oldPass = if ($env:OLD_DB_PASSWORD) { $env:OLD_DB_PASSWORD } else { "ticktick_user" }

$dbUp = docker compose -p ticktick ps db --status running -q 2>$null
if (-not $dbUp) {
    Write-Host "Контейнер db не запущен — поднимаем..."
    docker compose -p ticktick up -d db
    foreach ($i in 1..30) {
        Start-Sleep -Seconds 2
        docker compose -p ticktick exec -T db pg_isready -U ticktick_user -d ticktick_db 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) { break }
    }
}

$alterOk = $false
foreach ($try in 1..15) {
    foreach ($pass in @($oldPass, $newPass)) {
        $env:PGPASSWORD = $pass
        docker compose -p ticktick exec -T -e PGPASSWORD=$pass db `
            psql -U ticktick_user -d ticktick_db -c "ALTER USER ticktick_user WITH PASSWORD '$newPass';" 2>$null | Out-Null
        if ($LASTEXITCODE -eq 0) { $alterOk = $true; break }
    }
    if ($alterOk) { break }
    Start-Sleep -Seconds 2
}
if (-not $alterOk) {
    Write-Error "Не удалось сменить пароль. Запусти Docker Desktop: docker compose up -d db"
}

Write-Host "Пароль PostgreSQL: $newPass"
Write-Host "pgAdmin: сервер TickTick Docker → Properties → Connection → Password = $newPass → Save → Connect"
docker compose -p ticktick restart api
Write-Host "API перезапущен."