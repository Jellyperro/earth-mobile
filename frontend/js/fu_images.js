/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 影像库脚本：分类筛选、关键词搜索、搜索历史（localStorage）、分页
 * 2026-12-12 增补：卡片「找相似」入口与 aHash 相似影像结果面板
 */

(function (fuWindow) {
  'use strict';

  var fuHistoryKey = 'fu_search_history';
  var fuCategories = [];
  var fuCurrentList = [];
  var fuSimilarPool = null;
  var fuState = {
    page: 1,
    pageSize: 8,
    categoryId: 0,
    keyword: '',
    total: 0,
    totalPages: 1
  };

  function fu_skeleton_grid(fuCount) {
    var fuHtml = '';
    for (var fuI = 0; fuI < fuCount; fuI += 1) {
      fuHtml += '<div class="fu_skeleton_card"><div class="fu_skeleton fu_skeleton_media"></div>' +
        '<div class="fu_skeleton fu_skeleton_line"></div><div class="fu_skeleton fu_skeleton_line"></div></div>';
    }
    return fuHtml;
  }

  /* ---------- 搜索历史（localStorage） ---------- */
  function fu_read_history() {
    try {
      var fuRaw = fuWindow.localStorage.getItem(fuHistoryKey);
      var fuList = JSON.parse(fuRaw || '[]');
      if (!Array.isArray(fuList)) {
        return [];
      }
      return fuList.filter(function (fuItem) {
        return typeof fuItem === 'string' && fuItem.trim();
      }).slice(0, 6);
    } catch (fuErr) {
      console.error('[搜索历史] 读取失败', fuErr);
      return [];
    }
  }

  function fu_write_history(fuList) {
    try {
      fuWindow.localStorage.setItem(fuHistoryKey, JSON.stringify(fuList.slice(0, 6)));
    } catch (fuErr) {
      console.error('[搜索历史] 写入失败', fuErr);
    }
  }

  function fu_add_history(fuKeyword) {
    var fuWord = (fuKeyword || '').trim();
    if (!fuWord) {
      return;
    }
    var fuList = fu_read_history().filter(function (fuItem) {
      return fuItem !== fuWord;
    });
    fuList.unshift(fuWord);
    fu_write_history(fuList);
    fu_render_history();
  }

  function fu_render_history() {
    var fuWrap = document.getElementById('fu_search_history');
    if (!fuWrap) {
      return;
    }
    var fuList = fu_read_history();
    if (!fuList.length) {
      fuWrap.classList.add('fu_hidden');
      fuWrap.innerHTML = '';
      return;
    }
    fuWrap.classList.remove('fu_hidden');
    fuWrap.innerHTML = '<span class="fu_search_history_label">最近搜索</span>' +
      fuList.map(function (fuItem) {
        return '<button class="fu_history_chip" type="button" data-fu-history="' + fu_escape(fuItem) + '">' +
          fu_escape(fuItem) + '</button>';
      }).join('') +
      '<button class="fu_history_clear" type="button" id="fu_history_clear">清空</button>';
  }

  /* ---------- 分类 chips ---------- */
  function fu_update_chip_active() {
    var fuWrap = document.getElementById('fu_category_chips');
    if (!fuWrap) {
      return;
    }
    fuWrap.querySelectorAll('[data-fu-cat]').forEach(function (fuChip) {
      fuChip.classList.toggle('fu_chip_active', Number(fuChip.getAttribute('data-fu-cat')) === fuState.categoryId);
    });
  }

  function fu_render_category_chips() {
    var fuWrap = document.getElementById('fu_category_chips');
    if (!fuWrap) {
      return;
    }
    var fuTotalCount = fuCategories.reduce(function (fuSum, fuItem) {
      return fuSum + Number(fuItem.fu_image_count || 0);
    }, 0);

    var fuHtml = '<button class="fu_chip' + (fuState.categoryId === 0 ? ' fu_chip_active' : '') +
      '" type="button" data-fu-cat="0">全部影像 <span class="fu_chip_count">' + fuTotalCount + '</span></button>';

    fuHtml += fuCategories.map(function (fuItem) {
      return '<button class="fu_chip' + (Number(fuItem.fu_id) === fuState.categoryId ? ' fu_chip_active' : '') +
        '" type="button" data-fu-cat="' + fuItem.fu_id + '">' + fu_escape(fuItem.fu_name) +
        ' <span class="fu_chip_count">' + (fuItem.fu_image_count || 0) + '</span></button>';
    }).join('');

    fuWrap.innerHTML = fuHtml;
  }

  async function fu_load_categories() {
    try {
      var fuData = await fu_request('/api/categories');
      fuCategories = fuData.fu_list || [];
      fu_render_category_chips();
    } catch (fuErr) {
      console.error('[影像库] 分类加载失败', fuErr);
    }
  }

  /* ---------- 列表加载 ---------- */
  function fu_sync_url() {
    var fuParams = new URLSearchParams();
    if (fuState.categoryId) {
      fuParams.set('categoryId', fuState.categoryId);
    }
    if (fuState.keyword) {
      fuParams.set('keyword', fuState.keyword);
    }
    if (fuState.page > 1) {
      fuParams.set('page', fuState.page);
    }
    var fuQuery = fuParams.toString();
    fuWindow.history.replaceState(null, '', 'images.html' + (fuQuery ? '?' + fuQuery : ''));
  }

  function fu_result_text() {
    var fuText = '共 <strong>' + fu_format_number(fuState.total) + '</strong> 张影像';
    if (fuState.keyword) {
      fuText += ' · 关键词「<em>' + fu_escape(fuState.keyword) + '</em>」';
    }
    if (fuState.categoryId) {
      var fuCategory = fuCategories.find(function (fuItem) {
        return Number(fuItem.fu_id) === fuState.categoryId;
      });
      if (fuCategory) {
        fuText += ' · 分类「<em>' + fu_escape(fuCategory.fu_name) + '</em>」';
      }
    }
    return fuText;
  }

  function fu_bind_empty_reset() {
    var fuReset = document.getElementById('fu_empty_reset');
    if (!fuReset) {
      return;
    }
    fuReset.addEventListener('click', function () {
      fuState.categoryId = 0;
      fuState.keyword = '';
      fuState.page = 1;
      var fuInput = document.getElementById('fu_image_search_input');
      if (fuInput) {
        fuInput.value = '';
      }
      fu_update_chip_active();
      fu_load_list(true);
    });
  }

  async function fu_load_list(fuScrollToTop) {
    var fuGrid = document.getElementById('fu_image_grid');
    var fuResultText = document.getElementById('fu_result_text');
    var fuPagination = document.getElementById('fu_image_pagination');
    if (!fuGrid) {
      return;
    }

    fuGrid.innerHTML = fu_skeleton_grid(fuState.pageSize);
    fuPagination.innerHTML = '';
    fuResultText.textContent = '正在加载影像…';

    var fuParams = new URLSearchParams();
    fuParams.set('page', fuState.page);
    fuParams.set('pageSize', fuState.pageSize);
    if (fuState.categoryId) {
      fuParams.set('categoryId', fuState.categoryId);
    }
    if (fuState.keyword) {
      fuParams.set('keyword', fuState.keyword);
    }

    try {
      var fuData = await fu_request('/api/images?' + fuParams.toString());
      fuState.total = Number(fuData.fu_total || 0);
      fuState.totalPages = Math.max(1, Math.ceil(fuState.total / fuState.pageSize));

      if (fuState.page > fuState.totalPages) {
        fuState.page = fuState.totalPages;
        fu_load_list(fuScrollToTop);
        return;
      }

      var fuList = fuData.fu_list || [];
      fuCurrentList = fuList;
      if (!fuList.length) {
        fuGrid.innerHTML = fu_empty_html(
          '没有找到匹配的影像',
          '尝试更换关键词或切换分类，也可以浏览全部卫星影像。',
          '<button class="fu_btn fu_btn_secondary fu_btn_sm" type="button" id="fu_empty_reset">清空筛选</button>'
        );
        fu_bind_empty_reset();
      } else {
        fuGrid.innerHTML = fuList.map(function (fuItem) {
          return fu_image_card_html(fuItem, { fuSimilar: true });
        }).join('');
      }

      fuResultText.innerHTML = fu_result_text();
      fuPagination.innerHTML = fuState.total > 0 ?
        fu_pagination_html(fuState.page, fuState.totalPages, fuState.total) : '';

      fu_sync_url();

      if (fuScrollToTop) {
        var fuAnchor = document.getElementById('fu_list_anchor');
        if (fuAnchor) {
          fuAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } catch (fuErr) {
      console.error('[影像库] 列表加载失败', fuErr);
      fuGrid.innerHTML = fu_empty_html('影像加载失败', fuErr.message || '请稍后刷新页面');
      fuResultText.textContent = '加载失败';
    }
  }

  /* ---------- 找相似（aHash） ---------- */
  async function fu_load_similar_pool() {
    if (fuSimilarPool) {
      return fuSimilarPool;
    }

    var fuMerged = [];
    var fuSeen = {};

    function fu_push(fuItem) {
      var fuSrc = fuItem && fuItem.fu_image;
      if (!fuSrc || fuSeen[fuSrc]) {
        return;
      }
      fuSeen[fuSrc] = true;
      fuMerged.push(fuItem);
    }

    fuCurrentList.forEach(fu_push);
    try {
      var fuData = await fu_request('/api/images?page=1&pageSize=50');
      (fuData.fu_list || []).forEach(fu_push);
    } catch (fuErr) {
      console.error('[找相似] 全量影像加载失败，改用当前页影像', fuErr);
    }

    fuSimilarPool = fuMerged;
    console.log('[找相似] 候选影像数量', fuSimilarPool.length);
    return fuSimilarPool;
  }

  async function fu_run_similar(fuButton) {
    var fuSrc = fuButton.getAttribute('data-fu-similar-src') || '';
    var fuTitle = fuButton.getAttribute('data-fu-similar-title') || '该影像';

    if (!fuSrc) {
      fu_toast('该影像缺少图片地址，无法计算相似度', 'error');
      return;
    }

    var fuOriginalHtml = fuButton.innerHTML;
    fuButton.disabled = true;
    fuButton.innerHTML = '<span>计算中…</span>';

    try {
      var fuList = await fu_load_similar_pool();
      await fu_ahash_load(fuSrc);
      fu_open_similar_modal(fuSrc, fuTitle, fuList);
    } catch (fuErr) {
      console.error('[找相似] 计算失败', fuSrc, fuErr);
      fu_toast('相似影像计算失败，请稍后重试', 'error');
    } finally {
      fuButton.disabled = false;
      fuButton.innerHTML = fuOriginalHtml;
    }
  }

  /* ---------- 事件绑定 ---------- */
  function fu_bind_events() {
    var fuForm = document.getElementById('fu_image_search_form');
    var fuInput = document.getElementById('fu_image_search_input');

    var fuGrid = document.getElementById('fu_image_grid');
    if (fuGrid) {
      fuGrid.addEventListener('click', function (fuEvent) {
        var fuSimilarBtn = fuEvent.target.closest('[data-fu-similar-src]');
        if (!fuSimilarBtn) {
          return;
        }
        fuEvent.preventDefault();
        fuEvent.stopPropagation();
        if (fuSimilarBtn.disabled) {
          return;
        }
        fu_run_similar(fuSimilarBtn);
      });
    }

    if (fuForm) {
      fuForm.addEventListener('submit', function (fuEvent) {
        fuEvent.preventDefault();
        var fuKeyword = fuInput.value.trim();
        fuState.keyword = fuKeyword;
        fuState.page = 1;
        if (fuKeyword) {
          fu_add_history(fuKeyword);
        }
        fu_load_list(true);
      });
    }

    var fuChips = document.getElementById('fu_category_chips');
    if (fuChips) {
      fuChips.addEventListener('click', function (fuEvent) {
        var fuChip = fuEvent.target.closest('[data-fu-cat]');
        if (!fuChip) {
          return;
        }
        var fuCategoryId = Number(fuChip.getAttribute('data-fu-cat') || 0);
        if (fuCategoryId === fuState.categoryId) {
          return;
        }
        fuState.categoryId = fuCategoryId;
        fuState.page = 1;
        fu_update_chip_active();
        fu_load_list(true);
      });
    }

    var fuHistory = document.getElementById('fu_search_history');
    if (fuHistory) {
      fuHistory.addEventListener('click', function (fuEvent) {
        if (fuEvent.target.closest('#fu_history_clear')) {
          try {
            fuWindow.localStorage.removeItem(fuHistoryKey);
          } catch (fuErr) {
            console.error('[搜索历史] 清空失败', fuErr);
          }
          fu_render_history();
          return;
        }
        var fuChip = fuEvent.target.closest('[data-fu-history]');
        if (!fuChip) {
          return;
        }
        var fuKeyword = fuChip.getAttribute('data-fu-history') || '';
        fuState.keyword = fuKeyword;
        fuState.page = 1;
        if (fuInput) {
          fuInput.value = fuKeyword;
        }
        fu_add_history(fuKeyword);
        fu_load_list(true);
      });
    }

    var fuPagination = document.getElementById('fu_image_pagination');
    if (fuPagination) {
      fuPagination.addEventListener('click', function (fuEvent) {
        var fuButton = fuEvent.target.closest('[data-fu-page]');
        if (!fuButton || fuButton.disabled) {
          return;
        }
        if (fuButton.getAttribute('data-fu-page') === 'prev') {
          fuState.page = Math.max(1, fuState.page - 1);
        } else {
          fuState.page = Math.min(fuState.totalPages, fuState.page + 1);
        }
        fu_load_list(true);
      });
    }
  }

  function fu_init() {
    fu_render_header('images');
    fu_render_footer();
    fu_bind_scroll();

    var fuParams = new URLSearchParams(fuWindow.location.search);
    fuState.categoryId = Number(fuParams.get('categoryId') || 0) || 0;
    fuState.keyword = (fuParams.get('keyword') || '').trim();
    fuState.page = Math.max(1, Number(fuParams.get('page') || 1) || 1);

    var fuInput = document.getElementById('fu_image_search_input');
    if (fuInput) {
      fuInput.value = fuState.keyword;
    }

    fu_bind_events();
    fu_render_history();
    fu_load_categories();
    fu_load_list(false);
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
