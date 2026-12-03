/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 故事详情脚本：正文渲染、页内评论、相关故事
 */

(function (fuWindow) {
  'use strict';

  var fuStoryId = 0;

  function fu_show_error(fuMessage) {
    var fuArticle = document.querySelector('.fu_article');
    if (!fuArticle) {
      return;
    }
    fuArticle.innerHTML = '<div class="fu_container" style="max-width:920px;">' +
      fu_empty_html('未找到这篇故事', fuMessage || '故事可能已下架，请返回故事列表浏览其他内容。',
        '<a class="fu_btn fu_btn_secondary fu_btn_sm" href="stories.html">返回地球故事</a>') +
      '</div>';
    var fuRelated = document.getElementById('fu_related_wrap');
    if (fuRelated) {
      fuRelated.classList.add('fu_hidden');
    }
  }

  function fu_render_story(fuData) {
    document.getElementById('fu_breadcrumb_title').textContent = fuData.fu_title || '故事详情';
    document.getElementById('fu_story_category').textContent = fuData.fu_category_name || '地球故事';
    document.getElementById('fu_story_title').textContent = fuData.fu_title || '未命名故事';
    document.getElementById('fu_story_author').textContent = '作者：' + (fuData.fu_author_name || '地球观测站');
    document.getElementById('fu_story_date').textContent = '发布时间：' + fu_format_date(fuData.fu_published_at);
    document.getElementById('fu_story_views').textContent = '阅读：' + fu_format_number(fuData.fu_view_count || 0) + ' 次';

    var fuCover = document.getElementById('fu_story_cover');
    var fuCoverSkeleton = document.getElementById('fu_story_cover_skeleton');
    fuCover.alt = fuData.fu_title || '故事封面';
    fuCover.addEventListener('load', function () {
      fuCover.classList.remove('fu_hidden');
      if (fuCoverSkeleton) {
        fuCoverSkeleton.remove();
      }
    });
    fuCover.addEventListener('error', function () {
      console.error('[故事详情] 封面加载失败', fuData.fu_cover);
      if (fuCoverSkeleton) {
        fuCoverSkeleton.remove();
      }
    });
    fuCover.src = fuData.fu_cover || '';

    var fuContent = String(fuData.fu_content || fuData.fu_summary || '这篇故事暂未提供正文。');
    var fuParagraphs = fuContent.split(/\n+/).map(function (fuLine) {
      return fuLine.trim();
    }).filter(function (fuLine) {
      return fuLine.length > 0;
    });

    document.getElementById('fu_story_content').innerHTML = fuParagraphs.map(function (fuLine) {
      return '<p>' + fu_escape(fuLine) + '</p>';
    }).join('');

    document.title = (fuData.fu_title || '故事详情') + ' / 地球观测站';
  }

  async function fu_load_related(fuCategoryId) {
    var fuGrid = document.getElementById('fu_related_grid');
    var fuWrap = document.getElementById('fu_related_wrap');
    if (!fuGrid || !fuWrap) {
      return;
    }
    if (!fuCategoryId) {
      fuWrap.classList.add('fu_hidden');
      return;
    }

    fuGrid.innerHTML = '<div class="fu_skeleton_card"><div class="fu_skeleton fu_skeleton_media"></div><div class="fu_skeleton fu_skeleton_line"></div><div class="fu_skeleton fu_skeleton_line"></div></div>' +
      '<div class="fu_skeleton_card"><div class="fu_skeleton fu_skeleton_media"></div><div class="fu_skeleton fu_skeleton_line"></div><div class="fu_skeleton fu_skeleton_line"></div></div>' +
      '<div class="fu_skeleton_card"><div class="fu_skeleton fu_skeleton_media"></div><div class="fu_skeleton fu_skeleton_line"></div><div class="fu_skeleton fu_skeleton_line"></div></div>';

    try {
      var fuData = await fu_request('/api/stories?page=1&pageSize=4&categoryId=' +
        encodeURIComponent(fuCategoryId));
      var fuList = (fuData.fu_list || []).filter(function (fuItem) {
        return Number(fuItem.fu_id) !== Number(fuStoryId);
      }).slice(0, 3);

      if (!fuList.length) {
        fuWrap.classList.add('fu_hidden');
        return;
      }
      fuGrid.innerHTML = fuList.map(function (fuItem) {
        return fu_story_card_html(fuItem);
      }).join('');
    } catch (fuErr) {
      console.error('[相关故事] 加载失败', fuErr);
      fuWrap.classList.add('fu_hidden');
    }
  }

  async function fu_load_story() {
    try {
      var fuData = await fu_request('/api/stories/' + fuStoryId);
      fu_render_story(fuData);
      fu_mount_comments(document.getElementById('fu_comments_mount'), 'story', fuStoryId);
      fu_load_related(fuData.fu_category_id);
    } catch (fuErr) {
      console.error('[故事详情] 加载失败', fuErr);
      fu_show_error(fuErr.message);
    }
  }

  function fu_init() {
    fu_render_header('stories');
    fu_render_footer();
    fu_bind_scroll();

    fuStoryId = Number(fu_get_query('id') || 0);
    if (!fuStoryId) {
      fu_show_error('缺少有效的故事编号，请从故事列表进入详情页。');
      return;
    }

    fu_load_story();
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
