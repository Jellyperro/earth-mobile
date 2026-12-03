/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 收藏控制器：影像收藏的增删查
 */
const fuFavoriteModel = require('../models/fu_favorite_model');
const fuImageModel = require('../models/fu_image_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_positive_int } = require('../utils/fu_validate');

/**
 * GET /api/favorites 当前用户的收藏列表
 */
async function fu_list(fuReq, fuRes) {
  try {
    const fuList = await fuFavoriteModel.fu_list_by_user(fuReq.fu_user.fu_id);
    fu_ok(fuRes, { fu_total: fuList.length, fu_list: fuList });
  } catch (fuErr) {
    console.error('[获取收藏列表失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * POST /api/favorites 收藏影像
 */
async function fu_create(fuReq, fuRes) {
  try {
    const fuBody = fuReq.body || {};
    const fuImageId = fu_positive_int(fuBody.imageId);
    if (!fuImageId) {
      return fu_fail(fuRes, '请选择要收藏的影像', 400);
    }

    const fuImage = await fuImageModel.fu_exist(fuImageId);
    if (!fuImage || Number(fuImage.fu_status) !== 1) {
      return fu_fail(fuRes, '未找到该影像', 404);
    }

    const fuExisted = await fuFavoriteModel.fu_exists(fuReq.fu_user.fu_id, fuImageId);
    if (fuExisted) {
      return fu_ok(fuRes, { fu_image_id: fuImageId, fu_favorited: true }, '已收藏');
    }

    await fuFavoriteModel.fu_create(fuReq.fu_user.fu_id, fuImageId);
    fu_ok(fuRes, { fu_image_id: fuImageId, fu_favorited: true }, '收藏成功');
  } catch (fuErr) {
    console.error('[收藏影像失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * DELETE /api/favorites/:imageId 取消收藏
 */
async function fu_remove(fuReq, fuRes) {
  try {
    const fuImageId = fu_positive_int(fuReq.params.imageId);
    if (!fuImageId) {
      return fu_fail(fuRes, '影像编号不正确', 400);
    }

    const fuAffected = await fuFavoriteModel.fu_remove(fuReq.fu_user.fu_id, fuImageId);
    if (!fuAffected) {
      return fu_fail(fuRes, '尚未收藏该影像', 404);
    }

    fu_ok(fuRes, { fu_image_id: fuImageId, fu_favorited: false }, '已取消收藏');
  } catch (fuErr) {
    console.error('[取消收藏失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = { fu_list, fu_create, fu_remove };
