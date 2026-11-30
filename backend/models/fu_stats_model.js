/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 统计数据访问层
 */
const fuPool = require('../config/fu_db');

async function fu_find_overview() {
  const [fuCategoryRows] = await fuPool.query('SELECT COUNT(*) AS fu_total FROM fu_categories');
  const [fuSpeciesRows] = await fuPool.query('SELECT COUNT(*) AS fu_total FROM fu_species');
  const [fuArticleRows] = await fuPool.query('SELECT COUNT(*) AS fu_total FROM fu_articles');
  const [fuViewRows] = await fuPool.query(
    'SELECT CAST((SELECT IFNULL(SUM(fu_view_count), 0) FROM fu_species) + (SELECT IFNULL(SUM(fu_view_count), 0) FROM fu_articles) AS UNSIGNED) AS fu_total'
  );
  return {
    fu_category_count: fuCategoryRows[0].fu_total,
    fu_species_count: fuSpeciesRows[0].fu_total,
    fu_article_count: fuArticleRows[0].fu_total,
    fu_view_count: fuViewRows[0].fu_total
  };
}

module.exports = { fu_find_overview };
