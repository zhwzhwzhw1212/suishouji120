/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：账目数据模型 zhw_record（含统计查询）
 */
const zhwPool = require('../config/zhw_db');

const ZHW_RECORD_FIELDS = `r.id, r.user_id, r.category_id, r.type, r.amount, r.title, r.remark,
  r.account, r.tags, r.record_date, r.created_at,
  c.name AS category_name, c.icon AS category_icon, c.color AS category_color,
  u.nickname AS user_nickname`;

const ZHW_RECORD_JOIN = `FROM zhw_record r
  LEFT JOIN zhw_category c ON c.id = r.category_id
  LEFT JOIN zhw_user u ON u.id = r.user_id`;

// 组装列表查询条件
function zhwBuildWhere(options) {
  const where = [];
  const params = [];
  if (options.userId) {
    where.push('r.user_id = ?');
    params.push(options.userId);
  }
  if (options.type) {
    where.push('r.type = ?');
    params.push(options.type);
  }
  if (options.categoryId) {
    where.push('r.category_id = ?');
    params.push(options.categoryId);
  }
  if (options.month) {
    where.push("DATE_FORMAT(r.record_date, '%Y-%m') = ?");
    params.push(options.month);
  }
  if (options.kw) {
    where.push('(r.title LIKE ? OR r.remark LIKE ? OR c.name LIKE ?)');
    const like = `%${options.kw}%`;
    params.push(like, like, like);
  }
  return { sql: where.length ? `WHERE ${where.join(' AND ')}` : '', params };
}

// 列表（分页）
async function zhwListRecords(options) {
  const { sql: whereSql, params } = zhwBuildWhere(options);
  const sql = `SELECT ${ZHW_RECORD_FIELDS} ${ZHW_RECORD_JOIN} ${whereSql}
               ORDER BY r.record_date DESC LIMIT ?, ?`;
  const [rows] = await zhwPool.query(sql, [...params, (options.page - 1) * options.size, options.size]);
  return rows;
}

// 列表总数
async function zhwCountRecords(options) {
  const { sql: whereSql, params } = zhwBuildWhere(options);
  const [rows] = await zhwPool.query(`SELECT COUNT(*) AS total ${ZHW_RECORD_JOIN} ${whereSql}`, params);
  return rows[0].total;
}

// 详情
async function zhwFindRecordById(id) {
  const [rows] = await zhwPool.query(
    `SELECT ${ZHW_RECORD_FIELDS} ${ZHW_RECORD_JOIN} WHERE r.id = ? LIMIT 1`,
    [id]
  );
  return rows[0] || null;
}

// 同分类推荐
async function zhwRelatedRecords(record, limit) {
  const [rows] = await zhwPool.query(
    `SELECT ${ZHW_RECORD_FIELDS} ${ZHW_RECORD_JOIN}
     WHERE r.category_id = ? AND r.id <> ? ORDER BY r.record_date DESC LIMIT ?`,
    [record.category_id, record.id, limit]
  );
  return rows;
}

// 最近账目
async function zhwRecentRecords(userId, limit) {
  const [rows] = await zhwPool.query(
    `SELECT ${ZHW_RECORD_FIELDS} ${ZHW_RECORD_JOIN}
     WHERE r.user_id = ? ORDER BY r.record_date DESC LIMIT ?`,
    [userId, limit]
  );
  return rows;
}

