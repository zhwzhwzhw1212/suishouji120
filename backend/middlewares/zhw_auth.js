/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：登录鉴权中间件，未登录返回 401，非管理员访问后台接口返回 403
 */
const { zhwVerifyToken } = require('../utils/zhw_token');
const { zhwFail } = require('../utils/zhw_response');

// 解析 Authorization: Bearer token
function zhwParseToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7);
  return req.query.token || '';
}

// 必须登录
function zhwAuth(req, res, next) {
  const payload = zhwVerifyToken(zhwParseToken(req));
  if (!payload) {
    return zhwFail(res, '未登录或登录已过期', 401, 401);
  }
  req.zhwUser = payload;
  return next();
}

// 必须为管理员
function zhwAdminAuth(req, res, next) {
  const payload = zhwVerifyToken(zhwParseToken(req));
  if (!payload) {
    return zhwFail(res, '未登录或登录已过期', 401, 401);
  }
  if (Number(payload.role) !== 1) {
    return zhwFail(res, '无后台管理权限', 403, 403);
  }
  req.zhwUser = payload;
  return next();
}

// 可选登录：有 token 则解析，无 token 也放行
function zhwOptionalAuth(req, res, next) {
  const payload = zhwVerifyToken(zhwParseToken(req));
  if (payload) req.zhwUser = payload;
  return next();
}

module.exports = { zhwAuth, zhwAdminAuth, zhwOptionalAuth, zhwParseToken };
