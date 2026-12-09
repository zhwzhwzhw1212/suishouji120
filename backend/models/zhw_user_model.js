/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：用户数据模型 zhw_user
 */
const zhwPool = require('../config/zhw_db');

// 按账号查询
async function zhwFindByUsername(username) {
  const [rows] = await zhwPool.query('SELECT * FROM zhw_user WHERE username = ? LIMIT 1', [username]);
  return rows[0] || null;
}

// 按主键查询
async function zhwFindById(id) {
  const [rows] = await zhwPool.query('SELECT * FROM zhw_user WHERE id = ? LIMIT 1', [id]);
  return rows[0] || null;
}

// 注册新用户
async function zhwCreateUser(data) {
  const sql = `INSERT INTO zhw_user (username, password, salt, nickname, email, phone)
               VALUES (?, ?, ?, ?, ?, ?)`;
  const [result] = await zhwPool.query(sql, [
    data.username,
    data.password,
    data.salt,
    data.nickname,
    data.email,
    data.phone
  ]);
  return result.insertId;
}

// 修改个人资料
async function zhwUpdateProfile(id, data) {
  const sql = `UPDATE zhw_user SET nickname = ?, email = ?, phone = ?, avatar = ? WHERE id = ?`;
  await zhwPool.query(sql, [data.nickname, data.email, data.phone, data.avatar, id]);
  return zhwFindById(id);
}

// 后台：统计用户数量
async function zhwCountUsers(kw) {
  const like = `%${kw || ''}%`;
  const [rows] = await zhwPool.query(
    'SELECT COUNT(*) AS total FROM zhw_user WHERE username LIKE ? OR nickname LIKE ?',
    [like, like]
  );
  return rows[0].total;
}

// 后台：用户列表（分页 + 搜索）
async function zhwListUsers(kw, page, size) {
  const like = `%${kw || ''}%`;
  const offset = (page - 1) * size;
  const [rows] = await zhwPool.query(
    `SELECT id, username, nickname, email, phone, role, status, created_at
     FROM zhw_user WHERE username LIKE ? OR nickname LIKE ?
     ORDER BY id ASC LIMIT ?, ?`,
    [like, like, offset, size]
  );
  return rows;
}

// 后台：新增用户
async function zhwAdminCreateUser(data) {
  const sql = `INSERT INTO zhw_user (username, password, salt, nickname, email, phone, role, status)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
  const [result] = await zhwPool.query(sql, [
    data.username,
    data.password,
    data.salt,
    data.nickname,
    data.email,
    data.phone,
    data.role,
    data.status
  ]);
  return result.insertId;
}

// 后台：修改用户
async function zhwAdminUpdateUser(id, data) {
  await zhwPool.query(
    `UPDATE zhw_user SET nickname = ?, email = ?, phone = ?, role = ?, status = ? WHERE id = ?`,
    [data.nickname, data.email, data.phone, data.role, data.status, id]
  );
}

// 后台：删除用户
async function zhwAdminDeleteUser(id) {
  await zhwPool.query('DELETE FROM zhw_user WHERE id = ?', [id]);
}

// 统计用户总数（仪表盘）
async function zhwCountAllUsers() {
  const [rows] = await zhwPool.query('SELECT COUNT(*) AS total FROM zhw_user');
  return rows[0].total;
}

module.exports = {
  zhwFindByUsername,
  zhwFindById,
  zhwCreateUser,
  zhwUpdateProfile,
  zhwCountUsers,
  zhwListUsers,
  zhwAdminCreateUser,
  zhwAdminUpdateUser,
  zhwAdminDeleteUser,
  zhwCountAllUsers
};
