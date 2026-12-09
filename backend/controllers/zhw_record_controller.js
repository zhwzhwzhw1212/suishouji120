/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：账目控制器（列表、详情、搜索、增删改、收藏）
 */
const zhwRecordModel = require('../models/zhw_record_model');
const zhwFavoriteModel = require('../models/zhw_favorite_model');
const zhwCategoryModel = require('../models/zhw_category_model');
const { zhwSuccess, zhwFail } = require('../utils/zhw_response');

// 演示账号（未登录时浏览前台数据）
const ZHW_DEMO_USER_ID = 2;

function zhwPageParams(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const size = Math.min(50, Math.max(1, Number(query.size) || 10));
  return { page, size };
}

// 当前请求的归属用户
function zhwCurrentUserId(req) {
  return req.zhwUser ? Number(req.zhwUser.id) : ZHW_DEMO_USER_ID;
}

// GET /api/record/list 列表（分页 + 筛选）
async function zhwRecordList(req, res) {
  const { page, size } = zhwPageParams(req.query);
  const options = {
    userId: zhwCurrentUserId(req),
    page,
    size,
    type: req.query.type ? Number(req.query.type) : 0,
    categoryId: req.query.categoryId ? Number(req.query.categoryId) : 0,
    month: req.query.month || ''
  };
  const list = await zhwRecordModel.zhwListRecords(options);
  const total = await zhwRecordModel.zhwCountRecords(options);
  return zhwSuccess(res, { list, total, page, size, pages: Math.ceil(total / size) }, '获取成功');
}

// GET /api/record/detail?id=1 详情
async function zhwRecordDetail(req, res) {
  const id = Number(req.query.id);
  if (!id) return zhwFail(res, '缺少账目 id');
  const record = await zhwRecordModel.zhwFindRecordById(id);
  if (!record) return zhwFail(res, '账目不存在', 404, 404);
  const related = await zhwRecordModel.zhwRelatedRecords(record, 3);
  const favorite = req.zhwUser
    ? await zhwFavoriteModel.zhwIsFavorite(req.zhwUser.id, id)
    : false;
  return zhwSuccess(res, { record, related, favorite }, '获取成功');
}

// GET /api/record/search?kw=餐饮&page=1 搜索
async function zhwRecordSearch(req, res) {
  const { page, size } = zhwPageParams(req.query);
  const kw = String(req.query.kw || '').trim();
  if (!kw) return zhwSuccess(res, { list: [], total: 0, page, size, pages: 0 }, '请输入关键词');
  const options = { userId: zhwCurrentUserId(req), kw, page, size };
  const list = await zhwRecordModel.zhwListRecords(options);
  const total = await zhwRecordModel.zhwCountRecords(options);
  return zhwSuccess(res, { list, total, page, size, pages: Math.ceil(total / size) }, '搜索成功');
}

// GET /api/record/recent?limit=6 最近账目
async function zhwRecordRecent(req, res) {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 6));
  const list = await zhwRecordModel.zhwRecentRecords(zhwCurrentUserId(req), limit);
  return zhwSuccess(res, { list }, '获取成功');
}

// POST /api/record/add 新增账目（需登录）
async function zhwRecordAdd(req, res) {
  const body = req.body || {};
  const categoryId = Number(body.category_id);
  const amount = Number(body.amount);
  if (!categoryId) return zhwFail(res, '请选择分类');
  if (!(amount > 0)) return zhwFail(res, '金额必须大于 0');
  const category = await zhwCategoryModel.zhwFindCategoryById(categoryId);
  if (!category) return zhwFail(res, '分类不存在');
  const id = await zhwRecordModel.zhwCreateRecord({
    user_id: req.zhwUser.id,
    category_id: categoryId,
    type: Number(category.type),
    amount,
    title: body.title || category.name,
    remark: body.remark || '',
    account: body.account || '现金',
    tags: body.tags || '',
    record_date: body.record_date || new Date()
  });
  const record = await zhwRecordModel.zhwFindRecordById(id);
  return zhwSuccess(res, { record }, '记账成功');
}

// PUT /api/record/update/:id 修改账目（需登录）
async function zhwRecordUpdate(req, res) {
  const id = Number(req.params.id);
  const record = await zhwRecordModel.zhwFindRecordById(id);
  if (!record) return zhwFail(res, '账目不存在', 404, 404);
  if (Number(record.user_id) !== Number(req.zhwUser.id) && Number(req.zhwUser.role) !== 1) {
    return zhwFail(res, '无权修改他人账目', 403, 403);
  }
  const body = req.body || {};
  const categoryId = Number(body.category_id) || Number(record.category_id);
  const category = await zhwCategoryModel.zhwFindCategoryById(categoryId);
  if (!category) return zhwFail(res, '分类不存在');
  await zhwRecordModel.zhwUpdateRecord(id, {
    category_id: categoryId,
    type: Number(category.type),
    amount: Number(body.amount) > 0 ? Number(body.amount) : record.amount,
    title: body.title || record.title,
    remark: body.remark !== undefined ? body.remark : record.remark,
    account: body.account || record.account,
    tags: body.tags !== undefined ? body.tags : record.tags,
    record_date: body.record_date || record.record_date
  });
  return zhwSuccess(res, { record: await zhwRecordModel.zhwFindRecordById(id) }, '修改成功');
}

// DELETE /api/record/remove/:id 删除账目（需登录）
async function zhwRecordRemove(req, res) {
  const id = Number(req.params.id);
  const record = await zhwRecordModel.zhwFindRecordById(id);
  if (!record) return zhwFail(res, '账目不存在', 404, 404);
  if (Number(record.user_id) !== Number(req.zhwUser.id) && Number(req.zhwUser.role) !== 1) {
    return zhwFail(res, '无权删除他人账目', 403, 403);
  }
  await zhwRecordModel.zhwDeleteRecord(id);
  return zhwSuccess(res, null, '删除成功');
}

// GET /api/record/favorite/list 收藏列表（需登录）
async function zhwFavoriteList(req, res) {
  const list = await zhwFavoriteModel.zhwListFavorites(req.zhwUser.id);
  return zhwSuccess(res, { list, total: list.length }, '获取成功');
}

// POST /api/record/favorite/toggle 切换收藏（需登录）
async function zhwFavoriteToggle(req, res) {
  const recordId = Number((req.body || {}).record_id);
  if (!recordId) return zhwFail(res, '缺少账目 id');
  const record = await zhwRecordModel.zhwFindRecordById(recordId);
  if (!record) return zhwFail(res, '账目不存在', 404, 404);
  const result = await zhwFavoriteModel.zhwToggleFavorite(req.zhwUser.id, recordId);
  return zhwSuccess(res, result, result.favorite ? '已收藏' : '已取消收藏');
}

module.exports = {
  zhwRecordList,
  zhwRecordDetail,
  zhwRecordSearch,
  zhwRecordRecent,
  zhwRecordAdd,
  zhwRecordUpdate,
  zhwRecordRemove,
  zhwFavoriteList,
  zhwFavoriteToggle
};
