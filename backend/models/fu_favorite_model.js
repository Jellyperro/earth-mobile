/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 收藏模型：fu_favorites 表的数据访问
 */
const fuPool = require('../config/fu_db');

/**
 * 查询用户收藏的影像列表
 * @param {number} fuUserId
 * @returns {Promise<Array>}
 */
async function fu_list_by_user(fuUserId) {
  const [fuRows] = await fuPool.query(
    `SELECT
       f.fu_id AS fu_favorite_id,
       DATE_FORMAT(f.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_favorited_at,
       i.fu_id,
       i.fu_title,
       i.fu_image,
       i.fu_category_id,
       c.fu_name AS fu_category_name,
       i.fu_satellite,
       i.fu_location,
       DATE_FORMAT(i.fu_captured_at, '%Y-%m-%d') AS fu_captured_at,
       i.fu_view_count
     FROM fu_favorites f
     JOIN fu_images i ON i.fu_id = f.fu_image_id
     JOIN fu_categories c ON c.fu_id = i.fu_category_id
     WHERE f.fu_user_id = ? AND i.fu_status = 1
     ORDER BY f.fu_id DESC`,
    [fuUserId]
  );
  return fuRows;
}

/**
 * 判断是否已收藏
 * @param {number} fuUserId
 * @param {number} fuImageId
 * @returns {Promise<boolean>}
 */
async function fu_exists(fuUserId, fuImageId) {
  const [fuRows] = await fuPool.query(
    'SELECT fu_id FROM fu_favorites WHERE fu_user_id = ? AND fu_image_id = ? LIMIT 1',
    [fuUserId, fuImageId]
  );
  return fuRows.length > 0;
}

/**
 * 新增收藏
 * @param {number} fuUserId
 * @param {number} fuImageId
 * @returns {Promise<number>} 收藏主键
 */
async function fu_create(fuUserId, fuImageId) {
  const [fuResult] = await fuPool.query(
    'INSERT INTO fu_favorites (fu_user_id, fu_image_id) VALUES (?, ?)',
    [fuUserId, fuImageId]
  );
  return fuResult.insertId;
}

/**
 * 取消收藏
 * @param {number} fuUserId
 * @param {number} fuImageId
 * @returns {Promise<number>} 受影响行数
 */
async function fu_remove(fuUserId, fuImageId) {
  const [fuResult] = await fuPool.query(
    'DELETE FROM fu_favorites WHERE fu_user_id = ? AND fu_image_id = ?',
    [fuUserId, fuImageId]
  );
  return fuResult.affectedRows;
}

/**
 * 统计用户收藏数量
 * @param {number} fuUserId
 * @returns {Promise<number>}
 */
async function fu_count_by_user(fuUserId) {
  const [fuRows] = await fuPool.query(
    'SELECT COUNT(*) AS fu_total FROM fu_favorites WHERE fu_user_id = ?',
    [fuUserId]
  );
  return Number(fuRows[0].fu_total);
}

/**
 * 统计全站收藏数量
 * @returns {Promise<number>}
 */
async function fu_count_all() {
  const [fuRows] = await fuPool.query('SELECT COUNT(*) AS fu_total FROM fu_favorites');
  return Number(fuRows[0].fu_total);
}

module.exports = {
  fu_list_by_user,
  fu_exists,
  fu_create,
  fu_remove,
  fu_count_by_user,
  fu_count_all
};
