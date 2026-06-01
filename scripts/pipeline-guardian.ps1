# Pipeline Guardian Script
# Guardián del Pipeline - Verificación determinista post-iteración
#
# Uso: .\scripts\pipeline-guardian.ps1 [-TaskId F###]
#
# Este script DEBE ejecutarse manualmente después de cada iteración de subagente.
# Si alguna verificación falla, bloquea la tarea y transfiere al Reviewer Agent.

param(
    [string]$TaskId = "unknown"
)

$ErrorActionPreference = "Stop"
$StartTime = Get-Date

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  PIPELINE GUARDIAN - Verificación" -ForegroundColor Cyan
Write-Host "  Tarea: $TaskId" -ForegroundColor Cyan
Write-Host "  Fecha: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$AllChecksPassed = $true
$FailedChecks = @()

# ========================================
# VERIFICACIÓN 1: Linter y Tipado
# ========================================
Write-Host "[1/3] Verificando TypeScript y tipos..." -ForegroundColor Yellow

try {
    $TypeCheckOutput = npx nuxi typecheck 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✅ TypeScript typecheck: PASSED" -ForegroundColor Green
    } else {
        Write-Host "  ❌ TypeScript typecheck: FAILED" -ForegroundColor Red
        Write-Host $TypeCheckOutput -ForegroundColor Red
        $AllChecksPassed = $false
        $FailedChecks += "TypeScript typecheck failed"
    }
} catch {
    Write-Host "  ❌ TypeScript typecheck: ERROR" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
    $AllChecksPassed = $false
    $FailedChecks += "TypeScript typecheck error: $_"
}

Write-Host ""

# ========================================
# VERIFICACIÓN 2: Compilación Local
# ========================================
Write-Host "[2/3] Verificando compilación (build)..." -ForegroundColor Yellow

try {
    $BuildOutput = npx nuxt build 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "  ✅ Nuxt build: PASSED" -ForegroundColor Green
    } else {
        Write-Host "  ❌ Nuxt build: FAILED" -ForegroundColor Red
        Write-Host $BuildOutput -ForegroundColor Red
        $AllChecksPassed = $false
        $FailedChecks += "Nuxt build failed"
    }
} catch {
    Write-Host "  ❌ Nuxt build: ERROR" -ForegroundColor Red
    Write-Host "  Error: $_" -ForegroundColor Red
    $AllChecksPassed = $false
    $FailedChecks += "Nuxt build error: $_"
}

Write-Host ""

# ========================================
# VERIFICACIÓN 3: VPS Connectivity Check
# ========================================
Write-Host "[3/3] Verificando conectividad con Backend API..." -ForegroundColor Yellow

$ApiBaseUrl = "http://165.245.148.89:3001"

try {
    $Response = Invoke-WebRequest -Uri "$ApiBaseUrl/api/health" -Method GET -TimeoutSec 10 -ErrorAction Stop
    
    if ($Response.StatusCode -eq 200) {
        Write-Host "  ✅ Backend API connectivity: PASSED" -ForegroundColor Green
        Write-Host "  Status: $($Response.StatusCode)" -ForegroundColor Green
    } else {
        Write-Host "  ⚠️  Backend API connectivity: WARNING" -ForegroundColor Yellow
        Write-Host "  Status: $($Response.StatusCode)" -ForegroundColor Yellow
    }
} catch {
    Write-Host "  ❌ Backend API connectivity: FAILED" -ForegroundColor Red
    Write-Host "  Error: No se pudo conectar a $ApiBaseUrl" -ForegroundColor Red
    Write-Host "  Detalle: $_" -ForegroundColor Red
    $AllChecksPassed = $false
    $FailedChecks += "Backend API connectivity failed"
}

Write-Host ""

# ========================================
# RESULTADO FINAL
# ========================================
$EndTime = Get-Date
$Duration = $EndTime - $StartTime

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  RESULTADO FINAL" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

