/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 令牌模型：fu_tokens 表的数据访问
 */
const fuPool = require('../config/fu_db');

/**
 * 写入登录令牌
 * @param {number} fuUserId
 * @param {string} fuToken
 * @param {Date} fuExpiresAt
 * @returns {Promise<number>} 令牌主键
 */
async function fu_create(fuUserId, fuToken, fuExpiresAt) {
  const [fuResult] = await fuPool.query(
    'INSERT INTO fu_tokens (fu_user_id, fu_token, fu_expires_at) VALUES (?, ?, ?)',
    [fuUserId, fuToken, fuExpiresAt]
  );
  return fuResult.insertId;
}

/**
 * 删除指定令牌（退出登录）
 * @param {string} fuToken
 * @returns {Promise<number>} 受影响行数
 */
async function fu_remove(fuToken) {
  const [fuResult] = await fuPool.query('DELETE FROM fu_tokens WHERE fu_token = ?', [fuToken]);
  return fuResult.affectedRows;
}

/**
 * 清理已过期令牌
 * @returns {Promise<number>}
 */
async function fu_remove_expired() {
  const [fuResult] = await fuPool.query('DELETE FROM fu_tokens WHERE fu_expires_at <= NOW()');
  return fuResult.affectedRows;
}

module.exports = { fu_create, fu_remove, fu_remove_expired };
