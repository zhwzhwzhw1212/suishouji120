/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：我的页脚本（用户资料、本月预算、收藏、退出登录）
 */

function zhwMaskPhone(phone) {
  const text = String(phone || '');
  if (!text) return '未绑定手机号';
  if (text.length !== 11) return text;
  return `${text.slice(0, 3)}****${text.slice(7)}`;
}

async function zhwLoadProfile() {
  const user = zhwGetUser();
  if (user && user.nickname) {
    document.getElementById('zhwUserName').textContent = user.nickname;
    document.getElementById('zhwUserPhone').textContent = zhwMaskPhone(user.phone);
  }

  if (!zhwGetToken()) return;

  const res = await zhwRequest('/user/info', { silent401: true });
  const data = res && res.code === 0 ? res.data : null;
  if (!data) return;
  document.getElementById('zhwUserName').textContent = data.nickname || data.username;
  document.getElementById('zhwUserPhone').textContent = zhwMaskPhone(data.phone);
}

async function zhwLoadFavorites() {
  if (!zhwGetToken()) return;
  const res = await zhwRequest('/record/favorite/list', { silent401: true });
  const data = (res && res.data) || { list: [] };
  const count = (data.list || []).length;
  const el = document.getElementById('zhwFavoriteCount');
  if (el) el.textContent = `${count} 条`;
}

async function zhwLoadBudget() {
  const res = await zhwRequest('/stat/budget');
  const data = (res && res.data) || {};
  const input = document.getElementById('zhwBudgetInput');
  if (input && Number(data.amount) > 0) input.value = Number(data.amount).toFixed(2);
}

function zhwInitSettingPanel() {
  const toggle = document.getElementById('zhwSettingToggle');
  const panel = document.getElementById('zhwSettingPanel');
  if (toggle && panel) {
    toggle.addEventListener('click', () => {
      panel.classList.toggle('zhw_ssj_open');
      if (panel.classList.contains('zhw_ssj_open')) zhwLoadBudget();
    });
  }

  const form = document.getElementById('zhwBudgetForm');
  if (form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!zhwGetToken()) {
        zhwToast('请先登录后再设置预算');
        return;
      }
      const input = document.getElementById('zhwBudgetInput');
      const amount = Number(input.value);
      if (!(amount > 0)) {
        zhwToast('请输入大于 0 的预算金额');
        return;
      }
      const res = await zhwRequest('/stat/budget', { method: 'POST', data: { amount } });
      if (res.code === 0) {
        zhwToast('预算已保存');
      } else {
        zhwToast(res.msg || '保存失败');
      }
    });
  }

  const logout = document.getElementById('zhwLogoutBtn');
  if (logout) {
    logout.addEventListener('click', async () => {
      if (!zhwGetToken()) {
        zhwToast('当前未登录');
        return;
      }
      await zhwRequest('/user/logout', { method: 'POST' });
      zhwClearLogin();
      zhwToast('已退出登录');
      setTimeout(() => location.reload(), 600);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  zhwInitSettingPanel();
  zhwLoadProfile();
  zhwLoadFavorites();
});
