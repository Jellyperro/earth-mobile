/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 请求参数解析工具
 */
function fu_parse_pagination(fuQuery) {
  const fuPage = Math.max(parseInt(fuQuery.page, 10) || 1, 1);
  const fuPageSize = Math.min(Math.max(parseInt(fuQuery.pageSize, 10) || 8, 1), 50);
  return { fuPage, fuPageSize, fuOffset: (fuPage - 1) * fuPageSize };
}

module.exports = { fu_parse_pagination };
