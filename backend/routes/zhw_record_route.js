/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：账目相关路由 /api/record
 */
const express = require('express');
const zhwRecordController = require('../controllers/zhw_record_controller');
const { zhwAuth, zhwOptionalAuth } = require('../middlewares/zhw_auth');

const zhwRouter = express.Router();

zhwRouter.get('/list', zhwOptionalAuth, zhwRecordController.zhwRecordList);
zhwRouter.get('/detail', zhwOptionalAuth, zhwRecordController.zhwRecordDetail);
zhwRouter.get('/search', zhwOptionalAuth, zhwRecordController.zhwRecordSearch);
zhwRouter.get('/recent', zhwOptionalAuth, zhwRecordController.zhwRecordRecent);
zhwRouter.get('/favorite/list', zhwAuth, zhwRecordController.zhwFavoriteList);
zhwRouter.post('/favorite/toggle', zhwAuth, zhwRecordController.zhwFavoriteToggle);
zhwRouter.post('/add', zhwAuth, zhwRecordController.zhwRecordAdd);
zhwRouter.put('/update/:id', zhwAuth, zhwRecordController.zhwRecordUpdate);
zhwRouter.delete('/remove/:id', zhwAuth, zhwRecordController.zhwRecordRemove);

module.exports = zhwRouter;
