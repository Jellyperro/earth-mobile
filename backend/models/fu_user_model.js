/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 用户数据访问层
 */
const fuPool = require('../config/fu_db');

async function fu_find_all_users() {
  const fuSql = `SELECT fu_id, fu_nickname, fu_role, fu_created_at
                 FROM fu_users
                 ORDER BY fu_id ASC`;
  const [fuRows] = await fuPool.query(fuSql);
  return fuRows;
}

async function fu_find_user_by_id(fuId) {
  const fuSql = `SELECT fu_id, fu_username, fu_nickname, fu_avatar, fu_role, fu_created_at
                 FROM fu_users WHERE fu_id = ?`;
  const [fuRows] = await fuPool.query(fuSql, [fuId]);
  return fuRows[0] || null;
}

module.exports = { fu_find_all_users, fu_find_user_by_id };
