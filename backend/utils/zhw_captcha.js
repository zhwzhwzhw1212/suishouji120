/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：图形验证码（本地生成 SVG，不依赖任何第三方验证码库与 CDN）
 */
const crypto = require('crypto');

// 内存中保存验证码：id -> { code, expire }
const zhwCaptchaStore = new Map();
const ZHW_CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

// 生成验证码，返回 id 与 SVG 图片字符串
function zhwCreateCaptcha() {
  const id = crypto.randomBytes(8).toString('hex');
  let code = '';
  for (let i = 0; i < 4; i += 1) {
    code += ZHW_CAPTCHA_CHARS[Math.floor(Math.random() * ZHW_CAPTCHA_CHARS.length)];
  }
  zhwCaptchaStore.set(id, { code, expire: Date.now() + 5 * 60 * 1000 });

  // 清理过期验证码
  for (const [key, value] of zhwCaptchaStore) {
    if (value.expire < Date.now()) zhwCaptchaStore.delete(key);
  }

  let chars = '';
  for (let i = 0; i < code.length; i += 1) {
    const rotate = Math.floor(Math.random() * 40) - 20;
    const y = 26 + Math.floor(Math.random() * 8);
    chars += `<text x="${12 + i * 22}" y="${y}" font-size="26" font-family="Arial" font-weight="bold"
      fill="#ff7a2f" transform="rotate(${rotate} ${12 + i * 22} ${y})">${code[i]}</text>`;
  }
  let lines = '';
  for (let i = 0; i < 5; i += 1) {
    const y1 = Math.floor(Math.random() * 44);
    const y2 = Math.floor(Math.random() * 44);
    lines += `<line x1="0" y1="${y1}" x2="100" y2="${y2}" stroke="rgba(255,122,47,0.35)" stroke-width="1"/>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="44" viewBox="0 0 100 44">
    <rect width="100" height="44" fill="#fff5ec"/>${lines}${chars}</svg>`;

  return { id, svg };
}

// 校验验证码（一次性使用）
function zhwCheckCaptcha(id, code) {
  const item = zhwCaptchaStore.get(id);
  if (!item) return false;
  zhwCaptchaStore.delete(id);
  if (item.expire < Date.now()) return false;
  return String(item.code).toLowerCase() === String(code || '').trim().toLowerCase();
}

module.exports = { zhwCreateCaptcha, zhwCheckCaptcha };
