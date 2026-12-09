/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：登录脚本（图形验证码、表单校验、登录态保存）
 */

let zhwCaptchaId = '';

/* ---------------- 图形验证码 ---------------- */
async function zhwRefreshCaptcha() {
  const res = await zhwRequest('/user/captcha');
  if (!res || res.code !== 0) return;
  zhwCaptchaId = res.data.id;
  document.getElementById('zhwCaptchaImg').innerHTML = res.data.svg;
  document.getElementById('zhwCaptcha').value = '';
}

/* ---------------- 表单校验 ---------------- */
function zhwCheckLoginForm(username, password, captcha) {
  if (!username) return '请输入用户名';
  if (!/^[a-zA-Z0-9_]{4,20}$/.test(username)) return '用户名为 4-20 位字母、数字或下划线';
  if (!password) return '请输入密码';
  if (password.length < 6 || password.length > 16) return '密码长度为 6-16 位';
  if (!/^[a-zA-Z0-9]{4}$/.test(captcha)) return '请输入 4 位图形验证码';
  return '';
}

/* ---------------- 提交登录 ---------------- */
async function zhwSubmitLogin(event) {
  event.preventDefault();
  const username = document.getElementById('zhwUsername').value.trim();
  const password = document.getElementById('zhwPassword').value;
  const captcha = document.getElementById('zhwCaptcha').value.trim();
  const errorEl = document.getElementById('zhwLoginError');
  const message = zhwCheckLoginForm(username, password, captcha);
  if (message) {
    errorEl.textContent = message;
    return;
  }
  errorEl.textContent = '';
  const button = document.getElementById('zhwLoginBtn');
  button.disabled = true;
  button.textContent = '登录中…';

  const res = await zhwRequest('/user/login', {
    method: 'POST',
    data: { username, password, captchaId: zhwCaptchaId, captchaCode: captcha }
  });

  button.disabled = false;
  button.textContent = '登 录';
  if (!res || res.code !== 0) {
    errorEl.textContent = (res && res.msg) || '登录失败';
    zhwRefreshCaptcha();
    return;
  }
  zhwSetLogin(res.data.token, res.data.user);
  zhwToast('登录成功');
  const next = zhwQuery('next');
  setTimeout(() => {
    location.href = next ? decodeURIComponent(next) : 'index.html';
  }, 600);
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  zhwRefreshCaptcha();
  document.getElementById('zhwCaptchaImg').addEventListener('click', zhwRefreshCaptcha);
  document.getElementById('zhwLoginForm').addEventListener('submit', zhwSubmitLogin);
  document.getElementById('zhwDemoFill').addEventListener('click', () => {
    document.getElementById('zhwUsername').value = 'zhw_zhanghanwen';
    document.getElementById('zhwPassword').value = '123456';
    zhwToast('已填入演示账号，请输入验证码');
  });
});
