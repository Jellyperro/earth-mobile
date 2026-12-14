/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 影像模型：fu_images 表的数据访问
 */
const fuPool = require('../config/fu_db');

// 列表字段
const FU_LIST_FIELDS = `
  i.fu_id,
  i.fu_title,
  i.fu_image,
  i.fu_category_id,
  c.fu_name AS fu_category_name,
  i.fu_satellite,
  i.fu_location,
  DATE_FORMAT(i.fu_captured_at, '%Y-%m-%d') AS fu_captured_at,
  i.fu_view_count
`;

// 管理端字段
const FU_ADMIN_FIELDS = `
  i.fu_id,
  i.fu_title,
  i.fu_category_id,
  c.fu_name AS fu_category_name,
  i.fu_satellite,
  i.fu_location,
  DATE_FORMAT(i.fu_captured_at, '%Y-%m-%d') AS fu_captured_at,
  i.fu_description,
  i.fu_image,
  i.fu_view_count,
  i.fu_ai_summary,
  i.fu_status,
  DATE_FORMAT(i.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at,
  DATE_FORMAT(i.fu_updated_at, '%Y-%m-%d %H:%i:%s') AS fu_updated_at
`;

/**
 * 拼接前台列表的筛选条件
 * @param {object} fuOptions
 * @returns {{ fuWhereSql: string, fuParams: Array }}
 */
function fu_build_public_where(fuOptions) {
  const fuWhere = ['i.fu_status = 1'];
  const fuParams = [];
  if (fuOptions.fuCategoryId) {
    fuWhere.push('i.fu_category_id = ?');
    fuParams.push(fuOptions.fuCategoryId);
  }
  if (fuOptions.fuKeyword) {
    const fuLike = `%${fuOptions.fuKeyword}%`;
    fuWhere.push('(i.fu_title LIKE ? OR i.fu_location LIKE ? OR i.fu_satellite LIKE ? OR i.fu_description LIKE ?)');
    fuParams.push(fuLike, fuLike, fuLike, fuLike);
  }
  return { fuWhereSql: `WHERE ${fuWhere.join(' AND ')}`, fuParams };
}

/**
 * 前台影像分页列表（仅上架）
 * @param {object} fuOptions { fuKeyword, fuCategoryId, fuSort, fuLimit, fuOffset }
 * @returns {Promise<Array>}
 */
async function fu_list(fuOptions) {
  const { fuWhereSql, fuParams } = fu_build_public_where(fuOptions);
  const fuOrder = fuOptions.fuSort === 'hot'
    ? 'i.fu_view_count DESC, i.fu_id DESC'
    : 'i.fu_id DESC';
  fuParams.push(fuOptions.fuLimit, fuOptions.fuOffset);
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_LIST_FIELDS}
     FROM fu_images i
     JOIN fu_categories c ON c.fu_id = i.fu_category_id
     ${fuWhereSql}
     ORDER BY ${fuOrder}
     LIMIT ? OFFSET ?`,
    fuParams
  );
  return fuRows;
}

/**
 * 前台影像总数（仅上架）
 * @param {object} fuOptions
 * @returns {Promise<number>}
 */
async function fu_count(fuOptions) {
  const { fuWhereSql, fuParams } = fu_build_public_where(fuOptions);
  const [fuRows] = await fuPool.query(
    `SELECT COUNT(*) AS fu_total FROM fu_images i ${fuWhereSql}`,
    fuParams
  );
  return Number(fuRows[0].fu_total);
}

/**
 * 前台影像详情（仅上架）
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_find_public_detail(fuId) {
  const [fuRows] = await fuPool.query(
    `SELECT
       i.fu_id,
       i.fu_title,
       i.fu_image,
       i.fu_category_id,
       c.fu_name AS fu_category_name,
       c.fu_slug AS fu_category_slug,
       i.fu_satellite,
       i.fu_location,
       DATE_FORMAT(i.fu_captured_at, '%Y-%m-%d') AS fu_captured_at,
       i.fu_description,
       i.fu_ai_summary,
       i.fu_view_count,
       DATE_FORMAT(i.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at
     FROM fu_images i
     JOIN fu_categories c ON c.fu_id = i.fu_category_id
     WHERE i.fu_id = ? AND i.fu_status = 1
     LIMIT 1`,
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 浏览量 +1（仅上架影像）
 * @param {number} fuId
 * @returns {Promise<number>} 受影响行数
 */
async function fu_increment_view(fuId) {
  const [fuResult] = await fuPool.query(
    'UPDATE fu_images SET fu_view_count = fu_view_count + 1 WHERE fu_id = ? AND fu_status = 1',
    [fuId]
  );
  return fuResult.affectedRows;
}

/**
 * 统计影像收藏数
 * @param {number} fuId
 * @returns {Promise<number>}
 */
async function fu_favorite_total(fuId) {
  const [fuRows] = await fuPool.query(
    'SELECT COUNT(*) AS fu_total FROM fu_favorites WHERE fu_image_id = ?',
    [fuId]
  );
  return Number(fuRows[0].fu_total);
}

/**
 * 查询影像基础信息（AI 解读使用，含下架影像由调用方判断）
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_find_with_category(fuId) {
  const [fuRows] = await fuPool.query(
    `SELECT
       i.fu_id,
       i.fu_title,
       i.fu_satellite,
       i.fu_location,
       DATE_FORMAT(i.fu_captured_at, '%Y-%m-%d') AS fu_captured_at,
       i.fu_description,
       i.fu_image,
       i.fu_status,
       c.fu_name AS fu_category_name
     FROM fu_images i
     JOIN fu_categories c ON c.fu_id = i.fu_category_id
     WHERE i.fu_id = ?
     LIMIT 1`,
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 更新 AI 摘要
 * @param {number} fuId
 * @param {string} fuSummary
 * @returns {Promise<number>}
 */
async function fu_update_ai_summary(fuId, fuSummary) {
  const [fuResult] = await fuPool.query(
    'UPDATE fu_images SET fu_ai_summary = ? WHERE fu_id = ?',
    [fuSummary, fuId]
  );
  return fuResult.affectedRows;
}

/**
 * 判断影像是否存在（任意状态）
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_exist(fuId) {
  const [fuRows] = await fuPool.query(
    'SELECT fu_id, fu_status FROM fu_images WHERE fu_id = ? LIMIT 1',
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 管理端影像分页列表（含下架）
 * @param {object} fuOptions { fuKeyword, fuCategoryId, fuLimit, fuOffset }
 * @returns {Promise<Array>}
 */
async function fu_list_admin(fuOptions) {
  const fuWhere = [];
  const fuParams = [];
  if (fuOptions.fuCategoryId) {
    fuWhere.push('i.fu_category_id = ?');
    fuParams.push(fuOptions.fuCategoryId);
  }
  if (fuOptions.fuKeyword) {
    const fuLike = `%${fuOptions.fuKeyword}%`;
    fuWhere.push('(i.fu_title LIKE ? OR i.fu_location LIKE ? OR i.fu_satellite LIKE ? OR i.fu_description LIKE ?)');
    fuParams.push(fuLike, fuLike, fuLike, fuLike);
  }
  const fuWhereSql = fuWhere.length ? `WHERE ${fuWhere.join(' AND ')}` : '';
  fuParams.push(fuOptions.fuLimit, fuOptions.fuOffset);
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_ADMIN_FIELDS}
     FROM fu_images i
     JOIN fu_categories c ON c.fu_id = i.fu_category_id
     ${fuWhereSql}
     ORDER BY i.fu_id DESC
     LIMIT ? OFFSET ?`,
    fuParams
  );
  return fuRows;
}

