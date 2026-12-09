/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理路由 /api/admin（除登录外均需管理员 token）
 */
const express = require('express');
const zhwAdminController = require('../controllers/zhw_admin_controller');
const { zhwAdminAuth } = require('../middlewares/zhw_auth');

const zhwRouter = express.Router();

// 登录（无需 token）
zhwRouter.post('/login', zhwAdminController.zhwAdminLogin);

// 账目管理
zhwRouter.get('/records', zhwAdminAuth, zhwAdminController.zhwAdminRecordList);
zhwRouter.post('/records', zhwAdminAuth, zhwAdminController.zhwAdminRecordAdd);
zhwRouter.put('/records/:id', zhwAdminAuth, zhwAdminController.zhwAdminRecordUpdate);
zhwRouter.delete('/records/:id', zhwAdminAuth, zhwAdminController.zhwAdminRecordDelete);

// 分类管理
zhwRouter.get('/categories', zhwAdminAuth, zhwAdminController.zhwAdminCategoryList);
zhwRouter.post('/categories', zhwAdminAuth, zhwAdminController.zhwAdminCategoryAdd);
zhwRouter.put('/categories/:id', zhwAdminAuth, zhwAdminController.zhwAdminCategoryUpdate);
zhwRouter.delete('/categories/:id', zhwAdminAuth, zhwAdminController.zhwAdminCategoryDelete);

// 用户管理
zhwRouter.get('/users', zhwAdminAuth, zhwAdminController.zhwAdminUserList);
zhwRouter.post('/users', zhwAdminAuth, zhwAdminController.zhwAdminUserAdd);
zhwRouter.put('/users/:id', zhwAdminAuth, zhwAdminController.zhwAdminUserUpdate);
zhwRouter.delete('/users/:id', zhwAdminAuth, zhwAdminController.zhwAdminUserDelete);

// 仪表盘统计
zhwRouter.get('/stat/overview', zhwAdminAuth, zhwAdminController.zhwAdminStatOverview);
zhwRouter.get('/stat/category', zhwAdminAuth, zhwAdminController.zhwAdminStatCategory);
zhwRouter.get('/stat/trend', zhwAdminAuth, zhwAdminController.zhwAdminStatTrend);

module.exports = zhwRouter;
