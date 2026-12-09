/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：注册脚本（正则校验、注册接口、注册后自动登录）
 */

function zhwCheckRegisterForm(data) {
  if (!/^[a-zA-Z0-9_]{4,20}$/.test(data.username)) return '用户名需为 4-20 位字母、数字或下划线';
  if (data.password.length < 6 || data.password.length > 16) return '密码长度需为 6-16 位';
  if (data.password !== data.confirm) return '两次输入的密码不一致';
  if (data.email && !/^[\w.-]+@[\w-]+(\.[\w-]+)+$/.test(data.email)) return '邮箱格式不正确';
  if (data.phone && !/^1[3-9]\d{9}$/.test(data.phone)) return '手机号格式不正确';
  return '';
}

async function zhwSubmitRegister(event) {
  event.preventDefault();
  const data = {
    username: document.getElementById('zhwRegUsername').value.trim(),
    nickname: document.getElementById('zhwRegNickname').value.trim(),
    password: document.getElementById('zhwRegPassword').value,
    confirm: document.getElementById('zhwRegConfirm').value,
    email: document.getElementById('zhwRegEmail').value.trim(),
    phone: document.getElementById('zhwRegPhone').value.trim()
  };
  const errorEl = document.getElementById('zhwRegError');
  const message = zhwCheckRegisterForm(data);
  if (message) {
    errorEl.textContent = message;
    return;
  }
  errorEl.textContent = '';

  const button = document.getElementById('zhwRegBtn');
  button.disabled = true;
  button.textContent = '注册中…';

  const res = await zhwRequest('/user/register', {
    method: 'POST',
    data: {
      username: data.username,
      password: data.password,
      nickname: data.nickname,
      email: data.email,
      phone: data.phone
    }
  });

  button.disabled = false;
  button.textContent = '注 册';
  if (!res || res.code !== 0) {
    errorEl.textContent = (res && res.msg) || '注册失败';
    return;
  }
  zhwSetLogin(res.data.token, res.data.user);
  zhwToast('注册成功，正在进入首页');
  setTimeout(() => { location.href = 'index.html'; }, 800);
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('zhwRegisterForm').addEventListener('submit', zhwSubmitRegister);
});