/**
 * 管理端影像总数（含下架）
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
    fuWhere.push('(fu_title LIKE ? OR fu_location LIKE ? OR fu_satellite LIKE ? OR fu_description LIKE ?)');
    fuParams.push(fuLike, fuLike, fuLike, fuLike);
  }
  const fuWhereSql = fuWhere.length ? `WHERE ${fuWhere.join(' AND ')}` : '';
  const [fuRows] = await fuPool.query(
    `SELECT COUNT(*) AS fu_total FROM fu_images ${fuWhereSql}`,
    fuParams
  );
  return Number(fuRows[0].fu_total);
}

/**
 * 管理端影像详情（含下架）
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_find_admin(fuId) {
  const [fuRows] = await fuPool.query(
    `SELECT ${FU_ADMIN_FIELDS}
     FROM fu_images i
     JOIN fu_categories c ON c.fu_id = i.fu_category_id
     WHERE i.fu_id = ?
     LIMIT 1`,
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 新增影像
 * @param {object} fuData
 * @returns {Promise<object|null>}
 */
async function fu_create(fuData) {
  const [fuResult] = await fuPool.query(
    `INSERT INTO fu_images
       (fu_title, fu_category_id, fu_satellite, fu_location, fu_captured_at,
        fu_description, fu_image, fu_view_count, fu_ai_summary, fu_status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      fuData.fu_title,
      fuData.fu_category_id,
      fuData.fu_satellite || '',
      fuData.fu_location || '',
      fuData.fu_captured_at || null,
      fuData.fu_description || null,
      fuData.fu_image,
      fuData.fu_view_count || 0,
      fuData.fu_ai_summary || null,
      fuData.fu_status === undefined ? 1 : fuData.fu_status
    ]
  );
  return fu_find_admin(fuResult.insertId);
}

/**
 * 修改影像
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
    fu_satellite: 'fu_satellite',
    fu_location: 'fu_location',
    fu_captured_at: 'fu_captured_at',
    fu_description: 'fu_description',
    fu_image: 'fu_image',
    fu_ai_summary: 'fu_ai_summary',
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
    await fuPool.query(`UPDATE fu_images SET ${fuSets.join(', ')} WHERE fu_id = ?`, fuParams);
  }
  return fu_find_admin(fuId);
}

/**
 * 删除影像
 * @param {number} fuId
 * @returns {Promise<number>}
 */
async function fu_remove(fuId) {
  const [fuResult] = await fuPool.query('DELETE FROM fu_images WHERE fu_id = ?', [fuId]);
  return fuResult.affectedRows;
}

/**
 * 影像总数（全局，含下架）
 * @returns {Promise<number>}
 */
async function fu_count_all() {
  const [fuRows] = await fuPool.query('SELECT COUNT(*) AS fu_total FROM fu_images');
  return Number(fuRows[0].fu_total);
}

/**
 * 影像浏览量总和
 * @returns {Promise<number>}
 */
async function fu_view_total() {
  const [fuRows] = await fuPool.query('SELECT COALESCE(SUM(fu_view_count), 0) AS fu_total FROM fu_images');
  return Number(fuRows[0].fu_total);
}

module.exports = {
  fu_list,
  fu_count,
  fu_find_public_detail,
  fu_increment_view,
  fu_favorite_total,
  fu_find_with_category,
  fu_update_ai_summary,
  fu_exist,
  fu_list_admin,
  fu_count_admin,
  fu_find_admin,
  fu_create,
  fu_update,
  fu_remove,
  fu_count_all,
  fu_view_total
};
