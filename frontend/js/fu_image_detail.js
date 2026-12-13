/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 影像详情脚本：详情加载、收藏联动、AI 解读、评论区
 * 2026-12-12 增补：底部「相似影像推荐」区块（Canvas aHash 异步计算）
 */

(function (fuWindow) {
  'use strict';

  var fuImageId = 0;
  var fuImageData = null;
  var fuFavorited = false;
  var fuFavoriteBusy = false;

  function fu_show_error(fuMessage) {
    var fuLayout = document.getElementById('fu_detail_layout');
    if (!fuLayout) {
      return;
    }
    fuLayout.innerHTML = '<div style="grid-column:1 / -1;">' +
      fu_empty_html('未找到该影像', fuMessage || '影像可能已下架，请返回影像库浏览其他内容。',
        '<a class="fu_btn fu_btn_secondary fu_btn_sm" href="images.html">返回影像库</a>') +
      '</div>';
  }

  function fu_render_fav_btn() {
    var fuButton = document.getElementById('fu_fav_btn');
    if (!fuButton) {
      return;
    }
    fuButton.textContent = fuFavorited ? '已收藏' : '收藏影像';
    fuButton.classList.toggle('fu_btn_active', fuFavorited);
    fuButton.setAttribute('aria-pressed', fuFavorited ? 'true' : 'false');
    fuButton.disabled = fuFavoriteBusy;
  }

  function fu_render_detail(fuData) {
    fuImageData = fuData;

    document.getElementById('fu_breadcrumb_title').textContent = fuData.fu_title || '影像详情';
    document.getElementById('fu_detail_category').textContent = fuData.fu_category_name || '卫星影像';
    document.getElementById('fu_detail_title').textContent = fuData.fu_title || '未命名影像';
    document.getElementById('fu_detail_satellite').textContent = fuData.fu_satellite || '—';
    document.getElementById('fu_detail_captured').textContent = fu_format_date(fuData.fu_captured_at);
    document.getElementById('fu_detail_location').textContent = fuData.fu_location || '—';
    document.getElementById('fu_detail_views').textContent = fu_format_number(fuData.fu_view_count || 0) + ' 次';
    document.getElementById('fu_detail_likes').textContent = fu_format_number(fuData.fu_likes || 0) + ' 次';
    document.getElementById('fu_detail_desc').textContent = fuData.fu_description || '该影像暂未提供文字简介。';

    var fuCategoryLink = document.getElementById('fu_detail_category_link');
    fuCategoryLink.textContent = fuData.fu_category_name || '—';
    fuCategoryLink.href = 'images.html?categoryId=' + encodeURIComponent(fuData.fu_category_id);

    var fuImage = document.getElementById('fu_detail_image');
    var fuSkeleton = document.getElementById('fu_detail_media_skeleton');
    fuImage.alt = fuData.fu_title || '卫星影像';
    fuImage.addEventListener('load', function () {
      fuImage.classList.remove('fu_hidden');
      if (fuSkeleton) {
        fuSkeleton.remove();
      }
    });
    fuImage.addEventListener('error', function () {
      console.error('[影像详情] 图片加载失败', fuData.fu_image);
      if (fuSkeleton) {
        fuSkeleton.remove();
      }
    });
    fuImage.src = fuData.fu_image || '';

    document.title = (fuData.fu_title || '影像详情') + ' / 地球观测站';

    fu_load_similar();
  }

  /* ---------- 相似影像推荐（aHash，异步计算不阻塞主内容） ---------- */
  async function fu_load_similar() {
    var fuGrid = document.getElementById('fu_similar_grid');
    if (!fuGrid || !fuImageData) {
      return;
    }

    fuGrid.innerHTML = fu_loading_html('正在计算相似影像');

    try {
      var fuData = await fu_request('/api/images?page=1&pageSize=50');
      var fuList = fuData.fu_list || [];
      var fuResults = await fu_find_similar(fuImageData.fu_image, fuList, 4);

      if (!fuResults.length) {
        console.error('[相似影像] 没有可用的相似结果', fuImageData.fu_image);
        fuGrid.innerHTML = fu_empty_html('暂无相似影像', '没有可比较的影像指纹，可稍后刷新页面重试。');
        return;
      }

      fuGrid.innerHTML = fuResults.map(function (fuRow) {
        var fuItem = fu_similar_find_item(fuList, fuRow.fu_src) || {};
        return fu_similar_card_html(fuRow.fu_src, fuItem.fu_title, fuItem.fu_id, fuRow.fu_score);
      }).join('');
    } catch (fuErr) {
      console.error('[相似影像] 计算失败', fuErr);
      fuGrid.innerHTML = fu_empty_html('暂无相似影像', '相似影像计算失败，请稍后刷新页面重试。');
    }
  }

  async function fu_load_detail() {
    try {
      var fuData = await fu_request('/api/images/' + fuImageId);
      fu_render_detail(fuData);
      fu_render_fav_btn();
      fu_check_favorite();
      fu_mount_comments(document.getElementById('fu_comments_mount'), 'image', fuImageId);
    } catch (fuErr) {
      console.error('[影像详情] 加载失败', fuErr);
      fu_show_error(fuErr.message);
    }
  }

  async function fu_check_favorite() {
    if (!fu_is_login()) {
      return;
    }
    try {
      var fuData = await fu_request('/api/favorites', { fu_no_redirect: true });
      var fuList = fuData.fu_list || [];
      fuFavorited = fuList.some(function (fuItem) {
        return Number(fuItem.fu_id) === Number(fuImageId);
      });
      fu_render_fav_btn();
    } catch (fuErr) {
      console.error('[收藏状态] 查询失败', fuErr);
      if (fuErr.fuCode === 401) {
        fu_logout_local();
      }
    }
  }

  function fu_change_likes(fuDelta) {
    if (!fuImageData) {
      return;
    }
    fuImageData.fu_likes = Math.max(0, Number(fuImageData.fu_likes || 0) + fuDelta);
    document.getElementById('fu_detail_likes').textContent = fu_format_number(fuImageData.fu_likes) + ' 次';
  }

  async function fu_toggle_favorite() {
    if (!fu_is_login()) {
      fuWindow.location.href = 'login.html?redirect=' + encodeURIComponent(fu_current_redirect());
      return;
    }
    if (fuFavoriteBusy) {
      return;
    }

    fuFavoriteBusy = true;
    var fuButton = document.getElementById('fu_fav_btn');
    fuButton.textContent = fuFavorited ? '取消中…' : '收藏中…';
    fuButton.disabled = true;

    try {
      var fuData;
      if (fuFavorited) {
        fuData = await fu_request('/api/favorites/' + fuImageId, { method: 'DELETE' });
      } else {
        fuData = await fu_request('/api/favorites', {
          method: 'POST',
          body: JSON.stringify({ imageId: Number(fuImageId) })
        });
      }
      console.log('[收藏] 操作结果', fuData);
      fuFavorited = !!fuData.fu_favorited;
      fu_change_likes(fuFavorited ? 1 : -1);
      fu_toast(fuFavorited ? '已加入收藏' : '已取消收藏', 'success');
    } catch (fuErr) {
      console.error('[收藏] 操作失败', fuErr);
      fu_toast(fuErr.message || '收藏操作失败', 'error');
    } finally {
      fuFavoriteBusy = false;
      fu_render_fav_btn();
    }
  }

  async function fu_generate_ai() {
    if (!fu_is_login()) {
      fuWindow.location.href = 'login.html?redirect=' + encodeURIComponent(fu_current_redirect());
      return;
    }

    var fuButton = document.getElementById('fu_ai_btn');
    var fuBox = document.getElementById('fu_ai_box');
    var fuText = document.getElementById('fu_ai_text');
    var fuHint = document.getElementById('fu_ai_hint');

    fuButton.disabled = true;
    fuButton.textContent = '正在生成…';
    fuBox.classList.remove('fu_hidden');
    fuHint.classList.add('fu_hidden');
    fuText.innerHTML = '<span class="fu_ai_loading"><span class="fu_loading_dot"></span><span class="fu_loading_dot"></span><span>正在解读这幅影像…</span></span>';

    try {
      var fuData = await fu_request('/api/ai/interpret', {
        method: 'POST',
        body: JSON.stringify({ imageId: Number(fuImageId) })
      });
      console.log('[AI 解读] 结果', fuData);
      fuText.textContent = fuData.fu_summary || '暂无解读内容';
      fuHint.classList.toggle('fu_hidden', fuData.fu_mode !== 'local');
    } catch (fuErr) {
      console.error('[AI 解读] 生成失败', fuErr);
      fuText.textContent = fuErr.message || 'AI 解读生成失败，请稍后重试。';
      fu_toast(fuErr.message || 'AI 解读生成失败', 'error');
    } finally {
      fuButton.disabled = false;
      fuButton.textContent = '生成 AI 解读';
    }
  }

  function fu_init() {
    fu_render_header('images');
    fu_render_footer();
    fu_bind_scroll();

    fuImageId = Number(fu_get_query('id') || 0);
    if (!fuImageId) {
      fu_show_error('缺少有效的影像编号，请从影像库进入详情页。');
      return;
    }

    var fuFavButton = document.getElementById('fu_fav_btn');
    if (fuFavButton) {
      fuFavButton.addEventListener('click', fu_toggle_favorite);
    }
    var fuAiButton = document.getElementById('fu_ai_btn');
    if (fuAiButton) {
      fuAiButton.addEventListener('click', fu_generate_ai);
    }

    fu_load_detail();
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