if ($AllChecksPassed) {
    Write-Host "✅ TODAS LAS VERIFICACIONES PASARON" -ForegroundColor Green
    Write-Host "   Duración: $([math]::Round($Duration.TotalSeconds, 2)) segundos" -ForegroundColor Green
    Write-Host ""
    Write-Host "La tarea $TaskId puede avanzar a revisión." -ForegroundColor Green
    Write-Host ""
    
    # Actualizar feature_list.json (marcar como 'review')
    Write-Host "Actualizando feature_list.json..." -ForegroundColor Yellow
    $FeatureListPath = Join-Path $PSScriptRoot "..\feature_list.json"
    if (Test-Path $FeatureListPath) {
        $FeatureList = Get-Content $FeatureListPath -Raw | ConvertFrom-Json
        $Feature = $FeatureList.features | Where-Object { $_.id -eq $TaskId }
        if ($Feature) {
            $Feature.status = "review"
            $FeatureList | ConvertTo-Json -Depth 10 | Set-Content $FeatureListPath
            Write-Host "  ✅ Tarea $TaskId marcada como 'review'" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  Tarea $TaskId no encontrada en feature_list.json" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  ⚠️  feature_list.json no encontrado" -ForegroundColor Yellow
    }
    
    Write-Host ""
    Write-Host "Próximos pasos:" -ForegroundColor Cyan
    Write-Host "  1. El Reviewer Agent revisará el código" -ForegroundColor White
    Write-Host "  2. Si aprueba, el Leader marcará como 'completed'" -ForegroundColor White
    Write-Host "  3. Hacer commit en rama dedicada:" -ForegroundColor White
    Write-Host "     git checkout -b feat/$TaskId-descripcion" -ForegroundColor Gray
    Write-Host "     git add ." -ForegroundColor Gray
    Write-Host "     git commit -m 'feat(scope): descripcion [$TaskId]'" -ForegroundColor Gray
    Write-Host ""
    
    exit 0
} else {
    Write-Host "❌ VERIFICACIONES FALLARON" -ForegroundColor Red
    Write-Host "   Duración: $([math]::Round($Duration.TotalSeconds, 2)) segundos" -ForegroundColor Red
    Write-Host ""
    Write-Host "Checks fallidos:" -ForegroundColor Red
    foreach ($Check in $FailedChecks) {
        Write-Host "  - $Check" -ForegroundColor Red
    }
    Write-Host ""
    
    # Actualizar feature_list.json (marcar como 'blocked')
    Write-Host "Actualizando feature_list.json..." -ForegroundColor Yellow
    $FeatureListPath = Join-Path $PSScriptRoot "..\feature_list.json"
    if (Test-Path $FeatureListPath) {
        $FeatureList = Get-Content $FeatureListPath -Raw | ConvertFrom-Json
        $Feature = $FeatureList.features | Where-Object { $_.id -eq $TaskId }
        if ($Feature) {
            $Feature.status = "blocked"
            $FeatureList | ConvertTo-Json -Depth 10 | Set-Content $FeatureListPath
            Write-Host "  ❌ Tarea $TaskId marcada como 'blocked'" -ForegroundColor Red
        } else {
            Write-Host "  ⚠️  Tarea $TaskId no encontrada en feature_list.json" -ForegroundColor Yellow
        }
    } else {
        Write-Host "  ⚠️  feature_list.json no encontrado" -ForegroundColor Yellow
    }
    
    Write-Host ""
    Write-Host "🔒 PIPELINE BLOQUEADO" -ForegroundColor Red
    Write-Host ""
    Write-Host "Acciones requeridas:" -ForegroundColor Yellow
    Write-Host "  1. El subagente responsable debe corregir los errores" -ForegroundColor White
    Write-Host "  2. El Reviewer Agent analizará los logs de error" -ForegroundColor White
    Write-Host "  3. Tras corrección, re-ejecutar este script" -ForegroundColor White
    Write-Host ""
    Write-Host "Logs de error transferidos a review.md" -ForegroundColor Yellow
    Write-Host ""
    
    # Añadir logs a review.md
    $ReviewPath = Join-Path $PSScriptRoot "..\review.md"
    $Timestamp = Get-Date -Format "yyyy-MM-dd HH:mm"
    $ReviewEntry = @"

## [$Timestamp] - Tarea $TaskId - PIPELINE GUARDIAN FAILURE

### Resumen
- **Subagente**: Desconocido (determinar desde progress/current.md)
- **Verificación**: Pipeline Guardian Script
- **Veredicto**: ❌ BLOQUEADO

### Observaciones

#### 🔴 CRITICAL (Bloqueante)
"@
    
    foreach ($Check in $FailedChecks) {
        $ReviewEntry += "`n- **Check**: $Check"
        $ReviewEntry += "`n- **Impacto**: Pipeline bloqueado, tarea no puede avanzar"
        $ReviewEntry += "`n- **Acción requerida**: Corregir error y re-ejecutar pipeline guardian"
        $ReviewEntry += "`n"
    }
    
    Add-Content -Path $ReviewPath -Value $ReviewEntry
    
    exit 1
}
