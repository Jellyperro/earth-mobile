/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 分类控制器（前台）
 */
const fuCategoryModel = require('../models/fu_category_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');

/**
 * GET /api/categories 获取全部分类（附影像数量）
 */
async function fu_list(fuReq, fuRes) {
  try {
    const fuList = await fuCategoryModel.fu_list_with_image_count();
    fu_ok(fuRes, { fu_total: fuList.length, fu_list: fuList });
  } catch (fuErr) {
    console.error('[获取分类列表失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = { fu_list };
