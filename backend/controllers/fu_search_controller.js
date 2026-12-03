/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 搜索控制器：聚合影像与故事
 */
const fuImageModel = require('../models/fu_image_model');
const fuStoryModel = require('../models/fu_story_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_parse_pagination } = require('../utils/fu_query');
const { fu_text } = require('../utils/fu_validate');

/**
 * GET /api/search 关键词聚合搜索
 */
async function fu_search(fuReq, fuRes) {
  try {
    const { fuPage, fuPageSize, fuOffset } = fu_parse_pagination(fuReq.query);
    const fuKeyword = fu_text(fuReq.query.keyword);

    if (!fuKeyword) {
      return fu_ok(fuRes, {
        fu_keyword: '',
        fu_page: fuPage,
        fu_page_size: fuPageSize,
        fu_image_total: 0,
        fu_story_total: 0,
        fu_images: [],
        fu_stories: []
      });
    }

    const fuImageTotal = await fuImageModel.fu_count({ fuKeyword });
    const fuStoryTotal = await fuStoryModel.fu_count({ fuKeyword });
    const fuImages = await fuImageModel.fu_list({
      fuKeyword,
      fuLimit: fuPageSize,
      fuOffset
    });
    const fuStories = await fuStoryModel.fu_list({
      fuKeyword,
      fuLimit: fuPageSize,
      fuOffset
    });

    fu_ok(fuRes, {
      fu_keyword: fuKeyword,
      fu_page: fuPage,
      fu_page_size: fuPageSize,
      fu_image_total: fuImageTotal,
      fu_story_total: fuStoryTotal,
      fu_images: fuImages,
      fu_stories: fuStories
    });
  } catch (fuErr) {
    console.error('[搜索失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = { fu_search };
