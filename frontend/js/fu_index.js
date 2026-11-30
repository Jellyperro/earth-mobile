/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 首页统计与最新内容
 */
async function fu_load_overview() {
  const fuNodes = {
    fu_category_count: document.getElementById('fu_stat_category'),
    fu_species_count: document.getElementById('fu_stat_species'),
    fu_article_count: document.getElementById('fu_stat_article'),
    fu_view_count: document.getElementById('fu_stat_view')
  };
  try {
    const fuData = await fu_request('/stats/overview');
    Object.keys(fuNodes).forEach((fuKey) => {
      if (fuNodes[fuKey]) {
        fuNodes[fuKey].textContent = Number(fuData[fuKey] || 0).toLocaleString('zh-CN');
      }
    });
  } catch (fuErr) {
    console.error('[加载统计数据失败]', fuErr);
    Object.values(fuNodes).forEach((fuNode) => {
      if (fuNode) fuNode.textContent = '--';
    });
  }
}

async function fu_load_latest_species() {
  const fuBox = document.getElementById('fu_latest_species');
  if (!fuBox) return;
  try {
    const fuData = await fu_request('/species?page=1&pageSize=4&sort=hot');
    fuBox.innerHTML = fuData.fu_list.map((fuItem) => `
      <a class="fu_card fu_reveal" href="species-detail.html?id=${fuItem.fu_id}">
        <div class="fu_card_thumb">
          <img src="${fu_escape(fuItem.fu_image)}" alt="${fu_escape(fuItem.fu_name)}">
          <span class="fu_card_badge">${fu_escape(fuItem.fu_protection_level)}</span>
        </div>
        <div class="fu_card_body">
          <h3 class="fu_card_title">${fu_escape(fuItem.fu_name)}</h3>
          <p class="fu_card_latin">${fu_escape(fuItem.fu_scientific_name)}</p>
          <p class="fu_card_desc">${fu_escape(fuItem.fu_habitat)}</p>
          <div class="fu_card_meta">
            <span>${fu_escape(fuItem.fu_category_name)}</span>
            <span>${fuItem.fu_view_count} 次浏览</span>
          </div>
        </div>
      </a>
    `).join('');
    fu_render_reveal();
  } catch (fuErr) {
    console.error('[加载精选物种失败]', fuErr);
    fuBox.innerHTML = '<div class="fu_empty">精选物种加载失败，请稍后重试。</div>';
  }
}

async function fu_load_latest_articles() {
  const fuBox = document.getElementById('fu_latest_articles');
  if (!fuBox) return;
  try {
    const fuData = await fu_request('/articles?page=1&pageSize=3');
    fuBox.innerHTML = fuData.fu_list.map((fuItem) => `
      <a class="fu_article_row fu_reveal" href="article-detail.html?id=${fuItem.fu_id}">
        <div class="fu_article_cover">
          <img src="${fu_escape(fuItem.fu_cover)}" alt="${fu_escape(fuItem.fu_title)}">
        </div>
        <div class="fu_article_info">
          <span class="fu_article_tag">${fu_escape(fuItem.fu_category_name)}</span>
          <h3 class="fu_article_title">${fu_escape(fuItem.fu_title)}</h3>
          <p class="fu_article_summary">${fu_escape(fuItem.fu_summary)}</p>
          <div class="fu_article_meta">
            <span>${fu_escape(fuItem.fu_author_name)}</span>
            <span>${fu_format_date(fuItem.fu_published_at)}</span>
            <span>${fuItem.fu_view_count} 次阅读</span>
          </div>
        </div>
      </a>
    `).join('');
    fu_render_reveal();
  } catch (fuErr) {
    console.error('[加载最新文章失败]', fuErr);
    fuBox.innerHTML = '<div class="fu_empty">最新文章加载失败，请稍后重试。</div>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  fu_load_overview();
  fu_load_latest_species();
  fu_load_latest_articles();
});
