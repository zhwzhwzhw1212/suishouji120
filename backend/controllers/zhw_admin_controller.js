/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理控制器（三个实体 CRUD + 搜索 + 分页 + 仪表盘统计）
 */
const zhwUserModel = require('../models/zhw_user_model');
const zhwCategoryModel = require('../models/zhw_category_model');
const zhwRecordModel = require('../models/zhw_record_model');
const { zhwSuccess, zhwFail } = require('../utils/zhw_response');
const { zhwCreateSalt, zhwHashPassword } = require('../utils/zhw_crypto');
const { zhwSignToken } = require('../utils/zhw_token');

function zhwPageParams(query) {
  const page = Math.max(1, Number(query.page) || 1);
  const size = Math.min(50, Math.max(1, Number(query.size) || 10));
  return { page, size };
}

// POST /api/admin/login 后台登录（仅管理员）
async function zhwAdminLogin(req, res) {
  const { username = '', password = '' } = req.body || {};
  const user = await zhwUserModel.zhwFindByUsername(username);
  if (!user || user.password !== zhwHashPassword(password, user.salt)) {
    return zhwFail(res, '账号或密码错误');
  }
  if (Number(user.role) !== 1) return zhwFail(res, '该账号不是管理员账号');
  if (Number(user.status) !== 1) return zhwFail(res, '该账号已被禁用');
  return zhwSuccess(
    res,
    { token: zhwSignToken(user), admin: { id: user.id, username: user.username, nickname: user.nickname } },
    '登录成功'
  );
}

// ------------------------- 账目管理 -------------------------
async function zhwAdminRecordList(req, res) {
  const { page, size } = zhwPageParams(req.query);
  const options = {
    page,
    size,
    kw: String(req.query.kw || '').trim(),
    type: req.query.type ? Number(req.query.type) : 0
  };
  const list = await zhwRecordModel.zhwListRecords(options);
  const total = await zhwRecordModel.zhwCountRecords(options);
  return zhwSuccess(res, { list, total, page, size, pages: Math.ceil(total / size) }, '获取成功');
}

async function zhwAdminRecordAdd(req, res) {
  const body = req.body || {};
  const category = await zhwCategoryModel.zhwFindCategoryById(Number(body.category_id));
  if (!category) return zhwFail(res, '分类不存在');
  if (!(Number(body.amount) > 0)) return zhwFail(res, '金额必须大于 0');
  const id = await zhwRecordModel.zhwCreateRecord({
    user_id: Number(body.user_id) || 2,
    category_id: category.id,
    type: Number(category.type),
    amount: Number(body.amount),
    title: body.title || category.name,
    remark: body.remark || '',
    account: body.account || '现金',
    tags: body.tags || '',
    record_date: body.record_date || new Date()
  });
  const record = await zhwRecordModel.zhwFindRecordById(id);
  return zhwSuccess(res, { record }, '新增成功');
}

