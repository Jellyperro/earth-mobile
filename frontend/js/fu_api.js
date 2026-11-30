/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 公共请求与渲染工具
 */
const fu_API_BASE = '/api';

async function fu_request(fuPath, fuOptions) {
  const fuUrl = `${fu_API_BASE}${fuPath}`;
  const fuRes = await fetch(fuUrl, fuOptions || {});
  let fuJson;
  try {
    fuJson = await fuRes.json();
  } catch (fuErr) {
    console.error('[接口解析失败]', fuUrl, fuErr);
    throw new Error('接口返回格式异常');
  }
  console.log('[接口返回]', fuUrl, fuJson);
  if (fuJson.code !== 0) {
    console.error('[接口错误]', fuUrl, fuJson.msg);
    throw new Error(fuJson.msg || '接口请求失败');
  }
  return fuJson.data;
}

function fu_escape(fuValue) {
  const fuMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  };
  return String(fuValue === null || fuValue === undefined ? '' : fuValue)
    .replace(/[&<>"']/g, (fuChar) => fuMap[fuChar]);
}

function fu_get_query(fuKey) {
  return new URLSearchParams(window.location.search).get(fuKey);
}

function fu_format_date(fuValue) {
  if (!fuValue) return '';
  return String(fuValue).replace('T', ' ').slice(0, 10);
}

function fu_render_reveal() {
  const fuItems = document.querySelectorAll('.fu_reveal');
  if (!('IntersectionObserver' in window)) {
    fuItems.forEach((fuItem) => fuItem.classList.add('fu_show'));
    return;
  }
  const fuObserver = new IntersectionObserver((fuEntries) => {
    fuEntries.forEach((fuEntry) => {
      if (fuEntry.isIntersecting) {
        fuEntry.target.classList.add('fu_show');
        fuObserver.unobserve(fuEntry.target);
      }
    });
  }, { threshold: 0.12 });
  fuItems.forEach((fuItem) => fuObserver.observe(fuItem));
}

document.addEventListener('DOMContentLoaded', fu_render_reveal);
