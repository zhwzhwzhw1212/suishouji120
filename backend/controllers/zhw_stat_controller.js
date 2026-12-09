/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：统计控制器（首页概览、分类占比、趋势、预算）
 */
const zhwRecordModel = require('../models/zhw_record_model');
const zhwBudgetModel = require('../models/zhw_budget_model');
const { zhwSuccess } = require('../utils/zhw_response');

const ZHW_DEMO_USER_ID = 2;

function zhwCurrentMonth(month) {
  if (month) return month;
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function zhwStatUserId(req) {
  return req.zhwUser ? Number(req.zhwUser.id) : ZHW_DEMO_USER_ID;
}

// GET /api/stat/overview?month=2026-12
async function zhwOverview(req, res) {
  const userId = zhwStatUserId(req);
  const month = zhwCurrentMonth(req.query.month);
  const summary = await zhwRecordModel.zhwMonthSummary(userId, month);
  const year = Number(month.slice(0, 4));
  const yearSummary = await zhwRecordModel.zhwYearSummary(userId, year);
  const budget = await zhwBudgetModel.zhwFindBudget(userId, month);
  return zhwSuccess(
    res,
    {
      month,
      expense: Number(summary.expense),
      income: Number(summary.income),
      balance: Number((summary.income - summary.expense).toFixed(2)),
      record_total: Number(summary.total),
      year,
      year_expense: Number(yearSummary.expense),
      year_income: Number(yearSummary.income),
      budget: budget ? Number(budget.amount) : 0,
      budget_remark: budget ? budget.remark : ''
    },
    '获取成功'
  );
}

// GET /api/stat/category?month=&type=1
async function zhwCategoryStat(req, res) {
  const userId = zhwStatUserId(req);
  const month = zhwCurrentMonth(req.query.month);
  const type = Number(req.query.type) || 1;
  const list = await zhwRecordModel.zhwCategoryStat(userId, month, type);
  const total = list.reduce((sum, item) => sum + Number(item.total), 0);
  return zhwSuccess(res, { month, type, total, list }, '获取成功');
}

// GET /api/stat/trend?days=7
async function zhwTrendStat(req, res) {
  const userId = zhwStatUserId(req);
  const days = Math.min(30, Math.max(3, Number(req.query.days) || 7));
  const list = await zhwRecordModel.zhwTrendStat(userId, days);
  return zhwSuccess(res, { days, list }, '获取成功');
}

// GET /api/stat/budget?month=2026-12
async function zhwBudgetInfo(req, res) {
  const userId = zhwStatUserId(req);
  const month = zhwCurrentMonth(req.query.month);
  const budget = await zhwBudgetModel.zhwFindBudget(userId, month);
  const summary = await zhwRecordModel.zhwMonthSummary(userId, month);
  const amount = budget ? Number(budget.amount) : 0;
  const used = Number(summary.expense);
  return zhwSuccess(
    res,
    {
      month,
      amount,
      used,
      remain: Number((amount - used).toFixed(2)),
      percent: amount > 0 ? Math.min(100, Number(((used / amount) * 100).toFixed(1))) : 0,
      remark: budget ? budget.remark : ''
    },
    '获取成功'
  );
}

// POST /api/stat/budget 保存预算（需登录）
async function zhwBudgetSave(req, res) {
  const { amount = 0, remark = '', month } = req.body || {};
  if (!(Number(amount) > 0)) return zhwSuccess(res, null, '请输入预算金额');
  const m = zhwCurrentMonth(month);
  await zhwBudgetModel.zhwSaveBudget(req.zhwUser.id, m, Number(amount), remark);
  return zhwSuccess(res, { month: m, amount: Number(amount) }, '预算已保存');
}

module.exports = { zhwOverview, zhwCategoryStat, zhwTrendStat, zhwBudgetInfo, zhwBudgetSave };
