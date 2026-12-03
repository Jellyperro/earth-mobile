/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 统计模型：管理端总览数据
 */
const fuPool = require('../config/fu_db');

/**
 * 分类分布：每个分类下上架影像数量
 * @returns {Promise<Array>}
 */
async function fu_category_distribution() {
  const [fuRows] = await fuPool.query(`
    SELECT c.fu_name, COUNT(i.fu_id) AS fu_value
    FROM fu_categories c
    LEFT JOIN fu_images i ON i.fu_category_id = c.fu_id AND i.fu_status = 1
    GROUP BY c.fu_id, c.fu_name
    ORDER BY c.fu_sort ASC, c.fu_id ASC
  `);
  return fuRows.map((fuRow) => ({ fu_name: fuRow.fu_name, fu_value: Number(fuRow.fu_value) }));
}

/**
 * 近 7 天每日新增影像数（按 fu_created_at 统计）
 * @returns {Promise<Array>} [{ fu_date: 'YYYY-MM-DD', fu_count: number }]
 */
async function fu_recent_image_days() {
  const [fuRows] = await fuPool.query(`
    SELECT DATE_FORMAT(fu_created_at, '%Y-%m-%d') AS fu_date, COUNT(*) AS fu_count
    FROM fu_images
    WHERE fu_created_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
    GROUP BY DATE_FORMAT(fu_created_at, '%Y-%m-%d')
  `);
  return fuRows.map((fuRow) => ({ fu_date: fuRow.fu_date, fu_count: Number(fuRow.fu_count) }));
}

module.exports = { fu_category_distribution, fu_recent_image_days };
