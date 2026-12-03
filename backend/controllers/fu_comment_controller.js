/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 评论控制器：按对象查询与发表评论
 */
const fuCommentModel = require('../models/fu_comment_model');
const fuImageModel = require('../models/fu_image_model');
const fuStoryModel = require('../models/fu_story_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_text, fu_positive_int } = require('../utils/fu_validate');

const FU_TARGET_TYPES = ['image', 'story'];

/**
 * GET /api/comments 查询某个对象的评论列表
 */
async function fu_list(fuReq, fuRes) {
  try {
    const fuTargetType = fu_text(fuReq.query.targetType);
    const fuTargetId = fu_positive_int(fuReq.query.targetId);

    if (!FU_TARGET_TYPES.includes(fuTargetType)) {
      return fu_fail(fuRes, '评论对象类型应为 image 或 story', 400);
    }
    if (!fuTargetId) {
      return fu_fail(fuRes, '评论对象编号不正确', 400);
    }

    const fuList = await fuCommentModel.fu_list_by_target(fuTargetType, fuTargetId);
    fu_ok(fuRes, { fu_total: fuList.length, fu_list: fuList });
  } catch (fuErr) {
    console.error('[获取评论列表失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * POST /api/comments 发表评论
 */
async function fu_create(fuReq, fuRes) {
  try {
    const fuBody = fuReq.body || {};
    const fuTargetType = fu_text(fuBody.targetType);
    const fuTargetId = fu_positive_int(fuBody.targetId);
    const fuContent = fu_text(fuBody.content);

    if (!FU_TARGET_TYPES.includes(fuTargetType)) {
      return fu_fail(fuRes, '评论对象类型应为 image 或 story', 400);
    }
    if (!fuTargetId) {
      return fu_fail(fuRes, '评论对象编号不正确', 400);
    }
    if (fuContent.length < 1 || fuContent.length > 500) {
      return fu_fail(fuRes, '评论内容需为 1-500 个字符', 400);
    }

    if (fuTargetType === 'image') {
      const fuImage = await fuImageModel.fu_exist(fuTargetId);
      if (!fuImage) {
        return fu_fail(fuRes, '未找到该影像', 404);
      }
    } else {
      const fuStory = await fuStoryModel.fu_exist(fuTargetId);
      if (!fuStory) {
        return fu_fail(fuRes, '未找到该故事', 404);
      }
    }

    const fuId = await fuCommentModel.fu_create({
      fu_target_type: fuTargetType,
      fu_target_id: fuTargetId,
      fu_user_id: fuReq.fu_user.fu_id,
      fu_content: fuContent
    });
    const fuComment = await fuCommentModel.fu_find_by_id(fuId);

    fu_ok(fuRes, fuComment, '评论发表成功');
  } catch (fuErr) {
    console.error('[发表评论失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = { fu_list, fu_create };
