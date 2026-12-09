/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台登录脚本（管理员账号校验、token 保存）
 */

function zhwAdminGuard() {
  if (!zhwGetAdminToken()) {
    location.href = 'login.html';
    return false;
  }
  return true;
}

async function zhwAdminLogin(event) {
  event.preventDefault();
  const username = document.getElementById('zhwAdminUsername').value.trim();
  const password = document.getElementById('zhwAdminPassword').value;
  const errorEl = document.getElementById('zhwAdminLoginError');
  if (!username || !password) {
    errorEl.textContent = '请输入账号和密码';
    return;
  }
  const button = document.getElementById('zhwAdminLoginBtn');
  button.disabled = true;
  button.textContent = '登录中…';

  const res = await zhwRequest('/admin/login', {
    method: 'POST',
    data: { username, password }
  });

  button.disabled = false;
  button.textContent = '登录后台';
  if (!res || res.code !== 0) {
    errorEl.textContent = (res && res.msg) || '登录失败';
    return;
  }
  zhwSetAdminLogin(res.data.token, res.data.admin);
  location.href = 'index.html';
}

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('zhwAdminLoginForm');
  // 仅登录页需要自动跳转；其他后台页面引用本脚本是为了使用 zhwAdminGuard，
  // 不做此判断会导致已登录时打开账目/分类/用户管理被强制跳回仪表盘
  if (!form) return;
  if (zhwGetAdminToken()) {
    location.href = 'index.html';
    return;
  }
  form.addEventListener('submit', zhwAdminLogin);
});
