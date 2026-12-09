/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：消费统计脚本（月度汇总、canvas 柱状图、分类排行）
 */

let zhwStatMonth = '';

/* ---------------- 月度汇总 ---------------- */
async function zhwLoadSummary() {
  const res = await zhwRequest('/stat/overview?month=' + zhwStatMonth, { silent401: true });
  if (!res || res.code !== 0) return;
  const data = res.data;
  document.getElementById('zhwStatExpense').textContent = '¥' + zhwMoney(data.expense);
  document.getElementById('zhwStatIncome').textContent = '¥' + zhwMoney(data.income);
  document.getElementById('zhwStatBalance').textContent = '¥' + zhwMoney(data.balance);
}

/* ---------------- 近 7 天柱状图（canvas + 动画） ---------------- */
async function zhwLoadTrend() {
  const res = await zhwRequest('/stat/trend?days=7', { silent401: true });
  if (!res || res.code !== 0) return;
  const list = res.data.list || [];
  const canvas = document.getElementById('zhwTrendCanvas');
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  const padding = { top: 24, right: 20, bottom: 40, left: 48 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;
  const max = Math.max(...list.map((item) => Number(item.expense)), 100);
  const barW = chartW / Math.max(list.length, 7) * 0.5;

  function draw(progress) {
    ctx.clearRect(0, 0, width, height);
    // 网格
    ctx.strokeStyle = '#eef0f3';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i += 1) {
      const y = padding.top + (chartH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
      ctx.fillStyle = '#b6bcc5';
      ctx.font = '18px Arial';
      ctx.textAlign = 'right';
      ctx.fillText((max * (1 - i / 4)).toFixed(0), padding.left - 8, y + 6);
    }
    const step = chartW / Math.max(list.length, 1);
    list.forEach((item, index) => {
      const barH = (Number(item.expense) / max) * chartH * progress;
      const x = padding.left + step * index + step / 2 - barW / 2;
      const y = padding.top + chartH - barH;
      const gradient = ctx.createLinearGradient(0, y, 0, padding.top + chartH);
      gradient.addColorStop(0, '#ff9a4d');
      gradient.addColorStop(1, '#ff6a00');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 6);
      ctx.fill();
      ctx.fillStyle = '#8a9099';
      ctx.font = '18px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(item.day, padding.left + step * index + step / 2, height - 14);
    });
  }

  const start = performance.now();
  function animate(now) {
    const progress = Math.min(1, (now - start) / 700);
    draw(progress);
    if (progress < 1) requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}

/* ---------------- 分类排行 ---------------- */
function zhwRenderRank(type, list, total, wrapId, totalId) {
  const wrap = document.getElementById(wrapId);
  document.getElementById(totalId).textContent = '合计 ¥' + zhwMoney(total);
  if (!list.length) {
    wrap.innerHTML = '<div class="zhw_empty">本月暂无记录</div>';
    return;
  }
  const max = Math.max(...list.map((item) => Number(item.total)), 1);
  wrap.innerHTML = list.map((item) => `
    <div style="margin-bottom: 12px;">
      <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;">
        <span>${zhwEscape(item.name)} <em style="font-style:normal;color:#8a9099;font-size:11px;">${item.num} 笔</em></span>
        <b style="font-variant-numeric: tabular-nums;">¥${zhwMoney(item.total)}</b>
      </div>
      <div style="height:8px;border-radius:6px;background:#f2f4f6;overflow:hidden;">
        <i style="display:block;height:100%;width:${(Number(item.total) / max) * 100}%;
           background:${item.color};border-radius:6px;transition:width .8s cubic-bezier(.22,1,.36,1);"></i>
      </div>
    </div>`).join('');
}

async function zhwLoadCategoryRank() {
  const [expense, income] = await Promise.all([
    zhwRequest('/stat/category?type=1&month=' + zhwStatMonth, { silent401: true }),
    zhwRequest('/stat/category?type=2&month=' + zhwStatMonth, { silent401: true })
  ]);
  if (expense && expense.code === 0) {
    zhwRenderRank(1, expense.data.list, expense.data.total, 'zhwCatRank', 'zhwCatTotal');
  }
  if (income && income.code === 0) {
    zhwRenderRank(2, income.data.list, income.data.total, 'zhwIncomeRank', 'zhwIncomeTotal');
  }
}

/* ---------------- 初始化 ---------------- */
function zhwRefreshAll() {
  zhwStatMonth = document.getElementById('zhwStatMonth').value;
  zhwLoadSummary();
  zhwLoadTrend();
  zhwLoadCategoryRank();
}

document.addEventListener('DOMContentLoaded', () => {
  const now = new Date();
  zhwStatMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  document.getElementById('zhwStatMonth').value = zhwStatMonth;
  document.getElementById('zhwStatMonth').addEventListener('change', zhwRefreshAll);
  zhwRefreshAll();
});
