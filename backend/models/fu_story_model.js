/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 故事模型：fu_stories 表的数据访问
 */
const fuPool = require('../config/fu_db');

// 列表字段
const FU_LIST_FIELDS = `
  s.fu_id,
  s.fu_title,
  s.fu_summary,
  s.fu_cover,
  s.fu_category_id,
  c.fu_name AS fu_category_name,
  u.fu_nickname AS fu_author_name,
  DATE_FORMAT(s.fu_published_at, '%Y-%m-%d %H:%i:%s') AS fu_published_at,
  s.fu_view_count
`;

// 管理端字段
const FU_ADMIN_FIELDS = `
  s.fu_id,
  s.fu_title,
  s.fu_category_id,
  c.fu_name AS fu_category_name,
  s.fu_summary,
  s.fu_content,
  s.fu_cover,
  s.fu_author_id,
  u.fu_nickname AS fu_author_name,
  DATE_FORMAT(s.fu_published_at, '%Y-%m-%d %H:%i:%s') AS fu_published_at,
  s.fu_view_count,
  s.fu_status,
  DATE_FORMAT(s.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at,
  DATE_FORMAT(s.fu_updated_at, '%Y-%m-%d %H:%i:%s') AS fu_updated_at
`;

/**
 * 拼接前台列表筛选条件
 * @param {object} fuOptions
 * @returns {{ fuWhereSql: string, fuParams: Array }}
 */
function fu_build_public_where(fuOptions) {
  const fuWhere = ['s.fu_status = 1'];
  const fuParams = [];
  if (fuOptions.fuCategoryId) {
    fuWhere.push('s.fu_category_id = ?');
    fuParams.push(fuOptions.fuCategoryId);
  }
  if (fuOptions.fuKeyword) {
    const fuLike = `%${fuOptions.fuKeyword}%`;
    fuWhere.push('(s.fu_title LIKE ? OR s.fu_summary LIKE ?)');
    fuParams.push(fuLike, fuLike);
  }
  return { fuWhereSql: `WHERE ${fuWhere.join(' AND ')}`, fuParams };
}

/**
 * 前台故事分页列表（仅发布）
 * @param {object} fuOptions
 * @returns {Promise<Array>}
 */
async function fu_list(fuOptions) {
  const { fuWhereSql, fuParams } = fu_build_public_where(fuOptions);
  fuParams.push(fuOptions.fuLimit, fuOptions.fuOffset);
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_LIST_FIELDS}
     FROM fu_stories s
     JOIN fu_categories c ON c.fu_id = s.fu_category_id
     JOIN fu_users u ON u.fu_id = s.fu_author_id
     ${fuWhereSql}
     ORDER BY s.fu_id DESC
     LIMIT ? OFFSET ?`,
    fuParams
  );
  return fuRows;
}

/**
 * 前台故事总数
 * @param {object} fuOptions
 * @returns {Promise<number>}
 */
async function fu_count(fuOptions) {
  const { fuWhereSql, fuParams } = fu_build_public_where(fuOptions);
  const [fuRows] = await fuPool.query(
    `SELECT COUNT(*) AS fu_total FROM fu_stories s ${fuWhereSql}`,
    fuParams
  );
  return Number(fuRows[0].fu_total);
}

/**
 * 前台故事详情（仅发布）
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_find_public_detail(fuId) {
  const [fuRows] = await fuPool.query(
    `SELECT
       s.fu_id,
       s.fu_title,
       s.fu_summary,
       s.fu_content,
       s.fu_cover,
       s.fu_category_id,
       c.fu_name AS fu_category_name,
       s.fu_author_id,
       u.fu_nickname AS fu_author_name,
       DATE_FORMAT(s.fu_published_at, '%Y-%m-%d %H:%i:%s') AS fu_published_at,
       s.fu_view_count,
       DATE_FORMAT(s.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at
     FROM fu_stories s
     JOIN fu_categories c ON c.fu_id = s.fu_category_id
     JOIN fu_users u ON u.fu_id = s.fu_author_id
     WHERE s.fu_id = ? AND s.fu_status = 1
     LIMIT 1`,
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 浏览量 +1（仅发布故事）
 * @param {number} fuId
 * @returns {Promise<number>}
 */
async function fu_increment_view(fuId) {
  const [fuResult] = await fuPool.query(
    'UPDATE fu_stories SET fu_view_count = fu_view_count + 1 WHERE fu_id = ? AND fu_status = 1',
    [fuId]
  );
  return fuResult.affectedRows;
}

/**
 * 判断故事是否存在
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_exist(fuId) {
  const [fuRows] = await fuPool.query(
    'SELECT fu_id, fu_status FROM fu_stories WHERE fu_id = ? LIMIT 1',
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 管理端故事分页列表（含下架）
 * @param {object} fuOptions
 * @returns {Promise<Array>}
 */
async function fu_list_admin(fuOptions) {
  const fuWhere = [];
  const fuParams = [];
  if (fuOptions.fuCategoryId) {
    fuWhere.push('s.fu_category_id = ?');
    fuParams.push(fuOptions.fuCategoryId);
  }
  if (fuOptions.fuKeyword) {
    const fuLike = `%${fuOptions.fuKeyword}%`;
    fuWhere.push('(s.fu_title LIKE ? OR s.fu_summary LIKE ?)');
    fuParams.push(fuLike, fuLike);
  }
  const fuWhereSql = fuWhere.length ? `WHERE ${fuWhere.join(' AND ')}` : '';
  fuParams.push(fuOptions.fuLimit, fuOptions.fuOffset);
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_ADMIN_FIELDS}
     FROM fu_stories s
     JOIN fu_categories c ON c.fu_id = s.fu_category_id
     JOIN fu_users u ON u.fu_id = s.fu_author_id
     ${fuWhereSql}
     ORDER BY s.fu_id DESC
     LIMIT ? OFFSET ?`,
    fuParams
  );
  return fuRows;
}

