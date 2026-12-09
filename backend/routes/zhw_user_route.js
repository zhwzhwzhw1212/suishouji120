/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：用户相关路由 /api/user
 */
const express = require('express');
const zhwUserController = require('../controllers/zhw_user_controller');
const { zhwAuth } = require('../middlewares/zhw_auth');

const zhwRouter = express.Router();

zhwRouter.get('/captcha', zhwUserController.zhwGetCaptcha);
zhwRouter.post('/register', zhwUserController.zhwRegister);
zhwRouter.post('/login', zhwUserController.zhwLogin);
zhwRouter.get('/info', zhwAuth, zhwUserController.zhwUserInfo);
zhwRouter.put('/info', zhwAuth, zhwUserController.zhwUpdateUserInfo);
zhwRouter.post('/logout', zhwAuth, zhwUserController.zhwLogout);

module.exports = zhwRouter;
