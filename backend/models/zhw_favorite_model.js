/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：账目收藏数据模型 zhw_favorite
 */
const zhwPool = require('../config/zhw_db');

// 收藏列表
async function zhwListFavorites(userId) {
  const [rows] = await zhwPool.query(
    `SELECT f.id AS favorite_id, f.created_at AS favorite_time,
            r.id, r.amount, r.type, r.title, r.remark, r.record_date,
            c.name AS category_name, c.color AS category_color, c.icon AS category_icon
     FROM zhw_favorite f
     JOIN zhw_record r ON r.id = f.record_id
     LEFT JOIN zhw_category c ON c.id = r.category_id
     WHERE f.user_id = ?
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return rows;
}

// 是否已收藏
async function zhwIsFavorite(userId, recordId) {
  const [rows] = await zhwPool.query(
    'SELECT id FROM zhw_favorite WHERE user_id = ? AND record_id = ? LIMIT 1',
    [userId, recordId]
  );
  return rows.length > 0;
}

// 切换收藏状态
async function zhwToggleFavorite(userId, recordId) {
  const exists = await zhwIsFavorite(userId, recordId);
  if (exists) {
    await zhwPool.query('DELETE FROM zhw_favorite WHERE user_id = ? AND record_id = ?', [
      userId,
      recordId
    ]);
    return { favorite: false };
  }
  await zhwPool.query('INSERT INTO zhw_favorite (user_id, record_id) VALUES (?, ?)', [
    userId,
    recordId
  ]);
  return { favorite: true };
}

module.exports = { zhwListFavorites, zhwIsFavorite, zhwToggleFavorite };
