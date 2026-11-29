$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$lockPath = Join-Path $repoRoot '.git\ma-giau-lac-autopush.lock'
$logPath = Join-Path $repoRoot '.git\ma-giau-lac-autopush.log'
$lockHandle = $null

function Write-RunLog([string]$message) {
  Add-Content -LiteralPath $logPath -Value "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $message"
}

try {
  $lockHandle = [System.IO.File]::Open($lockPath, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
} catch [System.IO.IOException] {
  exit 0
}

try {
  Set-Location $repoRoot
  if ((Test-Path (Join-Path $repoRoot '.git\MERGE_HEAD')) -or (Test-Path (Join-Path $repoRoot '.git\rebase-merge'))) {
    Write-RunLog 'Skipped: Git merge or rebase is in progress.'
    exit 0
  }

  $paths = @(
    '.gitignore', 'index.html', 'package.json', 'package-lock.json', 'vite.config.ts',
    'electron', 'build', 'public', 'scripts/verify-windows.mjs', 'scripts/verify-ma-giau-lac-win.mjs',
    'src/ma-giau-lac', 'src/uncle-bay', 'tests',
    'playwright.ma-giau-lac.config.ts', 'playwright.uncle-bay.config.ts',
    'vitest.ma-giau-lac.config.ts', 'vitest.uncle-bay.config.ts',
    'tsconfig.ma-giau-lac.json', 'tsconfig.uncle-bay.json',
    'README.md', 'AGENTS.md', 'TEAM.md', 'agents.json',
    'docs/superpowers/specs/2026-11-29-ma-giau-lac-design.md',
    'docs/superpowers/plans/2026-11-29-ma-giau-lac.md',
    'docs/reviews/ma-giau-lac', 'docs/qa/ma-giau-lac', 'docs/chapters',
    'docs/MASTER_SPEC.md', 'docs/CHAPTER_SPEC_V2.md', 'docs/IMPLEMENTATION-V2.md',
    'docs/uncle-bay'
  )
  & git add -A -- $paths
  if ($LASTEXITCODE -ne 0) { throw 'git add failed.' }

  & git diff --cached --quiet
  if ($LASTEXITCODE -eq 0) {
    Write-RunLog 'No MA GIẤU checkpoint changes.'
    exit 0
  }
  if ($LASTEXITCODE -gt 1) { throw 'Could not inspect staged changes.' }

  $stamp = Get-Date -Format 'yyyy-MM-dd HH:mm'
  & git commit -m "chore: MA GIẤU autosave checkpoint $stamp"
  if ($LASTEXITCODE -ne 0) { throw 'git commit failed.' }
  & git push origin main
  if ($LASTEXITCODE -ne 0) { throw 'git push failed.' }
  Write-RunLog "Committed and pushed MA GIẤU checkpoint $stamp."
} catch {
  Write-RunLog "ERROR: $($_.Exception.Message)"
  exit 1
} finally {
  if ($lockHandle) { $lockHandle.Dispose() }
  Remove-Item -LiteralPath $lockPath -Force -ErrorAction SilentlyContinue
}