async function zhwAdminRecordUpdate(req, res) {
  const id = Number(req.params.id);
  const record = await zhwRecordModel.zhwFindRecordById(id);
  if (!record) return zhwFail(res, '账目不存在', 404, 404);
  const body = req.body || {};
  const category = await zhwCategoryModel.zhwFindCategoryById(
    Number(body.category_id) || Number(record.category_id)
  );
  if (!category) return zhwFail(res, '分类不存在');
  await zhwRecordModel.zhwUpdateRecord(id, {
    category_id: category.id,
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

async function zhwAdminRecordDelete(req, res) {
  const id = Number(req.params.id);
  const record = await zhwRecordModel.zhwFindRecordById(id);
  if (!record) return zhwFail(res, '账目不存在', 404, 404);
  await zhwRecordModel.zhwDeleteRecord(id);
  return zhwSuccess(res, null, '删除成功');
}

// ------------------------- 分类管理 -------------------------
async function zhwAdminCategoryList(req, res) {
  const { page, size } = zhwPageParams(req.query);
  const kw = String(req.query.kw || '').trim();
  const type = req.query.type ? Number(req.query.type) : 0;
  const list = await zhwCategoryModel.zhwListCategoriesPage(kw, type, page, size);
  const total = await zhwCategoryModel.zhwCountCategories(kw, type);
  return zhwSuccess(res, { list, total, page, size, pages: Math.ceil(total / size) }, '获取成功');
}

async function zhwAdminCategoryAdd(req, res) {
  const body = req.body || {};
  if (!body.name) return zhwFail(res, '分类名称不能为空');
  const id = await zhwCategoryModel.zhwCreateCategory({
    name: body.name,
    icon: body.icon || 'moren',
    color: body.color || '#ff7a2f',
    type: Number(body.type) || 1,
    sort: Number(body.sort) || 99,
    status: body.status === undefined ? 1 : Number(body.status)
  });
  const category = await zhwCategoryModel.zhwFindCategoryById(id);
  return zhwSuccess(res, { category }, '新增成功');
}

async function zhwAdminCategoryUpdate(req, res) {
  const id = Number(req.params.id);
  const category = await zhwCategoryModel.zhwFindCategoryById(id);
  if (!category) return zhwFail(res, '分类不存在', 404, 404);
  const body = req.body || {};
  await zhwCategoryModel.zhwUpdateCategory(id, {
    name: body.name || category.name,
    icon: body.icon || category.icon,
    color: body.color || category.color,
    type: Number(body.type) || Number(category.type),
    sort: body.sort !== undefined ? Number(body.sort) : category.sort,
    status: body.status !== undefined ? Number(body.status) : category.status
  });
  return zhwSuccess(res, { category: await zhwCategoryModel.zhwFindCategoryById(id) }, '修改成功');
}

async function zhwAdminCategoryDelete(req, res) {
  const id = Number(req.params.id);
  const category = await zhwCategoryModel.zhwFindCategoryById(id);
  if (!category) return zhwFail(res, '分类不存在', 404, 404);
  await zhwCategoryModel.zhwDeleteCategory(id);
  return zhwSuccess(res, null, '删除成功');
}

// ------------------------- 用户管理 -------------------------
async function zhwAdminUserList(req, res) {
  const { page, size } = zhwPageParams(req.query);
  const kw = String(req.query.kw || '').trim();
  const list = await zhwUserModel.zhwListUsers(kw, page, size);
  const total = await zhwUserModel.zhwCountUsers(kw);
  return zhwSuccess(res, { list, total, page, size, pages: Math.ceil(total / size) }, '获取成功');
}

async function zhwAdminUserAdd(req, res) {
  const body = req.body || {};
  if (!/^[a-zA-Z0-9_]{4,20}$/.test(body.username || '')) {
    return zhwFail(res, '用户名需为 4-20 位字母、数字或下划线');
  }
  if (String(body.password || '').length < 6) return zhwFail(res, '密码长度不能少于 6 位');
  const exists = await zhwUserModel.zhwFindByUsername(body.username);
  if (exists) return zhwFail(res, '用户名已存在');
  const salt = zhwCreateSalt();
  const id = await zhwUserModel.zhwAdminCreateUser({
    username: body.username,
    password: zhwHashPassword(body.password, salt),
    salt,
    nickname: body.nickname || body.username,
    email: body.email || '',
    phone: body.phone || '',
    role: Number(body.role) || 0,
    status: body.status === undefined ? 1 : Number(body.status)
  });
  const user = await zhwUserModel.zhwFindById(id);
  return zhwSuccess(res, { user: { ...user, password: undefined, salt: undefined } }, '新增成功');
}

async function zhwAdminUserUpdate(req, res) {
  const id = Number(req.params.id);
  const user = await zhwUserModel.zhwFindById(id);
  if (!user) return zhwFail(res, '用户不存在', 404, 404);
  const body = req.body || {};
  await zhwUserModel.zhwAdminUpdateUser(id, {
    nickname: body.nickname || user.nickname,
    email: body.email !== undefined ? body.email : user.email,
    phone: body.phone !== undefined ? body.phone : user.phone,
    role: body.role !== undefined ? Number(body.role) : user.role,
    status: body.status !== undefined ? Number(body.status) : user.status
  });
  const updated = await zhwUserModel.zhwFindById(id);
  return zhwSuccess(res, { user: { ...updated, password: undefined, salt: undefined } }, '修改成功');
}

async function zhwAdminUserDelete(req, res) {
  const id = Number(req.params.id);
  const user = await zhwUserModel.zhwFindById(id);
  if (!user) return zhwFail(res, '用户不存在', 404, 404);
  if (Number(user.role) === 1) return zhwFail(res, '管理员账号不允许删除');
  await zhwUserModel.zhwAdminDeleteUser(id);
  return zhwSuccess(res, null, '删除成功');
}

// ------------------------- 仪表盘统计 -------------------------
async function zhwAdminStatOverview(req, res) {
  const overview = await zhwRecordModel.zhwAdminOverview();
  return zhwSuccess(res, overview, '获取成功');
}

async function zhwAdminStatCategory(req, res) {
  const list = await zhwRecordModel.zhwAdminCategoryStat();
  return zhwSuccess(res, { list }, '获取成功');
}

async function zhwAdminStatTrend(req, res) {
  const list = await zhwRecordModel.zhwAdminTrendStat();
  return zhwSuccess(res, { list }, '获取成功');
}

module.exports = {
  zhwAdminLogin,
  zhwAdminRecordList,
  zhwAdminRecordAdd,
  zhwAdminRecordUpdate,
  zhwAdminRecordDelete,
  zhwAdminCategoryList,
  zhwAdminCategoryAdd,
  zhwAdminCategoryUpdate,
  zhwAdminCategoryDelete,
  zhwAdminUserList,
  zhwAdminUserAdd,
  zhwAdminUserUpdate,
  zhwAdminUserDelete,
  zhwAdminStatOverview,
  zhwAdminStatCategory,
  zhwAdminStatTrend
};
