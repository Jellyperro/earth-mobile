/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章数据访问层
 */
const fuPool = require('../config/fu_db');

function fu_build_filters(fuOptions) {
  const fuWhere = [];
  const fuParams = [];
  if (fuOptions.fuCategoryId) {
    fuWhere.push('a.fu_category_id = ?');
    fuParams.push(fuOptions.fuCategoryId);
  }
  if (fuOptions.fuKeyword) {
    fuWhere.push('(a.fu_title LIKE ? OR a.fu_summary LIKE ?)');
    const fuLike = `%${fuOptions.fuKeyword}%`;
    fuParams.push(fuLike, fuLike);
  }
  const fuWhereSql = fuWhere.length > 0 ? `WHERE ${fuWhere.join(' AND ')}` : '';
  return { fuWhereSql, fuParams };
}

async function fu_find_article_list(fuOptions) {
  const { fuWhereSql, fuParams } = fu_build_filters(fuOptions);
  const fuOrder = fuOptions.fuSort === 'hot' ? 'a.fu_view_count DESC' : 'a.fu_published_at DESC';
  const fuSql = `SELECT a.fu_id, a.fu_title, a.fu_summary, a.fu_cover, a.fu_view_count,
                        a.fu_published_at, a.fu_created_at,
                        u.fu_nickname AS fu_author_name,
                        c.fu_id AS fu_category_id, c.fu_name AS fu_category_name
                 FROM fu_articles a
                 JOIN fu_users u ON a.fu_author_id = u.fu_id
                 JOIN fu_categories c ON a.fu_category_id = c.fu_id
                 ${fuWhereSql}
                 ORDER BY ${fuOrder}
                 LIMIT ? OFFSET ?`;
  const [fuRows] = await fuPool.query(fuSql, [...fuParams, fuOptions.fuPageSize, fuOptions.fuOffset]);
  return fuRows;
}

async function fu_count_articles(fuOptions) {
  const { fuWhereSql, fuParams } = fu_build_filters(fuOptions);
  const fuSql = `SELECT COUNT(*) AS fu_total FROM fu_articles a ${fuWhereSql}`;
  const [fuRows] = await fuPool.query(fuSql, fuParams);
  return fuRows[0].fu_total;
}

async function fu_find_article_by_id(fuId) {
  const fuSql = `SELECT a.fu_id, a.fu_title, a.fu_summary, a.fu_content, a.fu_cover, a.fu_view_count,
                        a.fu_published_at, a.fu_created_at,
                        u.fu_nickname AS fu_author_name, u.fu_role AS fu_author_role,
                        c.fu_id AS fu_category_id, c.fu_name AS fu_category_name
                 FROM fu_articles a
                 JOIN fu_users u ON a.fu_author_id = u.fu_id
                 JOIN fu_categories c ON a.fu_category_id = c.fu_id
                 WHERE a.fu_id = ?`;
  const [fuRows] = await fuPool.query(fuSql, [fuId]);
  return fuRows[0] || null;
}

async function fu_increase_article_view(fuId) {
  await fuPool.query('UPDATE fu_articles SET fu_view_count = fu_view_count + 1 WHERE fu_id = ?', [fuId]);
}

async function fu_find_comments_by_article(fuArticleId) {
  const fuSql = `SELECT cm.fu_id, cm.fu_article_id, cm.fu_content, cm.fu_like_count, cm.fu_created_at,
                        u.fu_nickname AS fu_user_name, u.fu_avatar AS fu_user_avatar
                 FROM fu_comments cm
                 JOIN fu_users u ON cm.fu_user_id = u.fu_id
                 WHERE cm.fu_article_id = ?
                 ORDER BY cm.fu_id ASC`;
  const [fuRows] = await fuPool.query(fuSql, [fuArticleId]);
  return fuRows;
}

async function fu_add_comment(fuComment) {
  const fuSql = `INSERT INTO fu_comments (fu_article_id, fu_user_id, fu_content, fu_like_count)
                 VALUES (?, ?, ?, 0)`;
  const [fuResult] = await fuPool.query(fuSql, [fuComment.fuArticleId, fuComment.fuUserId, fuComment.fuContent]);
  return fuResult.insertId;
}

async function fu_find_comment_by_id(fuId) {
  const fuSql = `SELECT cm.fu_id, cm.fu_article_id, cm.fu_content, cm.fu_like_count, cm.fu_created_at,
                        u.fu_nickname AS fu_user_name, u.fu_avatar AS fu_user_avatar
                 FROM fu_comments cm
                 JOIN fu_users u ON cm.fu_user_id = u.fu_id
                 WHERE cm.fu_id = ?`;
  const [fuRows] = await fuPool.query(fuSql, [fuId]);
  return fuRows[0] || null;
}

module.exports = {
  fu_find_article_list,
  fu_count_articles,
  fu_find_article_by_id,
  fu_increase_article_view,
  fu_find_comments_by_article,
  fu_add_comment,
  fu_find_comment_by_id
};
