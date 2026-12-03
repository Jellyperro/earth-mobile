/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 故事控制器（前台）
 */
const fuStoryModel = require('../models/fu_story_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_parse_pagination } = require('../utils/fu_query');
const { fu_text, fu_positive_int } = require('../utils/fu_validate');

/**
 * GET /api/stories 故事分页列表
 */
async function fu_list(fuReq, fuRes) {
  try {
    const { fuPage, fuPageSize, fuOffset } = fu_parse_pagination(fuReq.query);
    const fuKeyword = fu_text(fuReq.query.keyword);
    const fuCategoryId = fu_positive_int(fuReq.query.categoryId);

    const fuTotal = await fuStoryModel.fu_count({ fuKeyword, fuCategoryId });
    const fuList = await fuStoryModel.fu_list({
      fuKeyword,
      fuCategoryId,
      fuLimit: fuPageSize,
      fuOffset
    });

    fu_ok(fuRes, {
      fu_total: fuTotal,
      fu_page: fuPage,
      fu_page_size: fuPageSize,
      fu_list: fuList
    });
  } catch (fuErr) {
    console.error('[获取故事列表失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * GET /api/stories/:id 故事详情（浏览量 +1）
 */
async function fu_detail(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '故事编号不正确', 400);
    }

    const fuAffected = await fuStoryModel.fu_increment_view(fuId);
    if (!fuAffected) {
      return fu_fail(fuRes, '未找到该故事', 404);
    }

    const fuStory = await fuStoryModel.fu_find_public_detail(fuId);
    if (!fuStory) {
      return fu_fail(fuRes, '未找到该故事', 404);
    }

    fu_ok(fuRes, fuStory);
  } catch (fuErr) {
    console.error('[获取故事详情失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = { fu_list, fu_detail };
