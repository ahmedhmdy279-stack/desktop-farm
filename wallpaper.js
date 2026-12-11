// خلفية الجهاز: بترسم المزرعة كصورة وتحطها wallpaper، وبتغيرها مع الوقت ومع كبر المزرعة
const { BrowserWindow, screen } = require('electron');
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

// فولدر حقيقي في Pictures (مش AppData) عشان ويندوز يشوف الصور
const DIR = path.join(os.homedir(), 'Pictures', 'Desktop Farm');
const CFG = path.join(DIR, 'settings.json');
fs.mkdirSync(DIR, { recursive: true });

const readCfg = () => { try { return JSON.parse(fs.readFileSync(CFG, 'utf8')); } catch { return {}; } };
const writeCfg = (c) => fs.writeFileSync(CFG, JSON.stringify(c, null, 2));

function phaseNow(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 17) return 'day';
  if (h >= 17 && h < 19) return 'sunset';
  return 'night';
}

function ps(script) {
  return new Promise((res, rej) =>
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { windowsHide: true },
      (err, out) => (err ? rej(err) : res(String(out).trim()))));
}
const q = (s) => "'" + String(s).replace(/'/g, "''") + "'";

async function setWallpaper(file) {
  await ps(`
Set-ItemProperty -Path 'HKCU:\\Control Panel\\Desktop' -Name WallpaperStyle -Value '10'
Set-ItemProperty -Path 'HKCU:\\Control Panel\\Desktop' -Name TileWallpaper -Value '0'
Add-Type -TypeDefinition 'using System.Runtime.InteropServices; public class FarmWP { [DllImport("user32.dll", CharSet=CharSet.Unicode)] public static extern int SystemParametersInfo(int a, int b, string c, int d); }'
[FarmWP]::SystemParametersInfo(20, 0, ${q(file)}, 3) | Out-Null`);
}

// نحفظ الخلفية الأصلية مرة واحدة بس قبل أي تغيير
async function backupOriginal() {
  const cfg = readCfg();
  if (cfg.original) return;
  const cur = await ps(`(Get-ItemProperty 'HKCU:\\Control Panel\\Desktop').Wallpaper`).catch(() => '');
  const style = await ps(`(Get-ItemProperty 'HKCU:\\Control Panel\\Desktop').WallpaperStyle`).catch(() => '10');
  const copy = path.join(DIR, 'original-wallpaper' + (path.extname(cur) || '.jpg'));
  try {
    if (cur && fs.existsSync(cur) && !cur.startsWith(DIR)) fs.copyFileSync(cur, copy);
    else {
      const tw = path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Themes', 'TranscodedWallpaper');
      if (fs.existsSync(tw)) fs.copyFileSync(tw, copy);
    }
  } catch {}
  cfg.original = { path: cur, copy: fs.existsSync(copy) ? copy : null, style };
  writeCfg(cfg);
}

async function restoreOriginal() {
  const cfg = readCfg();
  const o = cfg.original;
  cfg.enabled = false; writeCfg(cfg);
  if (!o) return;
  const file = o.path && fs.existsSync(o.path) ? o.path : o.copy;
  if (file) {
    await setWallpaper(file);
    if (o.style) await ps(`Set-ItemProperty -Path 'HKCU:\\Control Panel\\Desktop' -Name WallpaperStyle -Value ${q(o.style)}`).catch(() => {});
  }
}

async function render(phase, level) {
  const d = screen.getPrimaryDisplay();
  const w = Math.round(d.size.width * d.scaleFactor), h = Math.round(d.size.height * d.scaleFactor);
  const file = path.join(DIR, `farm-v3-${cfgHash}-${phase}-L${level}-${w}x${h}.jpg`);
  if (fs.existsSync(file)) return file;
  // نمسح الصور القديمة اللي مالهاش لازمة
  try { for (const f of fs.readdirSync(DIR)) if (/^farm-.*\.jpg$/.test(f) && !f.startsWith(`farm-v3-${cfgHash}-`)) fs.unlinkSync(path.join(DIR, f)); } catch {}
  const win = new BrowserWindow({ show: false, width: 400, height: 300 });
  try {
    await win.loadFile(path.join(__dirname, 'wallpaper.html'), { query: { phase, level: String(level), w: String(w), h: String(h), cfg: JSON.stringify(CFG_W) } });
    const data = await win.webContents.executeJavaScript(`document.getElementById('c').toDataURL('image/jpeg', 0.93)`);
    fs.writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
  } finally { win.destroy(); }
  return file;
}

let current = '', level = 0, timer = null;
let CFG_W = {}, cfgHash = '0';
function configure(c) {
  CFG_W = { farmName: c.farmName, slogan: c.slogan, signs: c.signs, defaultOn: c.wallpaper !== false };
  // بصمة صغيرة للإعدادات عشان لو الاسم اتغير الصورة تترسم من جديد
  let h = 0; for (const ch of JSON.stringify(CFG_W)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  cfgHash = h.toString(36);
}
async function refresh(force) {
  if (!enabledNow()) return;
  const key = phaseNow() + level;
  if (!force && key === current) return;
  current = key;
  const file = await render(phaseNow(), level);
  await setWallpaper(file);
}

// مفعّلة؟ لو المستخدم ما اختارش من القايمة لسه، ناخد الافتراضي من farm.config.json
const enabledNow = () => { const e = readCfg().enabled; return e === undefined ? CFG_W.defaultOn !== false : e; };

module.exports = {
  DIR, phaseNow, render, restoreOriginal, configure,
  isEnabled: enabledNow,
  async enable() {
    await backupOriginal();
    const cfg = readCfg(); cfg.enabled = true; writeCfg(cfg);
    await refresh(true);
  },
  async start() {
    if (!enabledNow()) return;
    await backupOriginal();
    await refresh(true).catch(e => console.log('wallpaper', e));
    clearInterval(timer);
    timer = setInterval(() => refresh().catch(() => {}), 60 * 1000);
  },
  setLevel(l) {
    if (l === level) return;
    level = l;
    refresh().catch(() => {});
  },
};
