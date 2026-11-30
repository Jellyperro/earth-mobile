/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 物种科普控制器
 */
const fuSpeciesModel = require('../models/fu_species_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_parse_pagination } = require('../utils/fu_query');

async function fu_list_species(fuReq, fuRes) {
  try {
    const fuOptions = {
      fuCategoryId: parseInt(fuReq.query.categoryId, 10) || 0,
      fuKeyword: (fuReq.query.keyword || '').trim(),
      fuSort: fuReq.query.sort === 'hot' ? 'hot' : 'default',
      ...fu_parse_pagination(fuReq.query)
    };
    const fuList = await fuSpeciesModel.fu_find_species_list(fuOptions);
    const fuTotal = await fuSpeciesModel.fu_count_species(fuOptions);
    fu_ok(fuRes, {
      fu_total: fuTotal,
      fu_page: fuOptions.fuPage,
      fu_page_size: fuOptions.fuPageSize,
      fu_list: fuList
    });
  } catch (fuErr) {
    console.error('[获取物种列表失败]', fuErr);
    fu_fail(fuRes, '获取物种列表失败', 500);
  }
}

async function fu_get_species_detail(fuReq, fuRes) {
  try {
    const fuId = parseInt(fuReq.params.id, 10);
    if (!fuId) {
      fu_fail(fuRes, '物种编号不合法', 400);
      return;
    }
    const fuSpecies = await fuSpeciesModel.fu_find_species_by_id(fuId);
    if (!fuSpecies) {
      fu_fail(fuRes, '未找到该物种', 404);
      return;
    }
    await fuSpeciesModel.fu_increase_species_view(fuId);
    fuSpecies.fu_view_count += 1;
    fu_ok(fuRes, fuSpecies);
  } catch (fuErr) {
    console.error('[获取物种详情失败]', fuErr);
    fu_fail(fuRes, '获取物种详情失败', 500);
  }
}

module.exports = { fu_list_species, fu_get_species_detail };
