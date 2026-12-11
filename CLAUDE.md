# Desktop Farm — notes for Claude

A desktop-pet farm game for Windows (Electron). A transparent, click-through, non-focusable full-screen window sits on the desktop; animals walk around, get hungry and produce goods; the player sells them and buys more. It also renders a farm **wallpaper** (canvas → JPG) and sets it as the Windows background, re-rendering by time of day and farm level.

All player-facing text is **Egyptian Arabic**, playful, RTL. Keep that tone when adding content.

## Setting it up for someone ("سطّبلي المزرعة", `/setup-farm`)
Follow `.claude/commands/setup-farm.md`. In short: ask the questions with AskUserQuestion, write `farm.config.json` (UTF-8, no BOM), then run
`powershell -ExecutionPolicy Bypass -File install.ps1 -Silent`.
Changing the wallpaper and adding a startup entry are system changes: the user's answers to the setup questions are their consent; don't turn them on if they said no.

## Files
| File | What |
|---|---|
| `main.js` | Electron main: overlay window (`focusable:false`, click-through via `setIgnoreMouseEvents`), tray menu, global shortcuts (Ctrl+Alt+H/F), `--toggle`/`--quit` args, notifications, login item, test hooks |
| `game.js` | All game logic: catalog (`ANIMALS`, `DECOR`, `UPGRADES`), retirement plan (`PLAN`), hunger, combo, sounds (WebAudio), notifications, offline progress, save |
| `wallpaper.html` | Canvas painter for the wallpaper. Query: `phase`, `level` (0–6), `w`, `h`, `cfg` (JSON: name/slogan/signs) |
| `wallpaper.js` | Renders wallpaper in a hidden window, sets it via `SystemParametersInfo`, backs up/restores the original |
| `config.js` | Defaults + loader for `farm.config.json` |
| `install.ps1` / `uninstall.ps1` | Install to `%USERPROFILE%\DesktopFarm\app`, desktop shortcuts, launch |

Data lives in `%USERPROFILE%\Pictures\Desktop Farm` (wallpapers, `settings.json`, `save/` = Electron userData with the localStorage save). Not in AppData on purpose.

## Adding content
- **Animal:** add to `ANIMALS` in `game.js` (price, product, value, every, speed, hunger, size). For a custom drawn look add `sprite: fn(variant) => '<svg…>'` like `duckSVG` and CSS under `.ent.a-<type>`.
- **Decoration / upgrade:** add to `DECOR` / `UPGRADES`. Upgrade effects are read via `S.up.<key>`.
- **Plan step:** append to `PLAN` (`goal` + `prog()` + `reward`).
- **Wallpaper building for a level:** draw it in `wallpaper.html` behind `if (LEVEL >= n)`. Bump the `farm-v3-` prefix in `wallpaper.js` if the drawing changes so cached JPGs re-render.
- **Notification lines:** `AI_LINES` in `game.js`.

## Testing (never touches the real save or wallpaper)
```powershell
$env:FARM_SHOT="$env:TEMP\farm.png"; $env:FARM_JS="S.coins=5000; 'ok'"; .\node_modules\electron\dist\electron.exe .
$env:FARM_WALL_PREVIEW='1'; $env:FARM_LEVEL='6'; .\node_modules\electron\dist\electron.exe .   # renders 4 wallpapers, prints paths
```
`FARM_SHOT` uses a temp userData, runs `FARM_JS` in the page, saves a capture and quits. Clear these env vars afterwards.

If `npm install` leaves no `node_modules/electron/dist/electron.exe`, extract the cached zip from `%LOCALAPPDATA%\electron\Cache` (install.ps1 does this).
