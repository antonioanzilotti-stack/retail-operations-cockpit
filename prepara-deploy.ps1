$ErrorActionPreference = "Stop"

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$WebRoot = Join-Path $ProjectRoot "04_Prototipo_Web"

$RequiredFiles = @(
  "index.html",
  "styles.css",
  "app.js",
  "data-demo.js",
  "manifest.webmanifest",
  "service-worker.js"
)

$RequiredAssets = @(
  "assets",
  "assets/tamoil-logo-transparent.png",
  "assets/app-icon-192.png",
  "assets/app-icon-512.png",
  "assets/apple-touch-icon.png"
)

$Found = New-Object System.Collections.Generic.List[string]
$Missing = New-Object System.Collections.Generic.List[string]

Write-Host ""
Write-Host "Retail Operations Cockpit - controllo deploy" -ForegroundColor Cyan
Write-Host "Cartella progetto: $ProjectRoot"
Write-Host "Cartella web:      $WebRoot"
Write-Host ""

if (-not (Test-Path -LiteralPath $WebRoot -PathType Container)) {
  $Missing.Add("04_Prototipo_Web/")
} else {
  foreach ($file in $RequiredFiles) {
    $path = Join-Path $WebRoot $file
    if (Test-Path -LiteralPath $path -PathType Leaf) {
      $Found.Add("04_Prototipo_Web/$file")
    } else {
      $Missing.Add("04_Prototipo_Web/$file")
    }
  }

  foreach ($asset in $RequiredAssets) {
    $path = Join-Path $WebRoot $asset
    if (Test-Path -LiteralPath $path) {
      $Found.Add("04_Prototipo_Web/$asset")
    } else {
      $Missing.Add("04_Prototipo_Web/$asset")
    }
  }
}

Write-Host "File trovati:" -ForegroundColor Green
if ($Found.Count -eq 0) {
  Write-Host "  Nessun file essenziale trovato."
} else {
  $Found | ForEach-Object { Write-Host "  OK  $_" }
}

Write-Host ""
Write-Host "File mancanti:" -ForegroundColor Yellow
if ($Missing.Count -eq 0) {
  Write-Host "  Nessun file mancante."
} else {
  $Missing | ForEach-Object { Write-Host "  KO  $_" }
}

Write-Host ""
if ($Missing.Count -eq 0) {
  Write-Host "Esito: dashboard pronta per GitHub + Cloudflare Pages." -ForegroundColor Green
} else {
  Write-Host "Esito: completare i file mancanti prima del deploy." -ForegroundColor Red
}

Write-Host ""
Write-Host "Prossimi passaggi:"
Write-Host "  1. Crea un repository GitHub."
Write-Host "  2. Carica l'intera cartella Progetto_Dashboard_Lavoro."
Write-Host "  3. In Cloudflare Pages scegli Connect to Git."
Write-Host "  4. Usa queste impostazioni:"
Write-Host "     Framework preset: None"
Write-Host "     Build command: lasciare vuoto"
Write-Host "     Build output directory: 04_Prototipo_Web"
Write-Host "     Root directory: lasciare vuoto"
Write-Host "  5. Avvia il deploy e usa il link HTTPS generato."
Write-Host ""

if ($Missing.Count -gt 0) {
  exit 1
}
