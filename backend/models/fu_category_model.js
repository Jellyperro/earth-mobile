/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 分类模型：fu_categories 表的数据访问
 */
const fuPool = require('../config/fu_db');

/**
 * 前台分类列表（附上架影像数量）
 * @returns {Promise<Array>}
 */
async function fu_list_with_image_count() {
  const [fuRows] = await fuPool.query(`
    SELECT
      c.fu_id,
      c.fu_name,
      c.fu_slug,
      c.fu_description,
      c.fu_sort,
      DATE_FORMAT(c.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at,
      COUNT(i.fu_id) AS fu_image_count
    FROM fu_categories c
    LEFT JOIN fu_images i ON i.fu_category_id = c.fu_id AND i.fu_status = 1
    GROUP BY c.fu_id, c.fu_name, c.fu_slug, c.fu_description, c.fu_sort, c.fu_created_at
    ORDER BY c.fu_sort ASC, c.fu_id ASC
  `);
  return fuRows.map((fuRow) => ({ ...fuRow, fu_image_count: Number(fuRow.fu_image_count) }));
}

/**
 * 管理端分类列表（统计全部影像，含下架）
 * @returns {Promise<Array>}
 */
async function fu_list_admin() {
  const [fuRows] = await fuPool.query(`
    SELECT
      c.fu_id,
      c.fu_name,
      c.fu_slug,
      c.fu_description,
      c.fu_sort,
      DATE_FORMAT(c.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at,
      COUNT(i.fu_id) AS fu_image_count
    FROM fu_categories c
    LEFT JOIN fu_images i ON i.fu_category_id = c.fu_id
    GROUP BY c.fu_id, c.fu_name, c.fu_slug, c.fu_description, c.fu_sort, c.fu_created_at
    ORDER BY c.fu_sort ASC, c.fu_id ASC
  `);
  return fuRows.map((fuRow) => ({ ...fuRow, fu_image_count: Number(fuRow.fu_image_count) }));
}

/**
 * 按编号查询分类
 * @param {number} fuId
 * @returns {Promise<object|null>}
 */
async function fu_find_by_id(fuId) {
  const [fuRows] = await fuPool.query(
    `SELECT fu_id, fu_name, fu_slug, fu_description, fu_sort,
            DATE_FORMAT(fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at
     FROM fu_categories WHERE fu_id = ? LIMIT 1`,
    [fuId]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 按英文标识查询分类
 * @param {string} fuSlug
 * @returns {Promise<object|null>}
 */
async function fu_find_by_slug(fuSlug) {
  const [fuRows] = await fuPool.query(
    `SELECT fu_id, fu_name, fu_slug FROM fu_categories WHERE fu_slug = ? LIMIT 1`,
    [fuSlug]
  );
  return fuRows.length ? fuRows[0] : null;
}

/**
 * 新增分类
 * @param {object} fuData
 * @returns {Promise<object|null>}
 */
async function fu_create(fuData) {
  const [fuResult] = await fuPool.query(
    `INSERT INTO fu_categories (fu_name, fu_slug, fu_description, fu_sort) VALUES (?, ?, ?, ?)`,
    [fuData.fu_name, fuData.fu_slug, fuData.fu_description || '', fuData.fu_sort || 0]
  );
  return fu_find_by_id(fuResult.insertId);
}

/**
 * 更新分类
 * @param {number} fuId
 * @param {object} fuData
 * @returns {Promise<object|null>}
 */
async function fu_update(fuId, fuData) {
  const fuSets = [];
  const fuParams = [];
  const fuMap = {
    fu_name: 'fu_name',
    fu_slug: 'fu_slug',
    fu_description: 'fu_description',
    fu_sort: 'fu_sort'
  };
  Object.keys(fuMap).forEach((fuKey) => {
    if (fuData[fuKey] !== undefined) {
      fuSets.push(`${fuMap[fuKey]} = ?`);
      fuParams.push(fuData[fuKey]);
    }
  });
  if (fuSets.length) {
    fuParams.push(fuId);
    await fuPool.query(`UPDATE fu_categories SET ${fuSets.join(', ')} WHERE fu_id = ?`, fuParams);
  }
  return fu_find_by_id(fuId);
}

/**
 * 删除分类
 * @param {number} fuId
 * @returns {Promise<number>}
 */
async function fu_remove(fuId) {
  const [fuResult] = await fuPool.query('DELETE FROM fu_categories WHERE fu_id = ?', [fuId]);
  return fuResult.affectedRows;
}

/**
 * 统计分类下的影像数量（含下架）
 * @param {number} fuCategoryId
 * @returns {Promise<number>}
 */
async function fu_count_images(fuCategoryId) {
  const [fuRows] = await fuPool.query(
    'SELECT COUNT(*) AS fu_total FROM fu_images WHERE fu_category_id = ?',
    [fuCategoryId]
  );
  return Number(fuRows[0].fu_total);
}

/**
 * 统计分类下的文章数量
 * @param {number} fuCategoryId
 * @returns {Promise<number>}
 */
async function fu_count_stories(fuCategoryId) {
  const [fuRows] = await fuPool.query(
    'SELECT COUNT(*) AS fu_total FROM fu_stories WHERE fu_category_id = ?',
    [fuCategoryId]
  );
  return Number(fuRows[0].fu_total);
}

module.exports = {
  fu_list_with_image_count,
  fu_list_admin,
  fu_find_by_id,
  fu_find_by_slug,
  fu_create,
  fu_update,
  fu_remove,
  fu_count_images,
  fu_count_stories
};
