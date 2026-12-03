/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 全站搜索脚本：关键词检索、影像 / 故事双 tab、URL 同步
 */

(function (fuWindow) {
  'use strict';

  var fuState = {
    keyword: '',
    imageTotal: 0,
    storyTotal: 0
  };

  function fu_skeleton_cards(fuCount) {
    var fuHtml = '';
    for (var fuI = 0; fuI < fuCount; fuI += 1) {
      fuHtml += '<div class="fu_skeleton_card"><div class="fu_skeleton fu_skeleton_media"></div>' +
        '<div class="fu_skeleton fu_skeleton_line"></div><div class="fu_skeleton fu_skeleton_line"></div></div>';
    }
    return fuHtml;
  }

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

  function fu_switch_tab(fuTabName) {
    var fuTabs = document.getElementById('fu_search_tabs');
    if (!fuTabs) {
      return;
    }
    fuTabs.querySelectorAll('[data-fu-tab]').forEach(function (fuButton) {
      var fuActive = fuButton.getAttribute('data-fu-tab') === fuTabName;
      fuButton.classList.toggle('fu_tab_active', fuActive);
      fuButton.setAttribute('aria-selected', fuActive ? 'true' : 'false');
    });
    document.getElementById('fu_search_images_panel').classList.toggle('fu_hidden', fuTabName !== 'images');
    document.getElementById('fu_search_stories_panel').classList.toggle('fu_hidden', fuTabName !== 'stories');
  }

  function fu_update_counts() {
    var fuImageCount = document.getElementById('fu_tab_image_count');
    var fuStoryCount = document.getElementById('fu_tab_story_count');
    if (fuImageCount) {
      fuImageCount.textContent = fuState.imageTotal;
    }
    if (fuStoryCount) {
      fuStoryCount.textContent = fuState.storyTotal;
    }
  }

  function fu_update_summary() {
    var fuSummary = document.getElementById('fu_search_summary');
    if (!fuSummary) {
      return;
    }
    if (!fuState.keyword) {
      fuSummary.textContent = '输入关键词后开始搜索';
      return;
    }
    fuSummary.innerHTML = '关键词「<em>' + fu_escape(fuState.keyword) + '</em>」 · 影像 <strong>' +
      fu_format_number(fuState.imageTotal) + '</strong> 条 · 故事 <strong>' +
      fu_format_number(fuState.storyTotal) + '</strong> 条';
  }

  async function fu_load_results() {
    var fuImageGrid = document.getElementById('fu_search_images');
    var fuStoryList = document.getElementById('fu_search_stories');
    if (!fuImageGrid || !fuStoryList) {
      return;
    }

    fuImageGrid.innerHTML = fu_skeleton_cards(4);
    fuStoryList.innerHTML = fu_skeleton_rows(2);
    document.getElementById('fu_search_summary').textContent = '正在检索「' + fuState.keyword + '」…';

    try {
      var fuParams = new URLSearchParams();
      fuParams.set('keyword', fuState.keyword);
      fuParams.set('page', '1');
      fuParams.set('pageSize', '12');

      var fuData = await fu_request('/api/search?' + fuParams.toString());
      var fuImages = fuData.fu_images || [];
      var fuStories = fuData.fu_stories || [];

      fuState.imageTotal = Number(fuData.fu_image_total || fuImages.length);
      fuState.storyTotal = Number(fuData.fu_story_total || fuStories.length);
      fu_update_counts();
      fu_update_summary();

      if (!fuImages.length) {
        fuImageGrid.innerHTML = '<div style="grid-column:1 / -1;">' + fu_empty_html(
          '没有匹配的影像',
          '换一个关键词试试，或前往影像库按分类浏览。',
          '<a class="fu_btn fu_btn_secondary fu_btn_sm" href="images.html">前往影像库</a>'
        ) + '</div>';
      } else {
        fuImageGrid.innerHTML = fuImages.map(function (fuItem) {
          return fu_image_card_html(fuItem);
        }).join('');
      }

      if (!fuStories.length) {
        fuStoryList.innerHTML = fu_empty_html(
          '没有匹配的故事',
          '换一个关键词试试，或阅读全部地球故事。',
          '<a class="fu_btn fu_btn_secondary fu_btn_sm" href="stories.html">阅读全部故事</a>'
        );
      } else {
        fuStoryList.innerHTML = fuStories.map(function (fuItem) {
          return fu_story_card_html(fuItem, 'row');
        }).join('');
      }
    } catch (fuErr) {
      console.error('[全站搜索] 检索失败', fuErr);
      fuState.imageTotal = 0;
      fuState.storyTotal = 0;
      fu_update_counts();
      document.getElementById('fu_search_summary').textContent = '检索失败';
      fuImageGrid.innerHTML = '<div style="grid-column:1 / -1;">' +
        fu_empty_html('检索失败', fuErr.message || '请稍后重试') + '</div>';
      fuStoryList.innerHTML = fu_empty_html('检索失败', fuErr.message || '请稍后重试');
    }
  }

  function fu_bind_events() {
    var fuForm = document.getElementById('fu_search_form');
    var fuInput = document.getElementById('fu_search_input');
    var fuTabs = document.getElementById('fu_search_tabs');

    if (fuForm) {
      fuForm.addEventListener('submit', function (fuEvent) {
        fuEvent.preventDefault();
        var fuKeyword = fuInput.value.trim();
        if (!fuKeyword) {
          fuInput.focus();
          return;
        }
        fuState.keyword = fuKeyword;
        fuWindow.history.replaceState(null, '', 'search.html?keyword=' + encodeURIComponent(fuKeyword));
        fu_load_results();
      });
    }

    if (fuTabs) {
      fuTabs.addEventListener('click', function (fuEvent) {
        var fuButton = fuEvent.target.closest('[data-fu-tab]');
        if (!fuButton) {
          return;
        }
        fu_switch_tab(fuButton.getAttribute('data-fu-tab'));
      });
    }
  }

  function fu_init() {
    fu_render_header('search');
    fu_render_footer();
    fu_bind_scroll();

    var fuInput = document.getElementById('fu_search_input');
    fuState.keyword = fu_get_query('keyword').trim();
    if (fuInput) {
      fuInput.value = fuState.keyword;
    }

    fu_bind_events();

    if (fuState.keyword) {
      fu_load_results();
    }
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
