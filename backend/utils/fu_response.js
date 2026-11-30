/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 统一 JSON 响应工具
 */
function fu_ok(fuRes, fuData = null, fuMsg = '请求成功') {
  fuRes.json({ code: 0, msg: fuMsg, data: fuData });
}

function fu_fail(fuRes, fuMsg = '请求失败', fuCode = 1, fuStatus = 200) {
  fuRes.status(fuStatus).json({ code: fuCode, msg: fuMsg, data: null });
}

module.exports = { fu_ok, fu_fail };
