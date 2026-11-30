/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章列表页
 */
const fu_article_state = {
  fu_category_id: parseInt(fu_get_query('categoryId'), 10) || 0,
  fu_keyword: '',
  fu_page: 1,
  fu_page_size: 6
};

async function fu_load_article_chips() {
  const fuBox = document.getElementById('fu_article_chips');
  if (!fuBox) return;
  try {
    const fuData = await fu_request('/categories');
    const fuChips = [`<button class="fu_chip ${fu_article_state.fu_category_id === 0 ? 'fu_active' : ''}" data-id="0">全部主题</button>`];
    fuData.fu_list.forEach((fuItem) => {
      const fuActive = fu_article_state.fu_category_id === fuItem.fu_id ? 'fu_active' : '';
      fuChips.push(`<button class="fu_chip ${fuActive}" data-id="${fuItem.fu_id}">${fu_escape(fuItem.fu_name)}</button>`);
    });
    fuBox.innerHTML = fuChips.join('');
    fuBox.querySelectorAll('.fu_chip').forEach((fuChip) => {
      fuChip.addEventListener('click', () => {
        fuBox.querySelectorAll('.fu_chip').forEach((fuNode) => fuNode.classList.remove('fu_active'));
        fuChip.classList.add('fu_active');
        fu_article_state.fu_category_id = parseInt(fuChip.dataset.id, 10);
        fu_article_state.fu_page = 1;
        fu_load_articles();
      });
    });
  } catch (fuErr) {
    console.error('[加载分类失败]', fuErr);
    fuBox.innerHTML = '<span class="fu_empty">分类加载失败</span>';
  }
}

async function fu_load_articles() {
  const fuBox = document.getElementById('fu_article_list');
  const fuPager = document.getElementById('fu_article_pager');
  if (!fuBox) return;
  fuBox.innerHTML = '<div class="fu_empty">正在加载科普文章...</div>';
  try {
    const fuQuery = new URLSearchParams({
      page: fu_article_state.fu_page,
      pageSize: fu_article_state.fu_page_size
    });
    if (fu_article_state.fu_category_id) fuQuery.set('categoryId', fu_article_state.fu_category_id);
    if (fu_article_state.fu_keyword) fuQuery.set('keyword', fu_article_state.fu_keyword);

    const fuData = await fu_request(`/articles?${fuQuery.toString()}`);
    if (!fuData.fu_list.length) {
      fuBox.innerHTML = '<div class="fu_empty">没有找到匹配的文章。</div>';
      if (fuPager) fuPager.innerHTML = '';
      return;
    }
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
    fu_render_article_pager(fuData);
  } catch (fuErr) {
    console.error('[加载文章列表失败]', fuErr);
    fuBox.innerHTML = '<div class="fu_empty">文章数据加载失败，请稍后重试。</div>';
    if (fuPager) fuPager.innerHTML = '';
  }
}

function fu_render_article_pager(fuData) {
  const fuPager = document.getElementById('fu_article_pager');
  if (!fuPager) return;
  const fuTotalPage = Math.max(Math.ceil(fuData.fu_total / fuData.fu_page_size), 1);
  fuPager.innerHTML = `
    <button class="fu_btn fu_btn_ghost" id="fu_article_prev" ${fuData.fu_page <= 1 ? 'disabled' : ''}>上一页</button>
    <span>第 ${fuData.fu_page} / ${fuTotalPage} 页 · 共 ${fuData.fu_total} 条</span>
    <button class="fu_btn fu_btn_ghost" id="fu_article_next" ${fuData.fu_page >= fuTotalPage ? 'disabled' : ''}>下一页</button>
  `;
  document.getElementById('fu_article_prev').addEventListener('click', () => {
    if (fu_article_state.fu_page > 1) {
      fu_article_state.fu_page -= 1;
      fu_load_articles();
    }
  });
  document.getElementById('fu_article_next').addEventListener('click', () => {
    if (fu_article_state.fu_page < fuTotalPage) {
      fu_article_state.fu_page += 1;
      fu_load_articles();
    }
  });
}

function fu_bind_article_search() {
  const fuForm = document.getElementById('fu_article_search');
  if (!fuForm) return;
  fuForm.addEventListener('submit', (fuEvent) => {
    fuEvent.preventDefault();
    fu_article_state.fu_keyword = document.getElementById('fu_article_keyword').value.trim();
    fu_article_state.fu_page = 1;
    fu_load_articles();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  fu_load_article_chips();
  fu_bind_article_search();
  fu_load_articles();
});