/**
 * 管理端故事总数
 * @param {object} fuOptions
 * @returns {Promise<number>}
 */
async function fu_count_admin(fuOptions) {
  const fuWhere = [];
  const fuParams = [];
  if (fuOptions.fuCategoryId) {
    fuWhere.push('fu_category_id = ?');
    fuParams.push(fuOptions.fuCategoryId);
  }
  if (fuOptions.fuKeyword) {
    const fuLike = `%${fuOptions.fuKeyword}%`;
    fuWhere.push('(fu_title LIKE ? OR fu_summary LIKE ?)');
    fuParams.push(fuLike, fuLike);
  }
  const fuWhereSql = fuWhere.length ? `WHERE ${fuWhere.join(' AND ')}` : '';
  const [fuRows] = await fuPool.query(
    `SELECT COUNT(*) AS fu_total FROM fu_stories ${fuWhereSql}`,
    fuParams
  );
  return Number(fuRows[0].fu_total);
}

/**
 * 管理端故事详情
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_find_admin(fuId) {
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_ADMIN_FIELDS}
     FROM fu_stories s
     JOIN fu_categories c ON c.fu_id = s.fu_category_id
     JOIN fu_users u ON u.fu_id = s.fu_author_id
     WHERE s.fu_id = ?
     LIMIT 1`,
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 新增故事
 * @param {object} fuData
 * @returns {Promise<object|null>}
 */
async function fu_create(fuData) {
  const [fuResult] = await fuPool.query(
    `INSERT INTO fu_stories
       (fu_title, fu_category_id, fu_summary, fu_content, fu_cover,
        fu_author_id, fu_published_at, fu_view_count, fu_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      fuData.fu_title,
      fuData.fu_category_id,
      fuData.fu_summary || '',
      fuData.fu_content || null,
      fuData.fu_cover || '',
      fuData.fu_author_id,
      fuData.fu_published_at || new Date(),
      fuData.fu_view_count || 0,
      fuData.fu_status === undefined ? 1 : fuData.fu_status
    ]
  );
  return fu_find_admin(fuResult.insertId);
}

/**
 * 修改故事
 * @param {number} fuId
 * @param {object} fuData
 * @returns {Promise<object|null>}
 */
async function fu_update(fuId, fuData) {
  const fuSets = [];
  const fuParams = [];
  const fuMap = {
    fu_title: 'fu_title',
    fu_category_id: 'fu_category_id',
    fu_summary: 'fu_summary',
    fu_content: 'fu_content',
    fu_cover: 'fu_cover',
    fu_author_id: 'fu_author_id',
    fu_published_at: 'fu_published_at',
    fu_status: 'fu_status'
  };
  Object.keys(fuMap).forEach((fuKey) => {
    if (fuData[fuKey] !== undefined) {
      fuSets.push(`${fuMap[fuKey]} = ?`);
      fuParams.push(fuData[fuKey]);
    }
  });
  if (fuSets.length) {
    fuParams.push(fuId);
    await fuPool.query(`UPDATE fu_stories SET ${fuSets.join(', ')} WHERE fu_id = ?`, fuParams);
  }
  return fu_find_admin(fuId);
}

/**
 * 删除故事
 * @param {number} fuId
 * @returns {Promise<number>}
 */
async function fu_remove(fuId) {
  const [fuResult] = await fuPool.query('DELETE FROM fu_stories WHERE fu_id = ?', [fuId]);
  return fuResult.affectedRows;
}

/**
 * 故事总数（全局）
 * @returns {Promise<number>}
 */
async function fu_count_all() {
  const [fuRows] = await fuPool.query('SELECT COUNT(*) AS fu_total FROM fu_stories');
  return Number(fuRows[0].fu_total);
}

/**
 * 统计某位作者的故事数量
 * @param {number} fuAuthorId
 * @returns {Promise<number>}
 */
async function fu_count_by_author(fuAuthorId) {
  const [fuRows] = await fuPool.query(
    'SELECT COUNT(*) AS fu_total FROM fu_stories WHERE fu_author_id = ?',
    [fuAuthorId]
  );
  return Number(fuRows[0].fu_total);
}

module.exports = {
  fu_list,
  fu_count,
  fu_find_public_detail,
  fu_increment_view,
  fu_exist,
  fu_list_admin,
  fu_count_admin,
  fu_find_admin,
  fu_create,
  fu_update,
  fu_remove,
  fu_count_all,
  fu_count_by_author
};
