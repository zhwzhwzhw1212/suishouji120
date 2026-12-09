/**
 * 姓名：张瀚文 | 学号：24002120120 | 时间：2026-12-04
 * 大模型：DeepSeek-V4.1-Flash
 * 说明：密码加盐散列工具（sha256），数据库中不保存明文密码
 */
const crypto = require('crypto');

// 生成 8 位随机盐值
function zhwCreateSalt() {
  return crypto.randomBytes(8).toString('hex');
}

// sha256(密码 + 盐)，与建库脚本中的测试数据保持一致
function zhwHashPassword(plain, salt) {
  return crypto.createHash('sha256').update(String(plain) + String(salt)).digest('hex');
}

module.exports = { zhwCreateSalt, zhwHashPassword };
