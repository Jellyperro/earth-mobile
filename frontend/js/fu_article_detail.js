/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章详情页与评论
 */
const fu_article_detail_state = {
  fu_article_id: parseInt(fu_get_query('id'), 10) || 0
};

async function fu_load_article_detail() {
  const fuBox = document.getElementById('fu_article_detail');
  if (!fuBox) return;
  if (!fu_article_detail_state.fu_article_id) {
    fuBox.innerHTML = '<div class="fu_empty">缺少文章编号。</div>';
    return;
  }
  try {
    const fuData = await fu_request(`/articles/${fu_article_detail_state.fu_article_id}`);
    document.title = `${fuData.fu_title} · 户外生态自然科普`;
    const fuParagraphs = String(fuData.fu_content || '')
      .split('\n')
      .filter((fuLine) => fuLine.trim())
      .map((fuLine) => `<p>${fu_escape(fuLine)}</p>`)
      .join('');
    fuBox.innerHTML = `
      <div class="fu_detail_hero">
        <img src="${fu_escape(fuData.fu_cover)}" alt="${fu_escape(fuData.fu_title)}">
      </div>
      <h1 class="fu_detail_title">${fu_escape(fuData.fu_title)}</h1>
      <div class="fu_detail_meta">
        <span class="fu_tag fu_tag_gold">${fu_escape(fuData.fu_category_name)}</span>
        <span class="fu_tag">作者：${fu_escape(fuData.fu_author_name)}</span>
        <span class="fu_tag">${fu_format_date(fuData.fu_published_at)}</span>
        <span class="fu_tag">${fuData.fu_view_count} 次阅读</span>
      </div>
      <div class="fu_detail_content">${fuParagraphs}</div>
    `;
  } catch (fuErr) {
    console.error('[加载文章详情失败]', fuErr);
    fuBox.innerHTML = '<div class="fu_empty">未找到该文章，请返回列表重新选择。</div>';
  }
}

async function fu_load_user_options() {
  const fuSelect = document.getElementById('fu_comment_user');
  if (!fuSelect) return;
  try {
    const fuData = await fu_request('/users');
    fuSelect.innerHTML = fuData.fu_list.map((fuItem) => (
      `<option value="${fuItem.fu_id}">${fu_escape(fuItem.fu_nickname)}</option>`
    )).join('');
  } catch (fuErr) {
    console.error('[加载用户列表失败]', fuErr);
    fuSelect.innerHTML = '<option value="">用户加载失败</option>';
  }
}

async function fu_load_comments() {
  const fuBox = document.getElementById('fu_comment_list');
  const fuCount = document.getElementById('fu_comment_count');
  if (!fuBox) return;
  try {
    const fuData = await fu_request(`/articles/${fu_article_detail_state.fu_article_id}/comments`);
    if (fuCount) fuCount.textContent = `全部评论（${fuData.fu_total}）`;
    if (!fuData.fu_list.length) {
      fuBox.innerHTML = '<div class="fu_empty">还没有评论，来写下第一条观察笔记吧。</div>';
      return;
    }
    fuBox.innerHTML = fuData.fu_list.map((fuItem) => `
      <div class="fu_comment">
        <div class="fu_comment_head">
          <span class="fu_comment_name">${fu_escape(fuItem.fu_user_name)}</span>
          <span>${fu_format_date(fuItem.fu_created_at)} · ${fuItem.fu_like_count} 赞</span>
        </div>
        <p class="fu_comment_text">${fu_escape(fuItem.fu_content)}</p>
      </div>
    `).join('');
  } catch (fuErr) {
    console.error('[加载评论失败]', fuErr);
    fuBox.innerHTML = '<div class="fu_empty">评论加载失败。</div>';
  }
}

function fu_bind_comment_form() {
  const fuForm = document.getElementById('fu_comment_form');
  if (!fuForm) return;
  fuForm.addEventListener('submit', async (fuEvent) => {
    fuEvent.preventDefault();
    const fuSubmit = document.getElementById('fu_comment_submit');
    const fuUser = document.getElementById('fu_comment_user').value;
    const fuContent = document.getElementById('fu_comment_content').value.trim();
    if (!fuContent) {
      alert('请先填写评论内容');
      return;
    }
    fuSubmit.disabled = true;
    fuSubmit.textContent = '提交中...';
    try {
      await fu_request('/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          articleId: fu_article_detail_state.fu_article_id,
          userId: parseInt(fuUser, 10),
          content: fuContent
        })
      });
      document.getElementById('fu_comment_content').value = '';
      await fu_load_comments();
    } catch (fuErr) {
      console.error('[发表评论失败]', fuErr);
      alert(fuErr.message || '发表评论失败');
    } finally {
      fuSubmit.disabled = false;
      fuSubmit.textContent = '发表评论';
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  fu_load_article_detail();
  fu_load_user_options();
  fu_load_comments();
  fu_bind_comment_form();
});