// 新增账目
async function zhwCreateRecord(data) {
  const sql = `INSERT INTO zhw_record
    (user_id, category_id, type, amount, title, remark, account, tags, record_date)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
  const [result] = await zhwPool.query(sql, [
    data.user_id,
    data.category_id,
    data.type,
    data.amount,
    data.title,
    data.remark,
    data.account,
    data.tags,
    data.record_date
  ]);
  return result.insertId;
}

// 修改账目
async function zhwUpdateRecord(id, data) {
  const sql = `UPDATE zhw_record SET category_id = ?, type = ?, amount = ?, title = ?,
               remark = ?, account = ?, tags = ?, record_date = ? WHERE id = ?`;
  await zhwPool.query(sql, [
    data.category_id,
    data.type,
    data.amount,
    data.title,
    data.remark,
    data.account,
    data.tags,
    data.record_date,
    id
  ]);
}

// 删除账目
async function zhwDeleteRecord(id) {
  await zhwPool.query('DELETE FROM zhw_record WHERE id = ?', [id]);
}

// 某月收支汇总
async function zhwMonthSummary(userId, month) {
  const [rows] = await zhwPool.query(
    `SELECT
       IFNULL(SUM(CASE WHEN type = 1 THEN amount ELSE 0 END), 0) AS expense,
       IFNULL(SUM(CASE WHEN type = 2 THEN amount ELSE 0 END), 0) AS income,
       COUNT(*) AS total
     FROM zhw_record
     WHERE user_id = ? AND DATE_FORMAT(record_date, '%Y-%m') = ?`,
    [userId, month]
  );
  return rows[0];
}

// 某年收支汇总
async function zhwYearSummary(userId, year) {
  const [rows] = await zhwPool.query(
    `SELECT
       IFNULL(SUM(CASE WHEN type = 1 THEN amount ELSE 0 END), 0) AS expense,
       IFNULL(SUM(CASE WHEN type = 2 THEN amount ELSE 0 END), 0) AS income,
       COUNT(*) AS total
     FROM zhw_record
     WHERE user_id = ? AND YEAR(record_date) = ?`,
    [userId, year]
  );
  return rows[0];
}

// 某月分类占比
async function zhwCategoryStat(userId, month, type) {
  const [rows] = await zhwPool.query(
    `SELECT c.id, c.name, c.color, IFNULL(SUM(r.amount), 0) AS total, COUNT(r.id) AS num
     FROM zhw_record r
     LEFT JOIN zhw_category c ON c.id = r.category_id
     WHERE r.user_id = ? AND DATE_FORMAT(r.record_date, '%Y-%m') = ? AND r.type = ?
     GROUP BY c.id, c.name, c.color
     ORDER BY total DESC`,
    [userId, month, type]
  );
  return rows;
}

// 近 N 天收支趋势
async function zhwTrendStat(userId, days) {
  const [rows] = await zhwPool.query(
    `SELECT DATE_FORMAT(record_date, '%m-%d') AS day,
            IFNULL(SUM(CASE WHEN type = 1 THEN amount ELSE 0 END), 0) AS expense,
            IFNULL(SUM(CASE WHEN type = 2 THEN amount ELSE 0 END), 0) AS income
     FROM zhw_record
     WHERE user_id = ? AND record_date >= DATE_SUB(CURDATE(), INTERVAL ? DAY)
     GROUP BY DATE_FORMAT(record_date, '%m-%d')
     ORDER BY day ASC`,
    [userId, days - 1]
  );
  return rows;
}

// 后台：全站统计
async function zhwAdminOverview() {
  const [[recordStat]] = await zhwPool.query(
    `SELECT COUNT(*) AS total,
            IFNULL(SUM(CASE WHEN type = 1 THEN amount ELSE 0 END), 0) AS expense,
            IFNULL(SUM(CASE WHEN type = 2 THEN amount ELSE 0 END), 0) AS income,
            IFNULL(SUM(amount), 0) AS amount_total
     FROM zhw_record`
  );
  const [[userStat]] = await zhwPool.query('SELECT COUNT(*) AS total FROM zhw_user');
  const [[catStat]] = await zhwPool.query('SELECT COUNT(*) AS total FROM zhw_category');
  const [[todayStat]] = await zhwPool.query(
    'SELECT COUNT(*) AS total FROM zhw_record WHERE DATE(created_at) = CURDATE()'
  );
  return {
    record_total: recordStat.total,
    expense: Number(recordStat.expense),
    income: Number(recordStat.income),
    amount_total: Number(recordStat.amount_total),
    user_total: userStat.total,
    category_total: catStat.total,
    today_total: todayStat.total
  };
}

// 后台：各分类账目数量（图表）
async function zhwAdminCategoryStat() {
  const [rows] = await zhwPool.query(
    `SELECT c.name, c.color, COUNT(r.id) AS num, IFNULL(SUM(r.amount), 0) AS total
     FROM zhw_category c LEFT JOIN zhw_record r ON r.category_id = c.id
     GROUP BY c.id, c.name, c.color
     ORDER BY num DESC`
  );
  return rows;
}

// 后台：近 7 天新增账目（图表）
async function zhwAdminTrendStat() {
  const [rows] = await zhwPool.query(
    `SELECT DATE_FORMAT(record_date, '%m-%d') AS day, COUNT(*) AS num, IFNULL(SUM(amount), 0) AS total
     FROM zhw_record
     WHERE record_date >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY DATE_FORMAT(record_date, '%m-%d')
     ORDER BY day ASC`
  );
  return rows;
}

module.exports = {
  zhwListRecords,
  zhwCountRecords,
  zhwFindRecordById,
  zhwRelatedRecords,
  zhwRecentRecords,
  zhwCreateRecord,
  zhwUpdateRecord,
  zhwDeleteRecord,
  zhwMonthSummary,
  zhwYearSummary,
  zhwCategoryStat,
  zhwTrendStat,
  zhwAdminOverview,
  zhwAdminCategoryStat,
  zhwAdminTrendStat
};
