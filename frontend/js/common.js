/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：公共脚本（接口请求封装、登录态、提示条、状态栏、返回顶部）
 */

const ZHW_API_BASE = '/api';
const ZHW_KEY_TOKEN = 'zhw_token';
const ZHW_KEY_USER = 'zhw_user';
const ZHW_KEY_ADMIN = 'zhw_admin_token';
const ZHW_KEY_ADMIN_INFO = 'zhw_admin_info';

/* ---------------- 登录态 ---------------- */
function zhwGetToken() {
  return localStorage.getItem(ZHW_KEY_TOKEN) || '';
}

function zhwGetUser() {
  try {
    return JSON.parse(localStorage.getItem(ZHW_KEY_USER) || 'null');
  } catch (err) {
    return null;
  }
}

function zhwSetLogin(token, user) {
  localStorage.setItem(ZHW_KEY_TOKEN, token);
  localStorage.setItem(ZHW_KEY_USER, JSON.stringify(user));
}

function zhwClearLogin() {
  localStorage.removeItem(ZHW_KEY_TOKEN);
  localStorage.removeItem(ZHW_KEY_USER);
}

function zhwGetAdminToken() {
  return localStorage.getItem(ZHW_KEY_ADMIN) || '';
}

function zhwSetAdminLogin(token, admin) {
  localStorage.setItem(ZHW_KEY_ADMIN, token);
  localStorage.setItem(ZHW_KEY_ADMIN_INFO, JSON.stringify(admin));
}

function zhwClearAdminLogin() {
  localStorage.removeItem(ZHW_KEY_ADMIN);
  localStorage.removeItem(ZHW_KEY_ADMIN_INFO);
}

/* ---------------- 接口请求 ---------------- */
async function zhwRequest(path, options) {
  const cfg = { method: (options && options.method) || 'GET', headers: {} };
  if (options && options.data) {
    cfg.headers['Content-Type'] = 'application/json';
    cfg.body = JSON.stringify(options.data);
  }
  const token = options && options.admin ? zhwGetAdminToken() : zhwGetToken();
  if (token) cfg.headers.Authorization = 'Bearer ' + token;

  try {
    const res = await fetch(ZHW_API_BASE + path, cfg);
    const json = await res.json();
    console.log('[随手记] 接口响应', path, json);
    if (json.code !== 0) {
      console.error('[随手记] 接口返回错误', path, json.code, json.msg);
    }
    if (res.status === 401) {
      if (options && options.admin) {
        zhwClearAdminLogin();
        zhwToast('登录已过期，请重新登录');
        setTimeout(() => { location.href = '/admin/login.html'; }, 800);
      } else if (!(options && options.silent401)) {
        zhwClearLogin();
      }
    }
    return json;
  } catch (err) {
    console.error('[随手记] 网络请求失败', path, err);
    zhwToast('网络异常，请稍后重试');
    return { code: -1, msg: '网络异常', data: null };
  }
}

/* ---------------- 工具函数 ---------------- */
function zhwMoney(value) {
  const num = Number(value || 0);
  return num.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function zhwQuery(name) {
  return new URLSearchParams(location.search).get(name) || '';
}

function zhwEscape(text) {
  return String(text == null ? '' : text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function zhwToday() {
  const now = new Date();
  const pad = (num) => String(num).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function zhwNowInput() {
  const now = new Date();
  const pad = (num) => String(num).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

/* ---------------- 轻提示 ---------------- */
let zhwToastTimer = null;
function zhwToast(message) {
  let el = document.querySelector('.zhw_toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'zhw_toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add('zhw_toast_show');
  clearTimeout(zhwToastTimer);
  zhwToastTimer = setTimeout(() => el.classList.remove('zhw_toast_show'), 2000);
}

/* ---------------- 模拟状态栏 ---------------- */
function zhwInitStatusBar() {
  const app = document.querySelector('.zhw_app');
  if (!app || app.querySelector('.zhw_statusbar')) return;
  const bar = document.createElement('div');
  bar.className = 'zhw_statusbar';
  bar.innerHTML = `<span>9:41</span>
    <span class="zhw_statusbar_right">
      <i class="zhw_statusbar_signal"></i>
      <i class="zhw_statusbar_battery"></i>
    </span>`;
  app.insertBefore(bar, app.firstChild);
}

/* ---------------- 返回顶部（滚动监听） ---------------- */
function zhwInitBackTop() {
  const app = document.querySelector('.zhw_app');
  if (!app) return;
  const btn = document.createElement('div');
  btn.className = 'zhw_backtop';
  btn.innerHTML = '<i class="zhw_icon zhw_icon_arrow"></i>';
  document.body.appendChild(btn);
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  window.addEventListener('scroll', () => {
    if (window.scrollY > 260) btn.classList.add('zhw_show');
    else btn.classList.remove('zhw_show');
  });
}

/* ---------------- 登录校验 ---------------- */
function zhwRequireLogin(message) {
  if (zhwGetToken()) return true;
  zhwToast(message || '请先登录');
  setTimeout(() => {
    location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
  }, 700);
  return false;
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  zhwInitStatusBar();
  zhwInitBackTop();
});
