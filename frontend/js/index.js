/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：账本首页脚本（本月收支、今天/本周/本年汇总、每日支出折线图、金额隐藏）
 */

const zhwHomeState = {
  expense: 0,
  income: 0,
  balance: 0,
  masked: false,
  monthPoints: []
};

function zhwPad(num) {
  return String(num).padStart(2, '0');
}

function zhwMoneyText(value) {
  return zhwMoney(value);
}

// 统一渲染金额（支持隐藏）
function zhwRenderAmounts() {
  const s = zhwHomeState;
  const show = (v) => (s.masked ? '****' : zhwMoneyText(v));
  document.getElementById('zhwHeroExpense').textContent = show(s.expense);
  document.getElementById('zhwHeroIncome').textContent = show(s.income);
  document.getElementById('zhwHeroBalance').textContent = show(s.balance);
  document.getElementById('zhwChartTotal').textContent = show(s.monthExpense || 0);

  document.querySelectorAll('[data-zhw-amount]').forEach((el) => {
    el.textContent = show(el.dataset.zhwAmount);
  });
}

// 今天 / 本周 / 本年
function zhwRenderPeriods(overview, trendList) {
  const now = new Date();
  const todayKey = `${zhwPad(now.getMonth() + 1)}-${zhwPad(now.getDate())}`;
  const map = new Map();
  trendList.forEach((item) => map.set(item.day, item));

  const today = map.get(todayKey) || { expense: 0, income: 0 };

  const weekStart = new Date(now);
  const dayOfWeek = (now.getDay() + 6) % 7;
  weekStart.setDate(now.getDate() - dayOfWeek);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  let weekExpense = 0;
  let weekIncome = 0;
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const key = `${zhwPad(d.getMonth() + 1)}-${zhwPad(d.getDate())}`;
    const row = map.get(key);
    if (row) {
      weekExpense += Number(row.expense || 0);
      weekIncome += Number(row.income || 0);
    }
  }

  document.getElementById('zhwTodayDate').textContent =
    `${now.getFullYear()}年${zhwPad(now.getMonth() + 1)}月${zhwPad(now.getDate())}日`;
  document.getElementById('zhwWeekRange').textContent =
    `${weekStart.getMonth() + 1}月${zhwPad(weekStart.getDate())}日-${weekEnd.getMonth() + 1}月${zhwPad(weekEnd.getDate())}日`;
  document.getElementById('zhwYearLabel').textContent = `${now.getFullYear()}年`;

  document.getElementById('zhwTodayIncome').textContent = zhwMoneyText(today.income);
  document.getElementById('zhwTodayExpense').textContent = zhwMoneyText(today.expense);
  document.getElementById('zhwWeekIncome').textContent = zhwMoneyText(weekIncome);
  document.getElementById('zhwWeekExpense').textContent = zhwMoneyText(weekExpense);
  document.getElementById('zhwYearIncome').textContent = zhwMoneyText(overview.year_income || 0);
  document.getElementById('zhwYearExpense').textContent = zhwMoneyText(overview.year_expense || 0);

  // 隐藏金额时按节点保存的金额重新渲染
  document.getElementById('zhwTodayIncome').dataset.zhwAmount = today.income;
  document.getElementById('zhwTodayExpense').dataset.zhwAmount = today.expense;
  document.getElementById('zhwWeekIncome').dataset.zhwAmount = weekIncome;
  document.getElementById('zhwWeekExpense').dataset.zhwAmount = weekExpense;
  document.getElementById('zhwYearIncome').dataset.zhwAmount = overview.year_income || 0;
  document.getElementById('zhwYearExpense').dataset.zhwAmount = overview.year_expense || 0;
}

// 本月每日支出数据（1 日到月末，无账目补 0）
function zhwBuildMonthPoints(trendList) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const prefix = `${zhwPad(month)}-`;
  const days = new Date(year, month, 0).getDate();
  const map = new Map();
  trendList.forEach((item) => {
    if (String(item.day).startsWith(prefix)) map.set(item.day, Number(item.expense || 0));
  });
  const points = [];
  for (let d = 1; d <= days; d += 1) {
    const key = `${prefix}${zhwPad(d)}`;
    points.push({ day: d, value: map.get(key) || 0 });
  }
  return { points, days };
}

