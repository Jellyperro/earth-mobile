/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 物种图鉴列表页
 */
const fu_species_state = {
  fu_category_id: parseInt(fu_get_query('categoryId'), 10) || 0,
  fu_keyword: '',
  fu_page: 1,
  fu_page_size: 8
};

async function fu_load_category_chips() {
  const fuBox = document.getElementById('fu_category_chips');
  if (!fuBox) return;
  try {
    const fuData = await fu_request('/categories');
    const fuChips = [`<button class="fu_chip ${fu_species_state.fu_category_id === 0 ? 'fu_active' : ''}" data-id="0">全部生态</button>`];
    fuData.fu_list.forEach((fuItem) => {
      const fuActive = fu_species_state.fu_category_id === fuItem.fu_id ? 'fu_active' : '';
      fuChips.push(`<button class="fu_chip ${fuActive}" data-id="${fuItem.fu_id}">${fu_escape(fuItem.fu_name)}</button>`);
    });
    fuBox.innerHTML = fuChips.join('');
    fuBox.querySelectorAll('.fu_chip').forEach((fuChip) => {
      fuChip.addEventListener('click', () => {
        fuBox.querySelectorAll('.fu_chip').forEach((fuNode) => fuNode.classList.remove('fu_active'));
        fuChip.classList.add('fu_active');
        fu_species_state.fu_category_id = parseInt(fuChip.dataset.id, 10);
        fu_species_state.fu_page = 1;
        fu_load_species();
      });
    });
  } catch (fuErr) {
    console.error('[加载分类失败]', fuErr);
    fuBox.innerHTML = '<span class="fu_empty">分类加载失败</span>';
  }
}

async function fu_load_species() {
  const fuBox = document.getElementById('fu_species_list');
  const fuPager = document.getElementById('fu_species_pager');
  if (!fuBox) return;
  fuBox.innerHTML = '<div class="fu_empty">正在加载物种数据...</div>';
  try {
    const fuQuery = new URLSearchParams({
      page: fu_species_state.fu_page,
      pageSize: fu_species_state.fu_page_size
    });
    if (fu_species_state.fu_category_id) fuQuery.set('categoryId', fu_species_state.fu_category_id);
    if (fu_species_state.fu_keyword) fuQuery.set('keyword', fu_species_state.fu_keyword);

    const fuData = await fu_request(`/species?${fuQuery.toString()}`);
    if (!fuData.fu_list.length) {
      fuBox.innerHTML = '<div class="fu_empty">没有找到匹配的物种，换个关键词试试。</div>';
      if (fuPager) fuPager.innerHTML = '';
      return;
    }
    fuBox.innerHTML = fuData.fu_list.map((fuItem) => `
      <a class="fu_card fu_reveal" href="species-detail.html?id=${fuItem.fu_id}">
        <div class="fu_card_thumb">
          <img src="${fu_escape(fuItem.fu_image)}" alt="${fu_escape(fuItem.fu_name)}">
          <span class="fu_card_badge">${fu_escape(fuItem.fu_protection_level)}</span>
        </div>
        <div class="fu_card_body">
          <h3 class="fu_card_title">${fu_escape(fuItem.fu_name)}</h3>
          <p class="fu_card_latin">${fu_escape(fuItem.fu_scientific_name)}</p>
          <p class="fu_card_desc">${fu_escape(fuItem.fu_intro)}</p>
          <div class="fu_card_meta">
            <span>${fu_escape(fuItem.fu_category_name)}</span>
            <span>${fuItem.fu_view_count} 次浏览</span>
          </div>
        </div>
      </a>
    `).join('');
    fu_render_reveal();
    fu_render_species_pager(fuData);
  } catch (fuErr) {
    console.error('[加载物种列表失败]', fuErr);
    fuBox.innerHTML = '<div class="fu_empty">物种数据加载失败，请稍后重试。</div>';
    if (fuPager) fuPager.innerHTML = '';
  }
}

function fu_render_species_pager(fuData) {
  const fuPager = document.getElementById('fu_species_pager');
  if (!fuPager) return;
  const fuTotalPage = Math.max(Math.ceil(fuData.fu_total / fuData.fu_page_size), 1);
  fuPager.innerHTML = `
    <button class="fu_btn fu_btn_ghost" id="fu_species_prev" ${fuData.fu_page <= 1 ? 'disabled' : ''}>上一页</button>
    <span>第 ${fuData.fu_page} / ${fuTotalPage} 页 · 共 ${fuData.fu_total} 条</span>
    <button class="fu_btn fu_btn_ghost" id="fu_species_next" ${fuData.fu_page >= fuTotalPage ? 'disabled' : ''}>下一页</button>
  `;
  document.getElementById('fu_species_prev').addEventListener('click', () => {
    if (fu_species_state.fu_page > 1) {
      fu_species_state.fu_page -= 1;
      fu_load_species();
    }
  });
  document.getElementById('fu_species_next').addEventListener('click', () => {
    if (fu_species_state.fu_page < fuTotalPage) {
      fu_species_state.fu_page += 1;
      fu_load_species();
    }
  });
}

function fu_bind_species_search() {
  const fuForm = document.getElementById('fu_species_search');
  if (!fuForm) return;
  fuForm.addEventListener('submit', (fuEvent) => {
    fuEvent.preventDefault();
    fu_species_state.fu_keyword = document.getElementById('fu_species_keyword').value.trim();
    fu_species_state.fu_page = 1;
    fu_load_species();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  fu_load_category_chips();
  fu_bind_species_search();
  fu_load_species();
});
