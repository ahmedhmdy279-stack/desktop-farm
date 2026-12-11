# ============================================================
#  مثبّت مزرعة الديسكتوب 🐔
#  الاستخدام:
#    كليك يمين على الملف -> Run with PowerShell
#    أو:  powershell -ExecutionPolicy Bypass -File install.ps1
#  من غير أسئلة (Claude Code بيستخدمها بعد ما يكتب farm.config.json):
#    powershell -ExecutionPolicy Bypass -File install.ps1 -Silent
# ============================================================
param(
  [switch]$Silent,
  [string]$InstallDir = (Join-Path $HOME 'DesktopFarm'),
  [switch]$NoLaunch,
  [switch]$NoDesktopShortcuts
)
$ErrorActionPreference = 'Stop'
$Src = $PSScriptRoot
$App = Join-Path $InstallDir 'app'

function Say($msg, $color = 'Green') { Write-Host $msg -ForegroundColor $color }
function Ask($q, $default) {
  $a = Read-Host "$q [$default]"
  if ([string]::IsNullOrWhiteSpace($a)) { return $default } else { return $a.Trim() }
}
function AskYes($q, $default = $true) {
  $d = if ($default) { 'Y' } else { 'N' }
  $a = Read-Host "$q (Y/N) [$d]"
  if ([string]::IsNullOrWhiteSpace($a)) { return $default }
  return $a.Trim().ToUpper().StartsWith('Y') -or $a.Trim().StartsWith('ا') -or $a.Trim().StartsWith('ن')
}

Say ''
Say '  🐔  مثبّت مزرعة الديسكتوب  🐔' 'Yellow'
Say ''

# ---------- 1) Node.js ----------
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Say 'Node.js مش متسطب — هحاول أسطبه بـ winget...' 'Yellow'
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    winget install -e --id OpenJS.NodeJS.LTS --accept-source-agreements --accept-package-agreements
    $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User')
  }
  if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Say 'سطّب Node.js من https://nodejs.org (نسخة LTS) وبعدين شغّل المثبّت تاني.' 'Red'
    exit 1
  }
}

# ---------- 2) الإعدادات ----------
$cfgPath = Join-Path $Src 'farm.config.json'
if (-not (Test-Path $cfgPath)) {
  if ($Silent) {
    Copy-Item (Join-Path $Src 'farm.config.example.json') $cfgPath
  } else {
    Say 'شوية أسئلة صغيرة عشان نجهز مزرعتك:' 'Cyan'
    $owner = Ask 'اسمك إيه؟' 'محمود'
    $farm  = Ask 'اسم المزرعة (هيتكتب على اليافطة الكبيرة)' "مزرعة $owner"
    $call  = Ask 'المزرعة تناديك إزاي في الرسايل؟' "يا $owner"
    $slogan = Ask 'الشعار تحت الاسم' 'خطة التقاعد — بعد ما الـ AI يستبدلنا 🤖🐔'
    $wall  = AskYes 'تحب خلفية الجهاز تبقى المزرعة؟'
    $boot  = AskYes 'تشتغل لوحدها مع الويندوز؟'
    $cfg = Get-Content (Join-Path $Src 'farm.config.example.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    $cfg.farmName = $farm; $cfg.ownerName = $owner; $cfg.ownerCall = $call; $cfg.slogan = $slogan
    $cfg.wallpaper = [bool]$wall; $cfg.startWithWindows = [bool]$boot
    [IO.File]::WriteAllText($cfgPath, ($cfg | ConvertTo-Json -Depth 5), (New-Object Text.UTF8Encoding $false))
  }
}
$cfg = Get-Content $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
Say "المزرعة: $($cfg.farmName)"

# ---------- 3) نسخ البرنامج ----------
Say "بنسطب في: $App"
# لو المزرعة شغالة من نسخة قديمة نقفلها الأول
Get-Process electron -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "$App*" } | Stop-Process -Force -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force $App | Out-Null
$files = 'main.js','preload.js','game.js','wallpaper.js','wallpaper.html','config.js','index.html','style.css',
         'icon.png','icon-big.png','farm.ico','package.json','farm.config.json','farm.config.example.json','uninstall.ps1','README.md'
