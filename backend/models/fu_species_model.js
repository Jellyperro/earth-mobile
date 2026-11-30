/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 物种科普数据访问层
 */
const fuPool = require('../config/fu_db');

/**
 * 组装物种列表的筛选条件
 */
function fu_build_filters(fuOptions) {
  const fuWhere = [];
  const fuParams = [];
  if (fuOptions.fuCategoryId) {
    fuWhere.push('s.fu_category_id = ?');
    fuParams.push(fuOptions.fuCategoryId);
  }
  if (fuOptions.fuKeyword) {
    fuWhere.push('(s.fu_name LIKE ? OR s.fu_scientific_name LIKE ? OR s.fu_habitat LIKE ?)');
    const fuLike = `%${fuOptions.fuKeyword}%`;
    fuParams.push(fuLike, fuLike, fuLike);
  }
  const fuWhereSql = fuWhere.length > 0 ? `WHERE ${fuWhere.join(' AND ')}` : '';
  return { fuWhereSql, fuParams };
}

async function fu_find_species_list(fuOptions) {
  const { fuWhereSql, fuParams } = fu_build_filters(fuOptions);
  const fuOrder = fuOptions.fuSort === 'hot' ? 's.fu_view_count DESC' : 's.fu_id ASC';
  const fuSql = `SELECT s.fu_id, s.fu_name, s.fu_scientific_name, s.fu_habitat, s.fu_protection_level,
                        s.fu_intro, s.fu_image, s.fu_view_count, s.fu_created_at,
                        c.fu_id AS fu_category_id, c.fu_name AS fu_category_name
                 FROM fu_species s
                 JOIN fu_categories c ON s.fu_category_id = c.fu_id
                 ${fuWhereSql}
                 ORDER BY ${fuOrder}
                 LIMIT ? OFFSET ?`;
  const [fuRows] = await fuPool.query(fuSql, [...fuParams, fuOptions.fuPageSize, fuOptions.fuOffset]);
  return fuRows;
}

async function fu_count_species(fuOptions) {
  const { fuWhereSql, fuParams } = fu_build_filters(fuOptions);
  const fuSql = `SELECT COUNT(*) AS fu_total
                 FROM fu_species s
                 ${fuWhereSql}`;
  const [fuRows] = await fuPool.query(fuSql, fuParams);
  return fuRows[0].fu_total;
}

async function fu_find_species_by_id(fuId) {
  const fuSql = `SELECT s.fu_id, s.fu_name, s.fu_scientific_name, s.fu_habitat, s.fu_protection_level,
                        s.fu_intro, s.fu_image, s.fu_view_count, s.fu_created_at,
                        c.fu_id AS fu_category_id, c.fu_name AS fu_category_name,
                        c.fu_description AS fu_category_description
                 FROM fu_species s
                 JOIN fu_categories c ON s.fu_category_id = c.fu_id
                 WHERE s.fu_id = ?`;
  const [fuRows] = await fuPool.query(fuSql, [fuId]);
  return fuRows[0] || null;
}

async function fu_increase_species_view(fuId) {
  await fuPool.query('UPDATE fu_species SET fu_view_count = fu_view_count + 1 WHERE fu_id = ?', [fuId]);
}

module.exports = {
  fu_find_species_list,
  fu_count_species,
  fu_find_species_by_id,
  fu_increase_species_view
};
