/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 评论模型：fu_comments 表的数据访问
 */
const fuPool = require('../config/fu_db');

// 评论对外字段
const FU_COMMENT_FIELDS = `
  cm.fu_id,
  cm.fu_target_type,
  cm.fu_target_id,
  cm.fu_user_id,
  cm.fu_content,
  DATE_FORMAT(cm.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at,
  u.fu_nickname AS fu_user_nickname,
  u.fu_avatar AS fu_user_avatar
`;

/**
 * 查询某个对象的评论列表
 * @param {string} fuTargetType image | story
 * @param {number} fuTargetId
 * @returns {Promise<Array>}
 */
async function fu_list_by_target(fuTargetType, fuTargetId) {
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_COMMENT_FIELDS}
     FROM fu_comments cm
     JOIN fu_users u ON u.fu_id = cm.fu_user_id
     WHERE cm.fu_target_type = ? AND cm.fu_target_id = ?
     ORDER BY cm.fu_id DESC`,
    [fuTargetType, fuTargetId]
  );
  return fuRows;
}

/**
 * 发表评论
 * @param {object} fuData { fu_target_type, fu_target_id, fu_user_id, fu_content }
 * @returns {Promise<number>} 评论主键
 */
async function fu_create(fuData) {
  const [fuResult] = await fuPool.query(
    `INSERT INTO fu_comments (fu_target_type, fu_target_id, fu_user_id, fu_content)
     VALUES (?, ?, ?, ?)`,
    [fuData.fu_target_type, fuData.fu_target_id, fuData.fu_user_id, fuData.fu_content]
  );
  return fuResult.insertId;
}

/**
 * 按编号查询单条评论（含用户昵称）
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_find_by_id(fuId) {
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_COMMENT_FIELDS}
     FROM fu_comments cm
     JOIN fu_users u ON u.fu_id = cm.fu_user_id
     WHERE cm.fu_id = ?
     LIMIT 1`,
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

module.exports = { fu_list_by_target, fu_create, fu_find_by_id };
