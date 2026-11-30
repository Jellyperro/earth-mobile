/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 评论控制器
 */
const fuArticleModel = require('../models/fu_article_model');
const fuUserModel = require('../models/fu_user_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');

async function fu_create_comment(fuReq, fuRes) {
  try {
    const fuArticleId = parseInt(fuReq.body.articleId, 10);
    const fuUserId = parseInt(fuReq.body.userId, 10);
    const fuContent = (fuReq.body.content || '').trim();

    if (!fuArticleId || !fuUserId) {
      fu_fail(fuRes, '文章编号和用户编号不能为空', 400);
      return;
    }
    if (!fuContent) {
      fu_fail(fuRes, '评论内容不能为空', 400);
      return;
    }
    if (fuContent.length > 500) {
      fu_fail(fuRes, '评论内容不能超过 500 字', 400);
      return;
    }

    const fuArticle = await fuArticleModel.fu_find_article_by_id(fuArticleId);
    if (!fuArticle) {
      fu_fail(fuRes, '文章不存在', 404);
      return;
    }
    const fuUser = await fuUserModel.fu_find_user_by_id(fuUserId);
    if (!fuUser) {
      fu_fail(fuRes, '用户不存在', 404);
      return;
    }

    const fuCommentId = await fuArticleModel.fu_add_comment({ fuArticleId, fuUserId, fuContent });
    const fuComment = await fuArticleModel.fu_find_comment_by_id(fuCommentId);
    fu_ok(fuRes, fuComment, '评论发表成功');
  } catch (fuErr) {
    console.error('[发表评论失败]', fuErr);
    fu_fail(fuRes, '发表评论失败', 500);
  }
}

async function fu_list_comments(fuReq, fuRes) {
  try {
    const fuArticleId = parseInt(fuReq.query.articleId, 10);
    if (!fuArticleId) {
      fu_fail(fuRes, '文章编号不能为空', 400);
      return;
    }
    const fuList = await fuArticleModel.fu_find_comments_by_article(fuArticleId);
    fu_ok(fuRes, { fu_total: fuList.length, fu_list: fuList });
  } catch (fuErr) {
    console.error('[获取评论失败]', fuErr);
    fu_fail(fuRes, '获取评论失败', 500);
  }
}

module.exports = { fu_create_comment, fu_list_comments };
