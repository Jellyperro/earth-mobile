/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 统计控制器
 */
const fuStatsModel = require('../models/fu_stats_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');

async function fu_get_overview(fuReq, fuRes) {
  try {
    const fuData = await fuStatsModel.fu_find_overview();
    fu_ok(fuRes, fuData);
  } catch (fuErr) {
    console.error('[获取统计失败]', fuErr);
    fu_fail(fuRes, '获取统计数据失败', 500);
  }
}

module.exports = { fu_get_overview };
