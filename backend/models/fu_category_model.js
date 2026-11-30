/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 生态分类数据访问层
 */
const fuPool = require('../config/fu_db');

async function fu_find_all_categories() {
  const fuSql = `SELECT fu_id, fu_name, fu_code, fu_icon, fu_description, fu_sort, fu_created_at
                 FROM fu_categories
                 ORDER BY fu_sort ASC, fu_id ASC`;
  const [fuRows] = await fuPool.query(fuSql);
  return fuRows;
}

async function fu_find_category_by_id(fuId) {
  const fuSql = `SELECT fu_id, fu_name, fu_code, fu_icon, fu_description, fu_sort, fu_created_at
                 FROM fu_categories WHERE fu_id = ?`;
  const [fuRows] = await fuPool.query(fuSql, [fuId]);
  return fuRows[0] || null;
}

module.exports = { fu_find_all_categories, fu_find_category_by_id };
