/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：分类控制器
 */
const zhwCategoryModel = require('../models/zhw_category_model');
const { zhwSuccess } = require('../utils/zhw_response');

// GET /api/category/list?type=1
async function zhwCategoryList(req, res) {
  const type = req.query.type ? Number(req.query.type) : 0;
  const list = await zhwCategoryModel.zhwListCategories(type);
  return zhwSuccess(res, { list, total: list.length }, '获取成功');
}

module.exports = { zhwCategoryList };
