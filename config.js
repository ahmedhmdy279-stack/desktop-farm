// إعدادات المزرعة — بتتقري من farm.config.json (اللي المثبّت بيعمله)
// أي حاجة مش موجودة في الملف بتاخد القيمة الافتراضية من هنا
const fs = require('fs');
const path = require('path');

const DEFAULTS = {
  farmName: 'مزرعتي',
  ownerName: '',
  ownerCall: 'يا كبير',            // بيتقال في الرسايل: "الفراخ جعانة يا كبير!"
  slogan: 'خطة التقاعد — بعد ما الـ AI يستبدلنا 🤖🐔',
  signs: {
    eggs: 'بيض بلدي طازة 🥚',
    noAI: 'ممنوع دخول الـ AI 🤖',
    meetings: 'الفراخ أهم من الميتنجات',
    pond: 'ممنوع الصيد… إلا للبط 🦆',
    scarecrow: 'فزّاعة الـ AI 🤖',
  },
  wallpaper: true,          // خلفية الجهاز تبقى المزرعة
  startWithWindows: true,   // تشتغل لوحدها مع الويندوز
  notifications: true,      // إشعارات ويندوز (الفراخ جعانة، بعنا بيض...)
  sound: true,
  aiJokes: true,            // رسايل خطة التقاعد والـ AI
  startCoins: 40,
};

function loadConfig(dir) {
  const file = path.join(dir, 'farm.config.json');
  let user = {};
  try { user = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^﻿/, '')); } catch {}
  return { ...DEFAULTS, ...user, signs: { ...DEFAULTS.signs, ...(user.signs || {}) } };
}

module.exports = { DEFAULTS, loadConfig };
