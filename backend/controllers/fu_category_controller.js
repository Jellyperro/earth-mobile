/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 生态分类控制器
 */
const fuCategoryModel = require('../models/fu_category_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');

async function fu_list_categories(fuReq, fuRes) {
  try {
    const fuList = await fuCategoryModel.fu_find_all_categories();
    fu_ok(fuRes, { fu_total: fuList.length, fu_list: fuList });
  } catch (fuErr) {
    console.error('[获取分类失败]', fuErr);
    fu_fail(fuRes, '获取分类失败', 500);
  }
}

module.exports = { fu_list_categories };
