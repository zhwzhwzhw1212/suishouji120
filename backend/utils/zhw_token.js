/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：登录 token 的签发与校验（JWT）
 */
const jwt = require('jsonwebtoken');

const zhwSecret = process.env.JWT_SECRET || 'zhw_suishouji_secret';

// 签发 token，有效期 7 天
function zhwSignToken(user) {
  return jwt.sign({ id: user.id, username: user.username, role: user.role }, zhwSecret, {
    expiresIn: '7d'
  });
}

// 校验 token，失败返回 null
function zhwVerifyToken(token) {
  try {
    return jwt.verify(token, zhwSecret);
  } catch (err) {
    return null;
  }
}

module.exports = { zhwSignToken, zhwVerifyToken };
