// مزرعة الديسكتوب — النافذة الشفافة اللي بتغطي الشاشة والحيوانات بتعيش فيها
const { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage, globalShortcut, shell } = require('electron');
const path = require('path');
const os = require('os');

// الحفظ في فولدر حقيقي في المستخدم (مش AppData) عشان يفضل ثابت مهما اتشغلت المزرعة منين
const TEST = !!(process.env.FARM_SHOT || process.env.FARM_WALL_PREVIEW);
app.setPath('userData', TEST
  ? path.join(os.tmpdir(), 'desktop-farm-test')
  : path.join(os.homedir(), 'Pictures', 'Desktop Farm', 'save'));
if (!TEST && !app.requestSingleInstanceLock()) app.quit();

// نقل الحفظ القديم (من النسخة الأولى) لو موجود
if (!TEST) {
  const fs = require('fs');
  const oldLS = path.join(app.getPath('appData'), 'desktop-farm', 'Local Storage');
  const newLS = path.join(app.getPath('userData'), 'Local Storage');
  try { if (fs.existsSync(oldLS) && !fs.existsSync(newLS)) fs.cpSync(oldLS, newLS, { recursive: true }); } catch {}
}

const CONFIG = require('./config').loadConfig(__dirname);
const FARM_NAME = CONFIG.farmName;
app.setName(FARM_NAME);
ipcMain.on('config', (e) => { e.returnValue = CONFIG; });
const AUMID = process.env.FARM_AUMID || 'Sherbiny.DesktopFarm';
if (AUMID !== 'none') app.setAppUserModelId(AUMID);

// ويندوز مش بيظهر الإشعارات غير لبرنامج ليه اختصار في قايمة ابدأ بنفس الـ AUMID
function ensureStartMenuShortcut() {
  if (process.platform !== 'win32' || AUMID === 'none') return;
  const fs = require('fs');
  const lnk = path.join(app.getPath('appData'), 'Microsoft', 'Windows', 'Start Menu', 'Programs', FARM_NAME + '.lnk');
  try {
    const { shell } = require('electron');
    if (fs.existsSync(lnk)) { try { const cur = shell.readShortcutLink(lnk); if (cur.appUserModelId === AUMID && cur.target === process.execPath) return; } catch {} }
    shell.writeShortcutLink(lnk, 'create', {
      target: process.execPath, args: `"${__dirname}"`, cwd: __dirname,
      appUserModelId: AUMID, icon: path.join(__dirname, 'farm.ico'), iconIndex: 0,
      description: FARM_NAME,
    });
  } catch (e) { console.log('shortcut', e.message); }
}

let win, tray, wallpaper;
let onTop = false;

function createWindow() {
  const { x, y, width, height } = screen.getPrimaryDisplay().workArea;
  win = new BrowserWindow({
    x, y, width, height,
    transparent: true, frame: false, resizable: false, movable: false,
    hasShadow: false, skipTaskbar: true, alwaysOnTop: false,
    // ما بتاخدش فوكس: الضغط على الحيوانات ما بيطلّعش المزرعة فوق البرامج
    focusable: false,
    backgroundColor: '#00000000',
    webPreferences: { preload: path.join(__dirname, 'preload.js') },
  });
  win.setIgnoreMouseEvents(true, { forward: true });
  win.loadFile('index.html');
  win.on('minimize', () => win.restore());
  win.webContents.on('console-message', (_e, level, msg) => { if (level >= 2) console.log('[renderer]', msg); });

  // للاختبار فقط: FARM_SHOT=path يحفظ صورة من المزرعة
  if (process.env.FARM_SHOT) {
    win.webContents.once('did-finish-load', () => setTimeout(async () => {
      if (process.env.FARM_JS) {
        try { console.log('[test] js ->', await win.webContents.executeJavaScript(process.env.FARM_JS)); }
        catch (e) { console.log('[test] js error', e.message); }
      }
      setTimeout(async () => {
        const img = await win.webContents.capturePage();
        require('fs').writeFileSync(process.env.FARM_SHOT, img.toPNG());
        app.quit();
      }, +(process.env.FARM_WAIT || 800));
    }, 2500));
  }
}

function bringFront() {
  if (!win.isVisible()) win.showInactive();
  win.moveTop();
}
function toggleHidden() { win.isVisible() ? win.hide() : (win.showInactive(), win.moveTop()); buildTray(); }

// أوامر من برة (اختصارات الديسكتوب): --toggle يخفي/يظهر، --quit يقفل، --show يجيبها قدام
function handleArgs(argv) {
  if (argv.includes('--quit')) return app.quit();
  if (argv.includes('--toggle')) return toggleHidden();
  bringFront();
}

