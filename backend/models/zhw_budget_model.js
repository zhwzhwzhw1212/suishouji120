/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：月度预算数据模型 zhw_budget
 */
const zhwPool = require('../config/zhw_db');

// 查询某月预算
async function zhwFindBudget(userId, month) {
  const [rows] = await zhwPool.query(
    'SELECT * FROM zhw_budget WHERE user_id = ? AND month = ? LIMIT 1',
    [userId, month]
  );
  return rows[0] || null;
}

// 保存预算（存在则更新）
async function zhwSaveBudget(userId, month, amount, remark) {
  const exists = await zhwFindBudget(userId, month);
  if (exists) {
    await zhwPool.query('UPDATE zhw_budget SET amount = ?, remark = ? WHERE id = ?', [
      amount,
      remark,
      exists.id
    ]);
    return exists.id;
  }
  const [result] = await zhwPool.query(
    'INSERT INTO zhw_budget (user_id, month, amount, remark) VALUES (?, ?, ?, ?)',
    [userId, month, amount, remark]
  );
  return result.insertId;
}

module.exports = { zhwFindBudget, zhwSaveBudget };
