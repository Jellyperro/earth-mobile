/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 影像控制器（前台）
 */
const fuImageModel = require('../models/fu_image_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_parse_pagination } = require('../utils/fu_query');
const { fu_text, fu_positive_int } = require('../utils/fu_validate');

/**
 * GET /api/images 影像分页列表
 */
async function fu_list(fuReq, fuRes) {
  try {
    const { fuPage, fuPageSize, fuOffset } = fu_parse_pagination(fuReq.query);
    const fuKeyword = fu_text(fuReq.query.keyword);
    const fuCategoryId = fu_positive_int(fuReq.query.categoryId);
    const fuSort = fu_text(fuReq.query.sort);

    const fuTotal = await fuImageModel.fu_count({ fuKeyword, fuCategoryId });
    const fuList = await fuImageModel.fu_list({
      fuKeyword,
      fuCategoryId,
      fuSort,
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
    console.error('[获取影像列表失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * GET /api/images/:id 影像详情（浏览量 +1）
 */
async function fu_detail(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '影像编号不正确', 400);
    }

    const fuAffected = await fuImageModel.fu_increment_view(fuId);
    if (!fuAffected) {
      return fu_fail(fuRes, '未找到该影像', 404);
    }

    const fuImage = await fuImageModel.fu_find_public_detail(fuId);
    if (!fuImage) {
      return fu_fail(fuRes, '未找到该影像', 404);
    }
    const fuLikes = await fuImageModel.fu_favorite_total(fuId);

    fu_ok(fuRes, { ...fuImage, fu_likes: fuLikes });
  } catch (fuErr) {
    console.error('[获取影像详情失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = { fu_list, fu_detail };