function setStartup(on) {
  app.setLoginItemSettings({ openAtLogin: on, path: process.execPath, args: [__dirname] });
}

function setOnTop(v) { onTop = v; win.setAlwaysOnTop(v, 'floating'); buildTray(); }

function buildTray() {
  if (!tray) {
    tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'icon.png')));
    tray.setToolTip(FARM_NAME);
    tray.on('click', bringFront);
  }
  const wpOn = wallpaper.isEnabled();
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'هات المزرعة قدام  (Ctrl+Alt+F)', click: bringFront },
    { label: 'دايماً فوق كل النوافذ', type: 'checkbox', checked: onTop, click: (i) => setOnTop(i.checked) },
    { label: (win && !win.isVisible() ? 'إظهار المزرعة' : 'إخفاء المزرعة') + '  (Ctrl+Alt+H)', click: toggleHidden },
    { label: 'يشتغل مع الويندوز', type: 'checkbox', checked: app.getLoginItemSettings({ path: process.execPath, args: [__dirname] }).openAtLogin,
      click: (i) => { setStartup(i.checked); buildTray(); } },
    { type: 'separator' },
    { label: 'خلفية الجهاز = المزرعة', type: 'checkbox', checked: wpOn,
      click: async (i) => { i.checked ? await wallpaper.enable() : await wallpaper.restoreOriginal(); buildTray(); } },
    { label: 'افتح فولدر صور المزرعة', click: () => shell.openPath(wallpaper.DIR) },
    { type: 'separator' },
    { label: 'خروج (المزرعة بتتحفظ)', click: () => app.quit() },
  ]));
}

app.on('second-instance', (_e, argv) => win && handleArgs(argv));
// لو اتشغلت بـ --quit أو --toggle والمزرعة مش شغالة أصلاً: ما تعملش حاجة
if (!TEST && (process.argv.includes('--quit') || process.argv.includes('--toggle')) && app.hasSingleInstanceLock?.()) app.exit(0);

app.whenReady().then(async () => {
  wallpaper = require('./wallpaper');
  wallpaper.configure(CONFIG);
  ensureStartMenuShortcut();

  // أول تشغيل: نطبّق "يشتغل مع الويندوز" من الإعدادات مرة واحدة بس (بعد كده التحكم من القايمة)
  if (!TEST) {
    const fs = require('fs');
    const flag = path.join(wallpaper.DIR, '.startup-applied');
    if (!fs.existsSync(flag)) { setStartup(!!CONFIG.startWithWindows); try { fs.writeFileSync(flag, '1'); } catch {} }
  }

  // للاختبار: يرسم الأربع أوقات لمستوى معين ويقفل من غير ما يغير الخلفية
  if (process.env.FARM_WALL_PREVIEW) {
    const lv = +(process.env.FARM_LEVEL || 0);
    for (const p of ['dawn', 'day', 'sunset', 'night']) console.log(await wallpaper.render(p, lv));
    return app.quit();
  }

  createWindow();
  buildTray();
  globalShortcut.register('Control+Alt+F', bringFront);   // هاتها قدام
  globalShortcut.register('Control+Alt+H', toggleHidden); // اخفي/اظهر كل حاجة
});

let wpStarted = false;
ipcMain.on('level', (_e, l) => {
  if (TEST) return;
  wallpaper.setLevel(l);
  if (!wpStarted) { wpStarted = true; wallpaper.start(); }
});
ipcMain.on('mouse', (_e, interactive) => {
  if (!win) return;
  if (interactive) win.setIgnoreMouseEvents(false);
  else win.setIgnoreMouseEvents(true, { forward: true });
});
// إشعارات ويندوز من المزرعة — الضغط عليها بيجيب المزرعة قدام
const { Notification } = require('electron');
const live = new Set();
ipcMain.on('notify', (_e, title, body) => {
  console.log('[notify]', Notification.isSupported(), title);
  if (!Notification.isSupported()) return;
  const n = new Notification({ title, body, icon: path.join(__dirname, 'icon-big.png'), silent: false });
  n.on('click', () => { bringFront(); live.delete(n); });
  n.on('close', () => live.delete(n));
  n.on('show', () => console.log('[notify] shown'));
  n.on('failed', (_e, err) => console.log('[notify] failed', err));
  live.add(n); // نمسك فيه عشان الضغطة تشتغل
  n.show();
});
ipcMain.on('hide', () => win.hide());
ipcMain.on('quit', () => app.quit());

app.on('will-quit', () => globalShortcut.unregisterAll());
app.on('window-all-closed', () => { if (!process.env.FARM_WALL_PREVIEW) app.quit(); });
