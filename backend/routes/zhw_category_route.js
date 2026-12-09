/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：分类相关路由 /api/category
 */
const express = require('express');
const zhwCategoryController = require('../controllers/zhw_category_controller');

const zhwRouter = express.Router();

zhwRouter.get('/list', zhwCategoryController.zhwCategoryList);

module.exports = zhwRouter;