// 折线图
function zhwDrawChart(points) {
  const canvas = document.getElementById('zhwLineChart');
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const cssWidth = canvas.parentElement.clientWidth - 28;
  const cssHeight = 176;
  canvas.width = cssWidth * dpr;
  canvas.height = cssHeight * dpr;
  canvas.style.width = cssWidth + 'px';
  canvas.style.height = cssHeight + 'px';

  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssWidth, cssHeight);

  const padX = 6;
  const padTop = 16;
  const padBottom = 10;
  const chartW = cssWidth - padX * 2;
  const chartH = cssHeight - padTop - padBottom;
  const maxValue = Math.max(50, ...points.map((p) => p.value)) * 1.2;

  // 网格
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.05)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i += 1) {
    const y = padTop + (chartH / 3) * i;
    ctx.beginPath();
    ctx.moveTo(padX, y);
    ctx.lineTo(cssWidth - padX, y);
    ctx.stroke();
  }

  const stepX = chartW / Math.max(1, points.length - 1);
  const toXY = (index, value) => ({
    x: padX + stepX * index,
    y: padTop + chartH - (value / maxValue) * chartH
  });

  const coords = points.map((p, i) => toXY(i, p.value));

  const stroke = ctx.createLinearGradient(padX, 0, cssWidth - padX, 0);
  stroke.addColorStop(0, 'rgba(139, 211, 197, 0.9)');
  stroke.addColorStop(0.55, 'rgba(245, 189, 160, 0.9)');
  stroke.addColorStop(1, 'rgba(166, 197, 236, 0.9)');

  // 面积
  const area = ctx.createLinearGradient(0, padTop, 0, cssHeight);
  area.addColorStop(0, 'rgba(245, 189, 160, 0.26)');
  area.addColorStop(1, 'rgba(245, 189, 160, 0.02)');
  ctx.beginPath();
  ctx.moveTo(coords[0].x, coords[0].y);
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const cur = coords[i];
    const midX = (prev.x + cur.x) / 2;
    ctx.bezierCurveTo(midX, prev.y, midX, cur.y, cur.x, cur.y);
  }
  ctx.lineTo(coords[coords.length - 1].x, padTop + chartH);
  ctx.lineTo(coords[0].x, padTop + chartH);
  ctx.closePath();
  ctx.fillStyle = area;
  ctx.fill();

  // 折线
  ctx.beginPath();
  ctx.moveTo(coords[0].x, coords[0].y);
  for (let i = 1; i < coords.length; i += 1) {
    const prev = coords[i - 1];
    const cur = coords[i];
    const midX = (prev.x + cur.x) / 2;
    ctx.bezierCurveTo(midX, prev.y, midX, cur.y, cur.x, cur.y);
  }
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.8;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // 有支出的点
  points.forEach((p, index) => {
    if (p.value <= 0) return;
    const c = coords[index];
    ctx.beginPath();
    ctx.arc(c.x, c.y, 2.6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(240, 160, 130, 0.95)';
    ctx.stroke();
  });
}

function zhwInitEye() {
  const btn = document.getElementById('zhwEyeBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    zhwHomeState.masked = !zhwHomeState.masked;
    btn.title = zhwHomeState.masked ? '显示金额' : '隐藏金额';
    document.querySelectorAll('.zhw_ssj_period_vals b').forEach((el) => {
      const value = el.dataset.zhwAmount;
      el.textContent = zhwHomeState.masked ? '****' : zhwMoneyText(value);
    });
    zhwRenderAmounts();
  });
}

async function zhwInitHome() {
  zhwInitEye();
  const [overviewRes, trendRes] = await Promise.all([
    zhwRequest('/stat/overview'),
    zhwRequest('/stat/trend?days=30')
  ]);

  const overview = (overviewRes && overviewRes.data) || {};
  const trendList = (trendRes && trendRes.data && trendRes.data.list) || [];

  zhwHomeState.expense = Number(overview.expense || 0);
  zhwHomeState.income = Number(overview.income || 0);
  zhwHomeState.balance = Number(overview.balance || 0);
  zhwHomeState.monthExpense = zhwHomeState.expense;

  const { points } = zhwBuildMonthPoints(trendList);
  zhwHomeState.monthPoints = points;

  zhwRenderPeriods(overview, trendList);
  zhwRenderAmounts();
  zhwDrawChart(points);

  // 图表下方日期刻度
  const axis = document.getElementById('zhwChartAxis');
  if (axis) {
    axis.innerHTML = `<span>1日</span><span>8日</span><span>15日</span><span>22日</span><span>${points.length}日</span>`;
  }
}

let zhwChartResizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(zhwChartResizeTimer);
  zhwChartResizeTimer = setTimeout(() => zhwDrawChart(zhwHomeState.monthPoints), 200);
});

document.addEventListener('DOMContentLoaded', zhwInitHome);
