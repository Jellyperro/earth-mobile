/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 物种详情页
 */
async function fu_load_species_detail() {
  const fuBox = document.getElementById('fu_species_detail');
  if (!fuBox) return;
  const fuId = parseInt(fu_get_query('id'), 10);
  if (!fuId) {
    fuBox.innerHTML = '<div class="fu_empty">缺少物种编号。</div>';
    return;
  }
  try {
    const fuData = await fu_request(`/species/${fuId}`);
    document.title = `${fuData.fu_name} · 户外生态自然科普`;
    fuBox.innerHTML = `
      <div class="fu_detail_hero">
        <img src="${fu_escape(fuData.fu_image)}" alt="${fu_escape(fuData.fu_name)}">
      </div>
      <h1 class="fu_detail_title">${fu_escape(fuData.fu_name)}</h1>
      <p class="fu_detail_latin">${fu_escape(fuData.fu_scientific_name)}</p>
      <div class="fu_detail_meta">
        <span class="fu_tag fu_tag_gold">${fu_escape(fuData.fu_protection_level)}</span>
        <span class="fu_tag">${fu_escape(fuData.fu_category_name)}</span>
        <span class="fu_tag">${fuData.fu_view_count} 次浏览</span>
      </div>
      <div class="fu_detail_content">
        <p>${fu_escape(fuData.fu_intro)}</p>
      </div>
      <div class="fu_info_box">
        <div class="fu_info_row">
          <span class="fu_info_label">栖息分布</span>
          <span>${fu_escape(fuData.fu_habitat)}</span>
        </div>
        <div class="fu_info_row">
          <span class="fu_info_label">所属生态</span>
          <span>${fu_escape(fuData.fu_category_name)} · ${fu_escape(fuData.fu_category_description)}</span>
        </div>
        <div class="fu_info_row">
          <span class="fu_info_label">保护级别</span>
          <span>${fu_escape(fuData.fu_protection_level)}</span>
        </div>
        <div class="fu_info_row">
          <span class="fu_info_label">收录时间</span>
          <span>${fu_format_date(fuData.fu_created_at)}</span>
        </div>
      </div>
    `;
  } catch (fuErr) {
    console.error('[加载物种详情失败]', fuErr);
    fuBox.innerHTML = '<div class="fu_empty">未找到该物种，请返回图鉴重新选择。</div>';
  }
}

document.addEventListener('DOMContentLoaded', fu_load_species_detail);
