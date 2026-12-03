/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 用户模型：fu_users 表的数据访问
 */
const fuPool = require('../config/fu_db');

// 对外返回的用户字段（不含密码）
const FU_PUBLIC_FIELDS = `
  u.fu_id,
  u.fu_username,
  u.fu_nickname,
  u.fu_email,
  u.fu_role,
  u.fu_avatar,
  u.fu_status,
  DATE_FORMAT(u.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at
`;

/**
 * 按用户名查询（含密码，用于登录）
 * @param {string} fuUsername
 * @returns {Promise<object|null>}
 */
async function fu_find_by_username(fuUsername) {
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_PUBLIC_FIELDS}, u.fu_password FROM fu_users u WHERE u.fu_username = ? LIMIT 1`,
    [fuUsername]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 按编号查询用户（不含密码）
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_find_by_id(fuId) {
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_PUBLIC_FIELDS} FROM fu_users u WHERE u.fu_id = ? LIMIT 1`,
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 创建用户
 * @param {object} fuData { fu_username, fu_password, fu_nickname, fu_email, fu_role, fu_status }
 * @returns {Promise<object|null>}
 */
async function fu_create(fuData) {
  const [fuResult] = await fuPool.query(
    `INSERT INTO fu_users (fu_username, fu_password, fu_nickname, fu_email, fu_role, fu_status)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      fuData.fu_username,
      fuData.fu_password,
      fuData.fu_nickname,
      fuData.fu_email || '',
      fuData.fu_role || 'user',
      fuData.fu_status === undefined ? 1 : fuData.fu_status
    ]
  );
  return fu_find_by_id(fuResult.insertId);
}

/**
 * 更新用户资料（昵称、邮箱）
 * @param {number} fuId
 * @param {object} fuData
 * @returns {Promise<object|null>}
 */
async function fu_update_profile(fuId, fuData) {
  const fuSets = [];
  const fuParams = [];
  if (fuData.fu_nickname !== undefined) {
    fuSets.push('fu_nickname = ?');
    fuParams.push(fuData.fu_nickname);
  }
  if (fuData.fu_email !== undefined) {
    fuSets.push('fu_email = ?');
    fuParams.push(fuData.fu_email);
  }
  if (fuSets.length) {
    fuParams.push(fuId);
    await fuPool.query(`UPDATE fu_users SET ${fuSets.join(', ')} WHERE fu_id = ?`, fuParams);
  }
  return fu_find_by_id(fuId);
}

/**
 * 管理员更新用户（昵称/邮箱/角色/状态/密码）
 * @param {number} fuId
 * @param {object} fuData
 * @returns {Promise<object|null>}
 */
async function fu_update_admin(fuId, fuData) {
  const fuSets = [];
  const fuParams = [];
  const fuMap = {
    fu_nickname: 'fu_nickname',
    fu_email: 'fu_email',
    fu_role: 'fu_role',
    fu_status: 'fu_status',
    fu_password: 'fu_password'
  };
  Object.keys(fuMap).forEach((fuKey) => {
    if (fuData[fuKey] !== undefined) {
      fuSets.push(`${fuMap[fuKey]} = ?`);
      fuParams.push(fuData[fuKey]);
    }
  });
  if (fuSets.length) {
    fuParams.push(fuId);
    await fuPool.query(`UPDATE fu_users SET ${fuSets.join(', ')} WHERE fu_id = ?`, fuParams);
  }
  return fu_find_by_id(fuId);
}

/**
 * 删除用户
 * @param {number} fuId
 * @returns {Promise<number>} 受影响行数
 */
async function fu_remove(fuId) {
  const [fuResult] = await fuPool.query('DELETE FROM fu_users WHERE fu_id = ?', [fuId]);
  return fuResult.affectedRows;
}

/**
 * 用户分页列表（管理员）
 * @param {object} fuOptions { fuKeyword, fuLimit, fuOffset }
 * @returns {Promise<Array>}
 */
async function fu_list(fuOptions) {
  const fuWhere = [];
  const fuParams = [];
  if (fuOptions.fuKeyword) {
    const fuLike = `%${fuOptions.fuKeyword}%`;
    fuWhere.push('(u.fu_username LIKE ? OR u.fu_nickname LIKE ? OR u.fu_email LIKE ?)');
    fuParams.push(fuLike, fuLike, fuLike);
  }
  const fuWhereSql = fuWhere.length ? `WHERE ${fuWhere.join(' AND ')}` : '';
  fuParams.push(fuOptions.fuLimit, fuOptions.fuOffset);
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_PUBLIC_FIELDS}
     FROM fu_users u
     ${fuWhereSql}
     ORDER BY u.fu_id DESC
     LIMIT ? OFFSET ?`,
    fuParams
  );
  return fuRows;
}

/**
 * 用户总数
 * @param {string} fuKeyword
 * @returns {Promise<number>}
 */
async function fu_count(fuKeyword) {
  const fuWhere = [];
  const fuParams = [];
  if (fuKeyword) {
    const fuLike = `%${fuKeyword}%`;
    fuWhere.push('(fu_username LIKE ? OR fu_nickname LIKE ? OR fu_email LIKE ?)');
    fuParams.push(fuLike, fuLike, fuLike);
  }
  const fuWhereSql = fuWhere.length ? `WHERE ${fuWhere.join(' AND ')}` : '';
  const [fuRows] = await fuPool.query(`SELECT COUNT(*) AS fu_total FROM fu_users ${fuWhereSql}`, fuParams);
  return Number(fuRows[0].fu_total);
}

/**
 * 用户总数（全局）
 * @returns {Promise<number>}
 */
async function fu_count_all() {
  const [fuRows] = await fuPool.query('SELECT COUNT(*) AS fu_total FROM fu_users');
  return Number(fuRows[0].fu_total);
}

module.exports = {
  fu_find_by_username,
  fu_find_by_id,
  fu_create,
  fu_update_profile,
  fu_update_admin,
  fu_remove,
  fu_list,
  fu_count,
  fu_count_all
};
