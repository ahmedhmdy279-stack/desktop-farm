# إزالة مزرعة الديسكتوب — بيرجع الخلفية الأصلية ويشيل الاختصارات
# حفظ اللعبة بيفضل في Pictures\Desktop Farm إلا لو استخدمت -RemoveSave
param([string]$InstallDir = (Join-Path $HOME 'DesktopFarm'), [switch]$RemoveSave)
$App = Join-Path $InstallDir 'app'
$Data = Join-Path $HOME 'Pictures\Desktop Farm'

Get-Process electron -ErrorAction SilentlyContinue | Where-Object { $_.Path -like "$App*" } | Stop-Process -Force -ErrorAction SilentlyContinue

# رجّع الخلفية الأصلية
$settings = Join-Path $Data 'settings.json'
if (Test-Path $settings) {
  $o = (Get-Content $settings -Raw -Encoding UTF8 | ConvertFrom-Json).original
  $file = if ($o.path -and (Test-Path $o.path)) { $o.path } else { $o.copy }
  if ($file) {
    Add-Type -TypeDefinition 'using System.Runtime.InteropServices; public class FarmWP2 { [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int SystemParametersInfo(int a, int b, string c, int d); }'
    if ($o.style) { Set-ItemProperty 'HKCU:\Control Panel\Desktop' -Name WallpaperStyle -Value $o.style }
    [FarmWP2]::SystemParametersInfo(20, 0, $file, 3) | Out-Null
    Write-Host 'رجعنا الخلفية الأصلية'
  }
}

# شيل التشغيل مع الويندوز
$run = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
(Get-ItemProperty $run).PSObject.Properties | Where-Object { "$($_.Value)" -like "*$App*" } | ForEach-Object { Remove-ItemProperty $run -Name $_.Name }

# شيل الاختصارات اللي بتشاور على البرنامج
$ws = New-Object -ComObject WScript.Shell
foreach ($dir in @([Environment]::GetFolderPath('Desktop'), [Environment]::GetFolderPath('Programs'))) {
  Get-ChildItem $dir -Filter *.lnk -ErrorAction SilentlyContinue | Where-Object { $ws.CreateShortcut($_.FullName).WorkingDirectory -eq $App } | Remove-Item -Force
}

Remove-Item -Recurse -Force $InstallDir -ErrorAction SilentlyContinue
if ($RemoveSave) { Remove-Item -Recurse -Force $Data -ErrorAction SilentlyContinue }
Write-Host '✅ المزرعة اتشالت. مع السلامة يا فلاح 👋'
