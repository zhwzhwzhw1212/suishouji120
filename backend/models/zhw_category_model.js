/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：分类数据模型 zhw_category
 */
const zhwPool = require('../config/zhw_db');

// 前台：按类型获取启用分类
async function zhwListCategories(type) {
  const params = [];
  let sql = 'SELECT * FROM zhw_category WHERE status = 1';
  if (type) {
    sql += ' AND type = ?';
    params.push(type);
  }
  sql += ' ORDER BY sort ASC';
  const [rows] = await zhwPool.query(sql, params);
  return rows;
}

// 按主键查询
async function zhwFindCategoryById(id) {
  const [rows] = await zhwPool.query('SELECT * FROM zhw_category WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

// 后台：统计数量
async function zhwCountCategories(kw, type) {
  const like = `%${kw || ''}%`;
  const params = [like];
  let sql = 'SELECT COUNT(*) AS total FROM zhw_category WHERE name LIKE ?';
  if (type) {
    sql += ' AND type = ?';
    params.push(type);
  }
  const [rows] = await zhwPool.query(sql, params);
  return rows[0].total;
}

// 后台：分页列表
async function zhwListCategoriesPage(kw, type, page, size) {
  const like = `%${kw || ''}%`;
  const params = [like];
  let sql = 'SELECT * FROM zhw_category WHERE name LIKE ?';
  if (type) {
    sql += ' AND type = ?';
    params.push(type);
  }
  sql += ' ORDER BY sort ASC, id ASC LIMIT ?, ?';
  params.push((page - 1) * size, size);
  const [rows] = await zhwPool.query(sql, params);
  return rows;
}

// 后台：新增分类
async function zhwCreateCategory(data) {
  const sql = `INSERT INTO zhw_category (name, icon, color, type, sort, status)
               VALUES (?, ?, ?, ?, ?, ?)`;
  const [result] = await zhwPool.query(sql, [
    data.name,
    data.icon,
    data.color,
    data.type,
    data.sort,
    data.status
  ]);
  return result.insertId;
}

// 后台：修改分类
async function zhwUpdateCategory(id, data) {
  await zhwPool.query(
    `UPDATE zhw_category SET name = ?, icon = ?, color = ?, type = ?, sort = ?, status = ? WHERE id = ?`,
    [data.name, data.icon, data.color, data.type, data.sort, data.status, id]
  );
}

// 后台：删除分类
async function zhwDeleteCategory(id) {
  await zhwPool.query('DELETE FROM zhw_category WHERE id = ?', [id]);
}

module.exports = {
  zhwListCategories,
  zhwFindCategoryById,
  zhwCountCategories,
  zhwListCategoriesPage,
  zhwCreateCategory,
  zhwUpdateCategory,
  zhwDeleteCategory
};
