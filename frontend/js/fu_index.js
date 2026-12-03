/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：推荐轮播、分类联动、精选影像、最新故事、数据总览
 */

(function (fuWindow) {
  'use strict';

  var fuCarouselTimer = null;
  var fuCarouselIndex = 0;
  var fuCarouselTotal = 0;
  var fuActiveCategory = 0;

  function fu_skeleton_grid(fuCount) {
    var fuHtml = '';
    for (var fuI = 0; fuI < fuCount; fuI += 1) {
      fuHtml += '<div class="fu_skeleton_card"><div class="fu_skeleton fu_skeleton_media"></div>' +
        '<div class="fu_skeleton fu_skeleton_line"></div><div class="fu_skeleton fu_skeleton_line"></div></div>';
    }
    return fuHtml;
  }

  /* ---------- 数据总览 ---------- */
  async function fu_load_stats() {
    try {
      var fuResults = await Promise.all([
        fu_request('/api/images?page=1&pageSize=1'),
        fu_request('/api/stories?page=1&pageSize=1'),
        fu_request('/api/categories')
      ]);
      var fuImageData = fuResults[0];
      var fuStoryData = fuResults[1];
      var fuCategoryData = fuResults[2];

      document.getElementById('fu_stat_images').textContent = fu_format_number(fuImageData.fu_total || 0);
      document.getElementById('fu_stat_stories').textContent = fu_format_number(fuStoryData.fu_total || 0);
      document.getElementById('fu_stat_categories').textContent = fu_format_number(fuCategoryData.fu_total || 0);
    } catch (fuErr) {
      console.error('[首页数据总览] 加载失败', fuErr);
    }
  }

  /* ---------- 推荐轮播 ---------- */
  function fu_render_carousel_slide(fuItem, fuIndex, fuTotal) {
    var fuNumber = String(fuIndex + 1).padStart(2, '0');
    var fuTotalText = String(fuTotal).padStart(2, '0');
    return '<article class="fu_slide' + (fuIndex === 0 ? ' fu_slide_active' : '') + '">' +
      '<div class="fu_slide_media"><img src="' + fu_escape(fuItem.fu_image || '') + '" alt="' +
        fu_escape(fuItem.fu_title || '卫星影像') + '"></div>' +
      '<div class="fu_slide_body">' +
        '<p class="fu_slide_index"><strong>' + fuNumber + '</strong> / ' + fuTotalText + ' · FEATURED</p>' +
        '<span class="fu_tag fu_tag_accent" style="width:fit-content;">' + fu_escape(fuItem.fu_category_name || '卫星影像') + '</span>' +
        '<h3 class="fu_slide_title">' + fu_escape(fuItem.fu_title || '') + '</h3>' +
        '<div class="fu_slide_meta">' +
          '<span>' + fu_icon('satellite') + fu_escape(fuItem.fu_satellite || '—') + '</span>' +
          '<span>' + fu_icon('earth') + fu_escape(fuItem.fu_location || '—') + '</span>' +
          '<span>' + fu_icon('chart') + fu_format_number(fuItem.fu_view_count || 0) + ' 次浏览</span>' +
        '</div>' +
        '<a class="fu_btn fu_btn_secondary fu_slide_link" href="image-detail.html?id=' +
          encodeURIComponent(fuItem.fu_id) + '">查看影像详情 →</a>' +
      '</div>' +
    '</article>';
  }

  function fu_go_carousel(fuIndex) {
    if (fuCarouselTotal <= 0) {
      return;
    }
    fuCarouselIndex = (fuIndex + fuCarouselTotal) % fuCarouselTotal;
    var fuTrack = document.getElementById('fu_carousel_track');
    if (fuTrack) {
      fuTrack.style.transform = 'translateX(-' + (fuCarouselIndex * 100) + '%)';
    }
    var fuSlides = document.querySelectorAll('#fu_carousel .fu_slide');
    fuSlides.forEach(function (fuSlide, fuSlideIndex) {
      fuSlide.classList.toggle('fu_slide_active', fuSlideIndex === fuCarouselIndex);
    });
    var fuDots = document.querySelectorAll('#fu_carousel .fu_dot');
    fuDots.forEach(function (fuDot, fuDotIndex) {
      fuDot.classList.toggle('fu_dot_active', fuDotIndex === fuCarouselIndex);
      fuDot.setAttribute('aria-current', fuDotIndex === fuCarouselIndex ? 'true' : 'false');
    });
  }

  function fu_start_carousel() {
    fu_stop_carousel();
    fuCarouselTimer = fuWindow.setInterval(function () {
      fu_go_carousel(fuCarouselIndex + 1);
    }, 5000);
  }

  function fu_stop_carousel() {
    if (fuCarouselTimer) {
      fuWindow.clearInterval(fuCarouselTimer);
      fuCarouselTimer = null;
    }
  }

  async function fu_init_carousel() {
    var fuMount = document.getElementById('fu_carousel');
    if (!fuMount) {
      return;
    }
    try {
      var fuData = await fu_request('/api/images?page=1&pageSize=5&sort=hot');
      var fuList = fuData.fu_list || [];
      if (!fuList.length) {
        fuMount.innerHTML = fu_empty_html('暂无推荐影像', '影像库正在整理中，请稍后再来。');
        return;
      }

      fuCarouselTotal = fuList.length;
      fuCarouselIndex = 0;

      var fuTrackHtml = fuList.map(function (fuItem, fuIndex) {
        return fu_render_carousel_slide(fuItem, fuIndex, fuCarouselTotal);
      }).join('');

      var fuDotsHtml = fuList.map(function (fuItem, fuIndex) {
        return '<button class="fu_dot' + (fuIndex === 0 ? ' fu_dot_active' : '') + '" type="button" data-fu-dot="' +
          fuIndex + '" aria-label="切换到第 ' + (fuIndex + 1) + ' 张" aria-current="' +
          (fuIndex === 0 ? 'true' : 'false') + '"></button>';
      }).join('');

      fuMount.innerHTML =
        '<div class="fu_carousel_track" id="fu_carousel_track">' + fuTrackHtml + '</div>' +
        '<button class="fu_carousel_arrow fu_carousel_arrow_prev" type="button" id="fu_carousel_prev" aria-label="上一张">‹</button>' +
        '<button class="fu_carousel_arrow fu_carousel_arrow_next" type="button" id="fu_carousel_next" aria-label="下一张">›</button>' +
        '<div class="fu_carousel_dots">' + fuDotsHtml + '</div>';

      document.getElementById('fu_carousel_prev').addEventListener('click', function () {
        fu_go_carousel(fuCarouselIndex - 1);
      });
      document.getElementById('fu_carousel_next').addEventListener('click', function () {
        fu_go_carousel(fuCarouselIndex + 1);
      });
      fuMount.querySelectorAll('.fu_dot').forEach(function (fuDot) {
        fuDot.addEventListener('click', function () {
          fu_go_carousel(Number(fuDot.getAttribute('data-fu-dot')));
        });
      });

      fuMount.addEventListener('mouseenter', fu_stop_carousel);
      fuMount.addEventListener('mouseleave', fu_start_carousel);

      fu_start_carousel();
    } catch (fuErr) {
      console.error('[推荐轮播] 加载失败', fuErr);
      fuMount.innerHTML = fu_empty_html('推荐影像加载失败', fuErr.message || '请稍后刷新页面');
    }
  }

  /* ---------- 分类联动 ---------- */
  async function fu_load_featured(fuCategoryId) {
    var fuGrid = document.getElementById('fu_featured_grid');
    if (!fuGrid) {
      return;
    }
    fuGrid.innerHTML = fu_skeleton_grid(fuCategoryId ? 3 : 6);
    var fuQuery = fuCategoryId ?
      '/api/images?page=1&pageSize=4&categoryId=' + encodeURIComponent(fuCategoryId) + '&sort=hot' :
      '/api/images?page=1&pageSize=6&sort=hot';

    try {
      var fuData = await fu_request(fuQuery);
      var fuList = fuData.fu_list || [];
      if (!fuList.length) {
        fuGrid.innerHTML = fu_empty_html('该分类下暂无影像', '可以切换到其他分类，或前往影像库浏览全部内容。',
          '<a class="fu_btn fu_btn_secondary fu_btn_sm" href="images.html">前往影像库</a>');
        return;
      }
      fuGrid.innerHTML = fuList.map(function (fuItem) {
        return fu_image_card_html(fuItem);
      }).join('');
    } catch (fuErr) {
      console.error('[精选影像] 加载失败', fuErr);
      fuGrid.innerHTML = fu_empty_html('精选影像加载失败', fuErr.message || '请稍后刷新页面');
    }
  }

  async function fu_init_categories() {
    var fuTabs = document.getElementById('fu_category_tabs');
    if (!fuTabs) {
      return;
    }
    try {
      var fuData = await fu_request('/api/categories');
      var fuList = fuData.fu_list || [];
      var fuHtml = '<div class="fu_tab fu_tab_active"><button class="fu_tab_btn" type="button">全部主题</button></div>' +
        fuList.map(function (fuItem) {
          return '<div class="fu_tab" data-fu-category="' + fuItem.fu_id + '">' +
            '<button class="fu_tab_btn" type="button">' + fu_escape(fuItem.fu_name) +
              ' <span class="fu_chip_count">' + (fuItem.fu_image_count || 0) + '</span></button>' +
            '<a class="fu_tab_go" href="images.html?categoryId=' + fuItem.fu_id +
              '" title="进入「' + fu_escape(fuItem.fu_name) + '」影像库" aria-label="进入该分类影像库">↗</a>' +
          '</div>';
        }).join('');
      fuTabs.innerHTML = fuHtml;

      fuTabs.addEventListener('click', function (fuEvent) {
        if (fuEvent.target.closest('.fu_tab_go')) {
          return;
        }
        var fuTab = fuEvent.target.closest('.fu_tab');
        if (!fuTab) {
          return;
        }
        var fuCategoryId = Number(fuTab.getAttribute('data-fu-category') || 0);
        if (fuCategoryId === fuActiveCategory && fuTab.classList.contains('fu_tab_active')) {
          return;
        }
        fuActiveCategory = fuCategoryId;

        fuTabs.querySelectorAll('.fu_tab').forEach(function (fuNode) {
          fuNode.classList.toggle('fu_tab_active', fuNode === fuTab);
        });

        var fuDesc = document.getElementById('fu_category_desc');
        var fuAllLink = document.getElementById('fu_category_all_link');
        if (fuCategoryId === 0) {
          if (fuDesc) {
            fuDesc.textContent = '八类观测主题覆盖地球全景、大气与气候、野火监测、海洋与水体、冰川与极地、火山与地质、城市与人类、极光与夜空。';
          }
          if (fuAllLink) {
            fuAllLink.href = 'images.html';
          }
        } else {
          var fuCategory = fuList.find(function (fuItem) {
            return Number(fuItem.fu_id) === fuCategoryId;
          });
          if (fuDesc && fuCategory) {
            fuDesc.textContent = fuCategory.fu_description || ('正在浏览「' + fuCategory.fu_name + '」分类的精选影像。');
          }
          if (fuAllLink) {
            fuAllLink.href = 'images.html?categoryId=' + fuCategoryId;
          }
        }

        fu_load_featured(fuCategoryId);
      });
    } catch (fuErr) {
      console.error('[分类导航] 加载失败', fuErr);
      fuTabs.innerHTML = '<span class="fu_muted fu_text_sm">分类加载失败，请稍后刷新。</span>';
    }
  }

  /* ---------- 最新故事 ---------- */
  async function fu_init_stories() {
    var fuGrid = document.getElementById('fu_story_grid');
    if (!fuGrid) {
      return;
    }
    try {
      var fuData = await fu_request('/api/stories?page=1&pageSize=3');
      var fuList = fuData.fu_list || [];
      if (!fuList.length) {
        fuGrid.innerHTML = fu_empty_html('暂无地球故事', '故事正在撰写中，请稍后再来。');
        return;
      }
      fuGrid.innerHTML = fuList.map(function (fuItem) {
        return fu_story_card_html(fuItem);
      }).join('');
    } catch (fuErr) {
      console.error('[最新故事] 加载失败', fuErr);
      fuGrid.innerHTML = fu_empty_html('故事加载失败', fuErr.message || '请稍后刷新页面');
    }
  }

  function fu_init() {
    fu_render_header('home');
    fu_render_footer();
    fu_bind_scroll();
    fu_init_canvas();

    fu_load_stats();
    fu_init_carousel();
    fu_init_categories();
    fu_load_featured(0);
    fu_init_stories();
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
