/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 请求参数校验工具
 */

// 用户名：3-20 位字母、数字或下划线
const FU_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
// 邮箱基础格式
const FU_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// 分类英文标识：1-32 位字母、数字、下划线或连字符
const FU_SLUG_REG = /^[A-Za-z0-9_-]{1,32}$/;
// 日期：YYYY-MM-DD
const FU_DATE_REG = /^\d{4}-\d{2}-\d{2}$/;

/**
 * 去除字符串首尾空白，非字符串返回空串
 * @param {*} fuValue
 * @returns {string}
 */
function fu_text(fuValue) {
  return typeof fuValue === 'string' ? fuValue.trim() : '';
}

/**
 * 转换为正整数，非法返回 0
 * @param {*} fuValue
 * @returns {number}
 */
function fu_positive_int(fuValue) {
  const fuNum = Number(fuValue);
  if (!Number.isInteger(fuNum) || fuNum <= 0) return 0;
  return fuNum;
}

/**
 * 转换为非负整数，非法返回指定默认值
 * @param {*} fuValue
 * @param {number} fuDefault
 * @returns {number}
 */
function fu_non_negative_int(fuValue, fuDefault = 0) {
  const fuNum = Number(fuValue);
  if (!Number.isInteger(fuNum) || fuNum < 0) return fuDefault;
  return fuNum;
}

/**
 * 校验 YYYY-MM-DD 日期是否真实存在
 * @param {string} fuValue
 * @returns {boolean}
 */
function fu_valid_date(fuValue) {
  if (!FU_DATE_REG.test(fuValue)) return false;
  const fuDate = new Date(`${fuValue}T00:00:00`);
  if (Number.isNaN(fuDate.getTime())) return false;
  const fuYear = fuDate.getFullYear();
  const fuMonth = String(fuDate.getMonth() + 1).padStart(2, '0');
  const fuDay = String(fuDate.getDate()).padStart(2, '0');
  return `${fuYear}-${fuMonth}-${fuDay}` === fuValue;
}

/**
 * 解析日期时间参数，合法返回 Date，非法返回 null
 * @param {string} fuValue
 * @returns {Date|null}
 */
function fu_parse_datetime(fuValue) {
  if (!fuValue) return null;
  const fuDate = new Date(String(fuValue).replace(' ', 'T'));
  if (Number.isNaN(fuDate.getTime())) return null;
  return fuDate;
}

module.exports = {
  FU_USERNAME_REG,
  FU_EMAIL_REG,
  FU_SLUG_REG,
  FU_DATE_REG,
  fu_text,
  fu_positive_int,
  fu_non_negative_int,
  fu_valid_date,
  fu_parse_datetime
};
