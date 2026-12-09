/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：Express 入口，托管 frontend 静态资源，统一 /api 前缀，端口 8120
 */
const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const zhwUserRoute = require('./routes/zhw_user_route');
const zhwCategoryRoute = require('./routes/zhw_category_route');
const zhwRecordRoute = require('./routes/zhw_record_route');
const zhwStatRoute = require('./routes/zhw_stat_route');
const zhwAiRoute = require('./routes/zhw_ai_route');
const zhwAdminRoute = require('./routes/zhw_admin_route');

const zhwApp = express();

// 课程作业：开放全部跨域访问
zhwApp.use(cors());
zhwApp.use(express.json({ limit: '2mb' }));
zhwApp.use(express.urlencoded({ extended: true }));

// 托管前端静态资源
zhwApp.use(express.static(path.join(__dirname, '..', 'frontend')));

// 接口路由
zhwApp.use('/api/user', zhwUserRoute);
zhwApp.use('/api/category', zhwCategoryRoute);
zhwApp.use('/api/record', zhwRecordRoute);
zhwApp.use('/api/stat', zhwStatRoute);
zhwApp.use('/api/ai', zhwAiRoute);
zhwApp.use('/api/admin', zhwAdminRoute);

// 接口 404
zhwApp.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: `接口不存在：${req.method} ${req.originalUrl}`, data: null });
});

// 统一错误处理
zhwApp.use((err, req, res, next) => {
  console.error('[zhw_server] 服务器异常：', err.message);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

const ZHW_PORT = Number(process.env.PORT) || 8120;
zhwApp.listen(ZHW_PORT, () => {
  console.log(`随手记服务已启动：http://localhost:${ZHW_PORT}`);
});
