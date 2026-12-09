/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台仪表盘脚本（统计卡片、canvas 图表、退出登录）
 */

/* ---------------- 统计卡片 ---------------- */
async function zhwLoadAdminOverview() {
  const res = await zhwRequest('/admin/stat/overview', { admin: true });
  if (!res || res.code !== 0) return;
  const data = res.data;
  document.getElementById('zhwCardRecord').textContent = data.record_total;
  document.getElementById('zhwCardIncome').textContent = '¥' + zhwMoney(data.income);
  document.getElementById('zhwCardExpense').textContent = '¥' + zhwMoney(data.expense);
  document.getElementById('zhwCardUser').textContent = `${data.user_total} / ${data.category_total}`;
  document.getElementById('zhwCardToday').textContent = data.today_total;
}

/* ---------------- 分类数量柱状图 ---------------- */
async function zhwDrawCategoryChart() {
  const res = await zhwRequest('/admin/stat/category', { admin: true });
  if (!res || res.code !== 0) return;
  const list = (res.data.list || []).slice(0, 10);
  const canvas = document.getElementById('zhwChartCategory');
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const padding = { top: 20, right: 20, bottom: 46, left: 44 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;
  const max = Math.max(...list.map((item) => Number(item.num)), 1);

  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = '#eef0f3';
  for (let i = 0; i <= 4; i += 1) {
    const y = padding.top + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
    ctx.fillStyle = '#b6bcc5';
    ctx.font = '14px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(max * (1 - i / 4)), padding.left - 8, y + 5);
  }

  const step = chartW / Math.max(list.length, 1);
  const barW = Math.min(42, step * 0.55);
  list.forEach((item, index) => {
    const barH = (Number(item.num) / max) * chartH;
    const x = padding.left + step * index + (step - barW) / 2;
    const y = padding.top + chartH - barH;
    const gradient = ctx.createLinearGradient(0, y, 0, padding.top + chartH);
    gradient.addColorStop(0, '#ff9a4d');
    gradient.addColorStop(1, '#ff6a00');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(x, y, barW, barH, 5);
    ctx.fill();
    ctx.fillStyle = '#5c636c';
    ctx.font = '13px "PingFang SC", Arial';
    ctx.textAlign = 'center';
    ctx.fillText(item.name, padding.left + step * index + step / 2, height - 24);
    ctx.fillStyle = '#8a9099';
    ctx.fillText(item.num + ' 笔', padding.left + step * index + step / 2, height - 6);
  });
}

/* ---------------- 近 7 天趋势折线图 ---------------- */
async function zhwDrawTrendChart() {
  const res = await zhwRequest('/admin/stat/trend', { admin: true });
  if (!res || res.code !== 0) return;
  const list = res.data.list || [];
  const canvas = document.getElementById('zhwChartTrend');
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const padding = { top: 24, right: 28, bottom: 40, left: 62 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;
  const max = Math.max(...list.map((item) => Number(item.total)), 100);

  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = '#eef0f3';
  for (let i = 0; i <= 4; i += 1) {
    const y = padding.top + (chartH / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
    ctx.fillStyle = '#b6bcc5';
    ctx.font = '14px Arial';
    ctx.textAlign = 'right';
    ctx.fillText(Math.round(max * (1 - i / 4)), padding.left - 8, y + 5);
  }

  const step = chartW / Math.max(list.length - 1, 1);
  const points = list.map((item, index) => ({
    x: padding.left + step * index,
    y: padding.top + chartH - (Number(item.total) / max) * chartH,
    label: item.day,
    value: item.total
  }));

  // 渐变面积
  const area = ctx.createLinearGradient(0, padding.top, 0, padding.top + chartH);
  area.addColorStop(0, 'rgba(255,122,47,0.35)');
  area.addColorStop(1, 'rgba(255,122,47,0.02)');
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.lineTo(points[points.length - 1].x, padding.top + chartH);
  ctx.lineTo(points[0].x, padding.top + chartH);
  ctx.closePath();
  ctx.fillStyle = area;
  ctx.fill();

  // 折线
  ctx.beginPath();
  points.forEach((point, index) => {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.strokeStyle = '#ff6a00';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // 数据点
  points.forEach((point) => {
    ctx.beginPath();
    ctx.arc(point.x, point.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.strokeStyle = '#ff6a00';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#5c636c';
    ctx.font = '13px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(point.label, point.x, height - 14);
  });
}

/* ---------------- 初始化 ---------------- */
document.addEventListener('DOMContentLoaded', () => {
  if (!zhwAdminGuard()) return;
  const admin = JSON.parse(localStorage.getItem('zhw_admin_info') || '{}');
  document.getElementById('zhwAdminName').textContent = admin.nickname || admin.username || '管理员';
  document.getElementById('zhwAdminAvatar').textContent = String(admin.nickname || admin.username || '管').slice(0, 1);

  zhwLoadAdminOverview();
  zhwDrawCategoryChart();
  zhwDrawTrendChart();

  document.getElementById('zhwAdminLogout').addEventListener('click', () => {
    zhwClearAdminLogin();
    location.href = 'login.html';
  });
});
