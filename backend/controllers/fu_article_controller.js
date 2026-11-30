/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章控制器
 */
const fuArticleModel = require('../models/fu_article_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_parse_pagination } = require('../utils/fu_query');

async function fu_list_articles(fuReq, fuRes) {
  try {
    const fuOptions = {
      fuCategoryId: parseInt(fuReq.query.categoryId, 10) || 0,
      fuKeyword: (fuReq.query.keyword || '').trim(),
      fuSort: fuReq.query.sort === 'hot' ? 'hot' : 'default',
      ...fu_parse_pagination(fuReq.query)
    };
    const fuList = await fuArticleModel.fu_find_article_list(fuOptions);
    const fuTotal = await fuArticleModel.fu_count_articles(fuOptions);
    fu_ok(fuRes, {
      fu_total: fuTotal,
      fu_page: fuOptions.fuPage,
      fu_page_size: fuOptions.fuPageSize,
      fu_list: fuList
    });
  } catch (fuErr) {
    console.error('[获取文章列表失败]', fuErr);
    fu_fail(fuRes, '获取文章列表失败', 500);
  }
}

async function fu_get_article_detail(fuReq, fuRes) {
  try {
    const fuId = parseInt(fuReq.params.id, 10);
    if (!fuId) {
      fu_fail(fuRes, '文章编号不合法', 400);
      return;
    }
    const fuArticle = await fuArticleModel.fu_find_article_by_id(fuId);
    if (!fuArticle) {
      fu_fail(fuRes, '未找到该文章', 404);
      return;
    }
    await fuArticleModel.fu_increase_article_view(fuId);
    fuArticle.fu_view_count += 1;
    fu_ok(fuRes, fuArticle);
  } catch (fuErr) {
    console.error('[获取文章详情失败]', fuErr);
    fu_fail(fuRes, '获取文章详情失败', 500);
  }
}

async function fu_list_article_comments(fuReq, fuRes) {
  try {
    const fuArticleId = parseInt(fuReq.params.id, 10);
    if (!fuArticleId) {
      fu_fail(fuRes, '文章编号不合法', 400);
      return;
    }
    const fuList = await fuArticleModel.fu_find_comments_by_article(fuArticleId);
    fu_ok(fuRes, { fu_total: fuList.length, fu_list: fuList });
  } catch (fuErr) {
    console.error('[获取评论失败]', fuErr);
    fu_fail(fuRes, '获取评论失败', 500);
  }
}

module.exports = { fu_list_articles, fu_get_article_detail, fu_list_article_comments };
