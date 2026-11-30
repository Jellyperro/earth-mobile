/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 用户控制器
 */
const fuUserModel = require('../models/fu_user_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');

async function fu_list_users(fuReq, fuRes) {
  try {
    const fuList = await fuUserModel.fu_find_all_users();
    fu_ok(fuRes, { fu_total: fuList.length, fu_list: fuList });
  } catch (fuErr) {
    console.error('[获取用户列表失败]', fuErr);
    fu_fail(fuRes, '获取用户列表失败', 500);
  }
}

module.exports = { fu_list_users };
