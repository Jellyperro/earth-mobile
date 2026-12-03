/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 鉴权工具：scrypt 密码哈希与校验、随机令牌生成、令牌过期时间计算
 */
const fuCrypto = require('crypto');

// 登录令牌有效期（天）
const FU_TOKEN_DAYS = 7;

/**
 * 生成密码哈希，格式：scrypt$<32位十六进制盐>$<128位十六进制哈希>
 * @param {string} fuPassword 明文密码
 * @returns {string}
 */
function fu_hash_password(fuPassword) {
  const fuSalt = fuCrypto.randomBytes(16).toString('hex');
  const fuHash = fuCrypto.scryptSync(String(fuPassword), fuSalt, 64).toString('hex');
  return `scrypt$${fuSalt}$${fuHash}`;
}

/**
 * 校验明文密码与数据库中的哈希是否一致
 * @param {string} fuPassword 明文密码
 * @param {string} fuStored 数据库存储的哈希
 * @returns {boolean}
 */
function fu_verify_password(fuPassword, fuStored) {
  if (typeof fuStored !== 'string') return false;
  const fuParts = fuStored.split('$');
  if (fuParts.length !== 3 || fuParts[0] !== 'scrypt') return false;
  const fuSalt = fuParts[1];
  const fuHash = fuParts[2];
  if (!/^[0-9a-f]{32}$/i.test(fuSalt) || !/^[0-9a-f]{128}$/i.test(fuHash)) return false;
  let fuCalculated = '';
  try {
    fuCalculated = fuCrypto.scryptSync(String(fuPassword), fuSalt, 64).toString('hex');
  } catch (fuErr) {
    return false;
  }
  const fuHashBuffer = Buffer.from(fuHash, 'hex');
  const fuCalcBuffer = Buffer.from(fuCalculated, 'hex');
  if (fuHashBuffer.length !== fuCalcBuffer.length) return false;
  return fuCrypto.timingSafeEqual(fuHashBuffer, fuCalcBuffer);
}

/**
 * 生成 64 位十六进制随机令牌
 * @returns {string}
 */
function fu_generate_token() {
  return fuCrypto.randomBytes(32).toString('hex');
}

/**
 * 计算令牌过期时间
 * @param {number} fuDays 有效天数，默认 7 天
 * @returns {Date}
 */
function fu_token_expires_at(fuDays = FU_TOKEN_DAYS) {
  return new Date(Date.now() + fuDays * 24 * 60 * 60 * 1000);
}

module.exports = {
  FU_TOKEN_DAYS,
  fu_hash_password,
  fu_verify_password,
  fu_generate_token,
  fu_token_expires_at
};
