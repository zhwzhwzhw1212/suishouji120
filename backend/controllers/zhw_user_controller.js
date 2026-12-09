/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：用户控制器（验证码、注册、登录、个人资料）
 */
const zhwUserModel = require('../models/zhw_user_model');
const { zhwSuccess, zhwFail } = require('../utils/zhw_response');
const { zhwCreateSalt, zhwHashPassword } = require('../utils/zhw_crypto');
const { zhwCreateCaptcha, zhwCheckCaptcha } = require('../utils/zhw_captcha');
const { zhwSignToken } = require('../utils/zhw_token');

const ZHW_USERNAME_REG = /^[a-zA-Z0-9_]{4,20}$/;
const ZHW_EMAIL_REG = /^[\w.-]+@[\w-]+(\.[\w-]+)+$/;
const ZHW_PHONE_REG = /^1[3-9]\d{9}$/;

// 去掉密码等敏感字段
function zhwSafeUser(user) {
  return {
    id: user.id,
    username: user.username,
    nickname: user.nickname,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    role: user.role,
    created_at: user.created_at
  };
}

// GET /api/user/captcha 图形验证码
async function zhwGetCaptcha(req, res) {
  const captcha = zhwCreateCaptcha();
  return zhwSuccess(res, captcha, '验证码生成成功');
}

// POST /api/user/register 注册
async function zhwRegister(req, res) {
  const { username = '', password = '', nickname = '', email = '', phone = '' } = req.body || {};
  if (!ZHW_USERNAME_REG.test(username)) {
    return zhwFail(res, '用户名需为 4-20 位字母、数字或下划线');
  }
  if (String(password).length < 6 || String(password).length > 16) {
    return zhwFail(res, '密码长度需为 6-16 位');
  }
  if (email && !ZHW_EMAIL_REG.test(email)) {
    return zhwFail(res, '邮箱格式不正确');
  }
  if (phone && !ZHW_PHONE_REG.test(phone)) {
    return zhwFail(res, '手机号格式不正确');
  }
  const exists = await zhwUserModel.zhwFindByUsername(username);
  if (exists) {
    return zhwFail(res, '用户名已被注册');
  }
  const salt = zhwCreateSalt();
  const id = await zhwUserModel.zhwCreateUser({
    username,
    password: zhwHashPassword(password, salt),
    salt,
    nickname: nickname || username,
    email,
    phone
  });
  const user = await zhwUserModel.zhwFindById(id);
  return zhwSuccess(
    res,
    { token: zhwSignToken(user), user: zhwSafeUser(user) },
    '注册成功'
  );
}

// POST /api/user/login 登录
async function zhwLogin(req, res) {
  const { username = '', password = '', captchaId = '', captchaCode = '' } = req.body || {};
  if (!username || !password) {
    return zhwFail(res, '请输入用户名和密码');
  }
  if (!zhwCheckCaptcha(captchaId, captchaCode)) {
    return zhwFail(res, '图形验证码错误或已过期');
  }
  const user = await zhwUserModel.zhwFindByUsername(username);
  if (!user || user.password !== zhwHashPassword(password, user.salt)) {
    return zhwFail(res, '用户名或密码错误');
  }
  if (Number(user.status) !== 1) {
    return zhwFail(res, '该账号已被禁用，请联系管理员');
  }
  return zhwSuccess(
    res,
    { token: zhwSignToken(user), user: zhwSafeUser(user) },
    '登录成功'
  );
}

// GET /api/user/info 当前登录用户
async function zhwUserInfo(req, res) {
  const user = await zhwUserModel.zhwFindById(req.zhwUser.id);
  if (!user) return zhwFail(res, '用户不存在', 404, 404);
  return zhwSuccess(res, zhwSafeUser(user), '获取成功');
}

// PUT /api/user/info 修改个人资料
async function zhwUpdateUserInfo(req, res) {
  const { nickname = '', email = '', phone = '', avatar = '' } = req.body || {};
  if (email && !ZHW_EMAIL_REG.test(email)) return zhwFail(res, '邮箱格式不正确');
  if (phone && !ZHW_PHONE_REG.test(phone)) return zhwFail(res, '手机号格式不正确');
  const user = await zhwUserModel.zhwUpdateProfile(req.zhwUser.id, {
    nickname,
    email,
    phone,
    avatar
  });
  return zhwSuccess(res, zhwSafeUser(user), '资料已更新');
}

// POST /api/user/logout 退出登录（前端清除 token）
async function zhwLogout(req, res) {
  return zhwSuccess(res, null, '已退出登录');
}

module.exports = {
  zhwGetCaptcha,
  zhwRegister,
  zhwLogin,
  zhwUserInfo,
  zhwUpdateUserInfo,
  zhwLogout,
  zhwSafeUser
};
