/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 地球故事列表脚本：分类筛选、横向列表、分页
 */

(function (fuWindow) {
  'use strict';

  var fuCategories = [];
  var fuState = {
    page: 1,
    pageSize: 6,
    categoryId: 0,
    total: 0,
    totalPages: 1
  };

  function fu_skeleton_rows(fuCount) {
    var fuHtml = '';
    for (var fuI = 0; fuI < fuCount; fuI += 1) {
      fuHtml += '<div class="fu_skeleton_card" style="display:grid;grid-template-columns:300px 1fr;">' +
        '<div class="fu_skeleton" style="min-height:200px;"></div>' +
        '<div style="padding:30px;"><div class="fu_skeleton" style="height:16px;margin-bottom:14px;"></div>' +
        '<div class="fu_skeleton" style="height:12px;width:60%;"></div></div></div>';
    }
    return fuHtml;
  }

  function fu_update_chip_active() {
    var fuWrap = document.getElementById('fu_story_category_chips');
    if (!fuWrap) {
      return;
    }
    fuWrap.querySelectorAll('[data-fu-cat]').forEach(function (fuChip) {
      fuChip.classList.toggle('fu_chip_active', Number(fuChip.getAttribute('data-fu-cat')) === fuState.categoryId);
    });
  }

  function fu_render_category_chips() {
    var fuWrap = document.getElementById('fu_story_category_chips');
    if (!fuWrap) {
      return;
    }
    var fuHtml = '<button class="fu_chip' + (fuState.categoryId === 0 ? ' fu_chip_active' : '') +
      '" type="button" data-fu-cat="0">全部故事</button>';

    fuHtml += fuCategories.map(function (fuItem) {
      return '<button class="fu_chip' + (Number(fuItem.fu_id) === fuState.categoryId ? ' fu_chip_active' : '') +
        '" type="button" data-fu-cat="' + fuItem.fu_id + '">' + fu_escape(fuItem.fu_name) + '</button>';
    }).join('');

    fuWrap.innerHTML = fuHtml;
  }

  async function fu_load_categories() {
    try {
      var fuData = await fu_request('/api/categories');
      fuCategories = fuData.fu_list || [];
      fu_render_category_chips();
    } catch (fuErr) {
      console.error('[地球故事] 分类加载失败', fuErr);
    }
  }

  function fu_sync_url() {
    var fuParams = new URLSearchParams();
    if (fuState.categoryId) {
      fuParams.set('categoryId', fuState.categoryId);
    }
    if (fuState.page > 1) {
      fuParams.set('page', fuState.page);
    }
    var fuQuery = fuParams.toString();
    fuWindow.history.replaceState(null, '', 'stories.html' + (fuQuery ? '?' + fuQuery : ''));
  }

  function fu_result_text() {
    var fuText = '共 <strong>' + fu_format_number(fuState.total) + '</strong> 篇故事';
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
      fuState.page = 1;
      fu_update_chip_active();
      fu_load_list(true);
    });
  }

  async function fu_load_list(fuScrollToTop) {
    var fuList = document.getElementById('fu_story_list');
    var fuResultText = document.getElementById('fu_story_result_text');
    var fuPagination = document.getElementById('fu_story_pagination');
    if (!fuList) {
      return;
    }

    fuList.innerHTML = fu_skeleton_rows(3);
    fuPagination.innerHTML = '';
    fuResultText.textContent = '正在加载故事…';

    var fuParams = new URLSearchParams();
    fuParams.set('page', fuState.page);
    fuParams.set('pageSize', fuState.pageSize);
    if (fuState.categoryId) {
      fuParams.set('categoryId', fuState.categoryId);
    }

    try {
      var fuData = await fu_request('/api/stories?' + fuParams.toString());
      fuState.total = Number(fuData.fu_total || 0);
      fuState.totalPages = Math.max(1, Math.ceil(fuState.total / fuState.pageSize));

      if (fuState.page > fuState.totalPages) {
        fuState.page = fuState.totalPages;
        fu_load_list(fuScrollToTop);
        return;
      }

      var fuDataList = fuData.fu_list || [];
      if (!fuDataList.length) {
        fuList.innerHTML = fu_empty_html(
          '这个分类下还没有故事',
          '可以切换到其他观测分类，或浏览全部地球故事。',
          '<button class="fu_btn fu_btn_secondary fu_btn_sm" type="button" id="fu_empty_reset">查看全部故事</button>'
        );
        fu_bind_empty_reset();
      } else {
        fuList.innerHTML = fuDataList.map(function (fuItem) {
          return fu_story_card_html(fuItem, 'row');
        }).join('');
      }

      fuResultText.innerHTML = fu_result_text();
      fuPagination.innerHTML = fuState.total > 0 ?
        fu_pagination_html(fuState.page, fuState.totalPages, fuState.total) : '';

      fu_sync_url();

      if (fuScrollToTop) {
        var fuAnchor = document.getElementById('fu_story_anchor');
        if (fuAnchor) {
          fuAnchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    } catch (fuErr) {
      console.error('[地球故事] 列表加载失败', fuErr);
      fuList.innerHTML = fu_empty_html('故事加载失败', fuErr.message || '请稍后刷新页面');
      fuResultText.textContent = '加载失败';
    }
  }

  function fu_bind_events() {
    var fuChips = document.getElementById('fu_story_category_chips');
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

    var fuPagination = document.getElementById('fu_story_pagination');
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
    fu_render_header('stories');
    fu_render_footer();
    fu_bind_scroll();

    var fuParams = new URLSearchParams(fuWindow.location.search);
    fuState.categoryId = Number(fuParams.get('categoryId') || 0) || 0;
    fuState.page = Math.max(1, Number(fuParams.get('page') || 1) || 1);

    fu_bind_events();
    fu_load_categories();
    fu_load_list(false);
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
