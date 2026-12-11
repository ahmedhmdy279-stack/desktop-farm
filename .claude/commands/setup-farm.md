---
description: سطّب مزرعة الديسكتوب — يسألك تسميها إيه وتحب فيها إيه، وبعدين يسطبها كاملة
---

You are installing **Desktop Farm** for the person on this Windows machine. Speak Egyptian Arabic, warm and a little funny.

1. Greet them in one line, then ask with AskUserQuestion (they can always type their own answer in "Other"):
   - Their name, and how the farm should call them in messages (e.g. «يا باشمهندس أحمد»، «يا حاج»، «يا كبير»).
   - The farm name for the big wooden sign (suggest «مزرعة <title> <name>» style options built from their answer).
   - The slogan under the name (default «خطة التقاعد — بعد ما الـ AI يستبدلنا 🤖🐔», offer 1–2 funny alternatives).
   - Options (multiSelect): make the Windows wallpaper the farm, start with Windows, Windows notifications, sounds.
   - Optionally: want to customise the small signs (eggs / no-AI / meetings / pond / scarecrow)? If yes, ask for the texts.
2. Write `farm.config.json` in the repo root based on `farm.config.example.json` (UTF-8 without BOM). Keep keys the example has.
3. If `node` is missing, tell them it will be installed with winget (install.ps1 does it) and confirm.
4. Run: `powershell -ExecutionPolicy Bypass -File install.ps1 -Silent` (run in background if it may take >2 min: first install downloads ~100 MB of Electron).
5. Check `%USERPROFILE%\DesktopFarm\app\node_modules\electron\dist\electron.exe` exists and a desktop shortcut named after the farm was created.
6. Tell them, briefly: where the farm is, Ctrl+Alt+H hide/show, Ctrl+Alt+F bring to front, the desktop shortcuts «إخفاء - إظهار المزرعة» and «قفل المزرعة», the chicken tray icon, and how to uninstall (`uninstall.ps1`, restores the original wallpaper).

If they only want to change the name/signs later: update `farm.config.json` and re-run `install.ps1 -Silent`.

$ARGUMENTS
