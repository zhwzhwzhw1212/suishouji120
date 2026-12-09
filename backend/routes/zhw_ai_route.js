/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：智能助手路由 /api/ai
 */
const express = require('express');
const zhwAiController = require('../controllers/zhw_ai_controller');
const { zhwOptionalAuth } = require('../middlewares/zhw_auth');

const zhwRouter = express.Router();

zhwRouter.post('/chat', zhwOptionalAuth, zhwAiController.zhwAiChat);
zhwRouter.get('/suggest', zhwOptionalAuth, zhwAiController.zhwAiSuggest);

module.exports = zhwRouter;