foreach ($f in $files) { if (Test-Path (Join-Path $Src $f)) { Copy-Item (Join-Path $Src $f) $App -Force } }

# ---------- 4) Electron ----------
$exe = Join-Path $App 'node_modules\electron\dist\electron.exe'
if (-not (Test-Path $exe) -and (Test-Path (Join-Path $Src 'node_modules\electron\dist\electron.exe'))) {
  Say 'بننسخ Electron...'
  robocopy (Join-Path $Src 'node_modules') (Join-Path $App 'node_modules') /E /NFL /NDL /NJH /NJS /NP | Out-Null
}
if (-not (Test-Path $exe)) {
  Say 'بنحمّل Electron (أول مرة بس، حوالي 100 ميجا)...'
  Push-Location $App
  try { npm install --no-audit --no-fund --loglevel=error | Out-Host } finally { Pop-Location }
  if (-not (Test-Path $exe)) { node (Join-Path $App 'node_modules\electron\install.js') }
  if (-not (Test-Path $exe)) {
    # حل احتياطي: نفك الملف المتحمّل من الكاش بإيدينا
    $ver = (Get-Content (Join-Path $App 'node_modules\electron\package.json') -Raw | ConvertFrom-Json).version
    $zip = Get-ChildItem "$env:LOCALAPPDATA\electron\Cache" -Recurse -Filter "electron-v$ver-win32-x64.zip" -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($zip) {
      Expand-Archive $zip.FullName (Join-Path $App 'node_modules\electron\dist') -Force
      Set-Content -NoNewline -Encoding ascii (Join-Path $App 'node_modules\electron\path.txt') 'electron.exe'
    }
  }
  if (-not (Test-Path $exe)) { Say 'Electron ما اتسطبش. جرب تشغل المثبّت تاني وانت متوصل بالنت.' 'Red'; exit 1 }
}

# ---------- 5) اختصارات ----------
$ws = New-Object -ComObject WScript.Shell
function MakeLnk($path, $argsExtra, $desc) {
  # WScript ما بيعرفش يحفظ بأسماء عربي — نحفظ باسم إنجليزي مؤقت وبعدين نغير الاسم
  $tmp = Join-Path (Split-Path $path) ("farm-tmp-" + [guid]::NewGuid().ToString('N').Substring(0, 8) + '.lnk')
  $l = $ws.CreateShortcut($tmp)
  $l.TargetPath = $exe
  $l.Arguments = "`"$App`" $argsExtra".Trim()
  $l.WorkingDirectory = $App
  $l.IconLocation = (Join-Path $App 'farm.ico') + ',0'
  $l.Save()
  Move-Item -LiteralPath $tmp -Destination $path -Force
}
$desk = [Environment]::GetFolderPath('Desktop')
$mainLnk = Join-Path $desk "$($cfg.farmName).lnk"
if (-not $NoDesktopShortcuts) {
  MakeLnk $mainLnk '' $cfg.farmName
  MakeLnk (Join-Path $desk 'إخفاء - إظهار المزرعة.lnk') '--toggle' 'يخفي المزرعة أو يظهرها (Ctrl+Alt+H)'
  MakeLnk (Join-Path $desk 'قفل المزرعة.lnk') '--quit' 'يقفل المزرعة خالص (الحفظ مش بيضيع)'
}
# اختصار قايمة ابدأ البرنامج بيعمله بنفسه (بالـ AppUserModelId اللي الإشعارات محتاجاه)

Say ''
Say "✅ اتسطبت! «$($cfg.farmName)»" 'Yellow'
Say '   Ctrl+Alt+H  إخفاء/إظهار     Ctrl+Alt+F  هاتها قدام'
Say '   أيقونة الفرخة جنب الساعة فيها كل الإعدادات'
Say ''

# ---------- 6) تشغيل ----------
# بنشغلها عن طريق explorer عشان تشتغل كبرنامج عادي للمستخدم
if (-not $NoLaunch) { Start-Process explorer.exe -ArgumentList "`"$mainLnk`"" }
