/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：统计相关路由 /api/stat
 */
const express = require('express');
const zhwStatController = require('../controllers/zhw_stat_controller');
const { zhwAuth, zhwOptionalAuth } = require('../middlewares/zhw_auth');

const zhwRouter = express.Router();

zhwRouter.get('/overview', zhwOptionalAuth, zhwStatController.zhwOverview);
zhwRouter.get('/category', zhwOptionalAuth, zhwStatController.zhwCategoryStat);
zhwRouter.get('/trend', zhwOptionalAuth, zhwStatController.zhwTrendStat);
zhwRouter.get('/budget', zhwOptionalAuth, zhwStatController.zhwBudgetInfo);
zhwRouter.post('/budget', zhwAuth, zhwStatController.zhwBudgetSave);

module.exports = zhwRouter;
