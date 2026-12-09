/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：统一 JSON 响应格式 { code, msg, data }
 */

// 成功响应：code = 0
function zhwSuccess(res, data = null, msg = 'ok') {
  return res.json({ code: 0, msg, data });
}

// 失败响应：code 非 0，httpStatus 用于鉴权类错误
function zhwFail(res, msg = '操作失败', code = 1, httpStatus = 200) {
  return res.status(httpStatus).json({ code, msg, data: null });
}

module.exports = { zhwSuccess, zhwFail };
