/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 全站公共脚本：请求封装、登录态、格式化、页头页脚注入、卡片与评论组件
 * 2026-12-12 增补：影像卡片支持「找相似」按钮（fuOpts.fuSimilar）；导航加入「AI 问答」入口
 */

(function (fuWindow) {
  'use strict';

  var fuTokenKey = 'fu_token';
  var fuUserKey = 'fu_user';

  /* ---------- 登录态与本地存储 ---------- */
  function fu_get_token() {
    try {
      return fuWindow.localStorage.getItem(fuTokenKey) || '';
    } catch (fuErr) {
      console.error('[fu_get_token] 读取本地令牌失败', fuErr);
      return '';
    }
  }

  function fu_get_user() {
    try {
      var fuRaw = fuWindow.localStorage.getItem(fuUserKey);
      return fuRaw ? JSON.parse(fuRaw) : null;
    } catch (fuErr) {
      console.error('[fu_get_user] 读取本地用户信息失败', fuErr);
      return null;
    }
  }

  function fu_set_token(fuToken, fuUser) {
    try {
      if (fuToken) {
        fuWindow.localStorage.setItem(fuTokenKey, fuToken);
      }
      if (fuUser) {
        fuWindow.localStorage.setItem(fuUserKey, JSON.stringify(fuUser));
      }
    } catch (fuErr) {
      console.error('[fu_set_token] 写入本地登录态失败', fuErr);
    }
  }

  function fu_set_user(fuUser) {
    try {
      if (fuUser) {
        fuWindow.localStorage.setItem(fuUserKey, JSON.stringify(fuUser));
      }
    } catch (fuErr) {
      console.error('[fu_set_user] 写入本地用户信息失败', fuErr);
    }
  }

  function fu_is_login() {
    return !!fu_get_token();
  }

  function fu_logout_local() {
    try {
      fuWindow.localStorage.removeItem(fuTokenKey);
      fuWindow.localStorage.removeItem(fuUserKey);
    } catch (fuErr) {
      console.error('[fu_logout_local] 清除本地登录态失败', fuErr);
    }
  }

  function fu_current_redirect() {
    var fuPath = fuWindow.location.pathname.replace(/^\//, '');
    return fuPath + fuWindow.location.search + fuWindow.location.hash;
  }

  /* ---------- 请求封装 ---------- */
  async function fu_request(fuPath, fuOptions) {
    var fuOpts = fuOptions || {};
    var fuHeaders = Object.assign({}, fuOpts.headers || {});
    var fuToken = fu_get_token();

    if (fuOpts.body && typeof fuOpts.body === 'string' && !fuHeaders['Content-Type']) {
      fuHeaders['Content-Type'] = 'application/json';
    }
    if (fuToken) {
      fuHeaders.Authorization = 'Bearer ' + fuToken;
    }

    var fuFetchOptions = Object.assign({}, fuOpts, { headers: fuHeaders });
    delete fuFetchOptions.fu_no_redirect;

    var fuResponse;
    try {
      fuResponse = await fetch(fuPath, fuFetchOptions);
    } catch (fuNetErr) {
      console.error('[fu_request] 网络请求失败', fuPath, fuNetErr);
      throw new Error('网络连接失败，请确认后端服务已启动');
    }

    var fuJson;
    try {
      fuJson = await fuResponse.json();
    } catch (fuParseErr) {
      console.error('[fu_request] 响应不是合法 JSON', fuPath, fuParseErr);
      throw new Error('服务器响应格式异常');
    }

    console.log('[fu_request]', (fuOpts.method || 'GET').toUpperCase(), fuPath, fuJson);

    if (!fuJson || typeof fuJson.code === 'undefined') {
      throw new Error('服务器返回数据缺少 code 字段');
    }

    if (fuJson.code !== 0) {
      if (fuJson.code === 401 && !fuOpts.fu_no_redirect) {
        fu_logout_local();
        var fuHere = fu_current_redirect();
        if (!/login\.html/.test(fuHere)) {
          fuWindow.location.href = 'login.html?redirect=' + encodeURIComponent(fuHere);
        }
      }
      var fuError = new Error(fuJson.msg || '请求失败');
      fuError.fuCode = fuJson.code;
      fuError.fuData = fuJson.data;
      console.error('[fu_request] 业务错误', fuJson.code, fuJson.msg, fuPath);
      throw fuError;
    }

    return fuJson.data;
  }

  /* ---------- 格式化工具 ---------- */
  function fu_escape(fuValue) {
    if (fuValue === null || fuValue === undefined) {
      return '';
    }
    return String(fuValue)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function fu_format_date(fuValue) {
    if (fuValue === null || fuValue === undefined || fuValue === '') {
      return '—';
    }
    var fuStr = String(fuValue);
    var fuMatch = fuStr.match(/(\d{4})-(\d{2})-(\d{2})/);
    if (fuMatch) {
      return fuMatch[1] + '-' + fuMatch[2] + '-' + fuMatch[3];
    }
    var fuDate = new Date(fuValue);
    if (!isNaN(fuDate.getTime())) {
      var fuMonth = String(fuDate.getMonth() + 1).padStart(2, '0');
      var fuDay = String(fuDate.getDate()).padStart(2, '0');
      return fuDate.getFullYear() + '-' + fuMonth + '-' + fuDay;
    }
    return fuStr;
  }

  function fu_format_number(fuValue) {
    var fuNum = Number(fuValue);
    if (!isFinite(fuNum)) {
      return '0';
    }
    return fuNum.toLocaleString('en-US');
  }

  function fu_icon(fuName, fuClass) {
    return '<svg class="fu_icon ' + (fuClass || '') + '" aria-hidden="true"><use href="fonts/icons.svg#fu-icon-' +
      fu_escape(fuName) + '"></use></svg>';
  }

  function fu_get_query(fuName) {
    return new URLSearchParams(fuWindow.location.search).get(fuName) || '';
  }

  /* ---------- 提示与加载状态 ---------- */
  function fu_toast(fuMessage, fuType) {
    var fuWrap = document.querySelector('.fu_toast_wrap');
    if (!fuWrap) {
      fuWrap = document.createElement('div');
      fuWrap.className = 'fu_toast_wrap';
      document.body.appendChild(fuWrap);
    }
    var fuItem = document.createElement('div');
    fuItem.className = 'fu_toast fu_toast_' + (fuType || 'info');
    fuItem.textContent = fuMessage;
    fuWrap.appendChild(fuItem);
    fuWindow.setTimeout(function () {
      fuItem.classList.add('fu_toast_out');
      fuWindow.setTimeout(function () {
        fuItem.remove();
      }, 320);
    }, 2600);
  }

  function fu_loading_html(fuText) {
    return '<div class="fu_loading"><span class="fu_loading_dot"></span><span class="fu_loading_dot"></span>' +
      '<span class="fu_loading_dot"></span><span>' + fu_escape(fuText || '正在加载') + '</span></div>';
  }

  function fu_empty_html(fuTitle, fuText, fuActionHtml) {
    return '<div class="fu_empty"><span class="fu_empty_icon">' + fu_icon('search') + '</span>' +
      '<h3>' + fu_escape(fuTitle) + '</h3><p>' + fu_escape(fuText || '') + '</p>' +
      (fuActionHtml || '') + '</div>';
  }

  /* ---------- 页头（双行导航，参考国际地球观测站点布局） ---------- */
  function fu_render_header(fuActiveKey) {
    var fuMount = document.getElementById('fu_header_mount');
    if (!fuMount) {
      return;
    }

    var fuSubItems = [
      { fuKey: 'home', fuLabel: '首页', fuHref: 'index.html' },
      { fuKey: 'images', fuLabel: '影像库', fuHref: 'images.html' },
      { fuKey: 'stories', fuLabel: '地球故事', fuHref: 'stories.html' },
      { fuKey: 'search', fuLabel: '全站搜索', fuHref: 'search.html' },
      { fuKey: 'ai', fuLabel: 'AI 问答', fuHref: 'ai.html' }
    ];

    var fuSubHtml = fuSubItems.map(function (fuItem) {
      return '<a class="fu_nav_link' + (fuItem.fuKey === fuActiveKey ? ' fu_nav_link_active' : '') +
        '" href="' + fuItem.fuHref + '">' + fuItem.fuLabel + '</a>';
    }).join('');

    var fuUser = fu_get_user();
    var fuAuthHtml;

    if (fu_is_login() && fuUser) {
      var fuNickname = fuUser.fu_nickname || fuUser.fu_username || '观测者';
      var fuInitial = fuNickname.slice(0, 1);
      var fuRoleText = fuUser.fu_role === 'admin' ? '管理员' : '观测者';
      fuAuthHtml =
        '<div class="fu_user" id="fu_user">' +
          '<button class="fu_user_btn" type="button" id="fu_user_btn" aria-expanded="false">' +
            '<span class="fu_avatar">' + fu_escape(fuInitial) + '</span>' +
            '<span class="fu_user_name">' + fu_escape(fuNickname) + '</span>' +
          '</button>' +
          '<div class="fu_user_menu" id="fu_user_menu">' +
            '<div class="fu_user_menu_head">' + fu_escape(fuNickname) + '<small>' + fuRoleText + '</small></div>' +
            '<a href="profile.html">' + fu_icon('user') + '我的</a>' +
            '<a href="profile.html#favorites">' + fu_icon('bookmark') + '我的收藏</a>' +
            '<button type="button" id="fu_logout_btn">' + fu_icon('logout') + '退出登录</button>' +
          '</div>' +
        '</div>';
    } else {
      fuAuthHtml =
        '<div class="fu_header_auth">' +
          '<a href="login.html"><i class="fu_iconfont fu_if_account" aria-hidden="true"></i>登录</a>' +
          '<span class="fu_header_divider">/</span>' +
          '<a class="fu_header_cta" href="register.html">注册</a>' +
        '</div>';
    }

    fuMount.innerHTML =
      '<header class="fu_header' + (fuActiveKey === 'home' ? '' : ' fu_header_solid') + '" id="fu_header">' +
        '<div class="fu_topbar">' +
          '<div class="fu_topbar_left">' +
            '<a class="fu_explore" href="images.html"><span class="fu_explore_plus">+</span>探索</a>' +
            '<form class="fu_topsearch" id="fu_topsearch" role="search">' +
              '<input id="fu_topsearch_input" type="search" placeholder="搜索..." maxlength="30" autocomplete="off" aria-label="站内搜索">' +
              '<button type="submit" aria-label="开始搜索">' + fu_icon('search') + '</button>' +
            '</form>' +
          '</div>' +
          '<a class="fu_emblem" href="index.html" aria-label="地球观测站首页" title="地球观测站">' + fu_icon('earth') + '</a>' +
          '<div class="fu_topbar_right">' +
            '<div class="fu_menu_item">' +
              '<button class="fu_menubtn" type="button" aria-expanded="false">影像专题<i class="fu_caret"></i></button>' +
              '<div class="fu_menu" id="fu_topic_menu_top"><a href="images.html">全部影像</a></div>' +
            '</div>' +
            '<a class="fu_toplink" href="stories.html">地球故事</a>' +
            '<div class="fu_menu_item">' +
              '<button class="fu_menubtn" type="button" aria-expanded="false">更多内容<i class="fu_caret"></i></button>' +
              '<div class="fu_menu">' +
                '<a href="search.html">全站搜索</a>' +
                '<a href="ai.html">AI 问答</a>' +
                '<a href="profile.html">我的主页</a>' +
                '<a href="about.html">关于本站</a>' +
              '</div>' +
            '</div>' +
            fuAuthHtml +
          '</div>' +
        '</div>' +
        '<div class="fu_subbar">' +
          '<nav class="fu_subnav" aria-label="站点导航">' +
            fuSubHtml +
            '<div class="fu_menu_item fu_submenu_item">' +
              '<button class="fu_menubtn" type="button" aria-expanded="false">主题<i class="fu_caret"></i></button>' +
              '<div class="fu_menu" id="fu_topic_menu"><a href="images.html">全部影像</a></div>' +
            '</div>' +
            '<a href="about.html">关于</a>' +
          '</nav>' +
        '</div>' +
      '</header>';

    var fuSearchForm = document.getElementById('fu_topsearch');
    if (fuSearchForm) {
      fuSearchForm.addEventListener('submit', function (fuEvent) {
        fuEvent.preventDefault();
        var fuKeyword = document.getElementById('fu_topsearch_input').value.trim();
        fuWindow.location.href = fuKeyword ? 'search.html?keyword=' + encodeURIComponent(fuKeyword) : 'search.html';
      });
    }

    var fuMenuButtons = document.querySelectorAll('.fu_menubtn');
    Array.prototype.forEach.call(fuMenuButtons, function (fuBtn) {
      fuBtn.addEventListener('click', function (fuEvent) {
        fuEvent.stopPropagation();
        var fuItem = fuBtn.parentNode;
        var fuWasOpen = fuItem.classList.contains('fu_open');
        Array.prototype.forEach.call(fuMenuButtons, function (fuOther) {
          fuOther.parentNode.classList.remove('fu_open');
          fuOther.setAttribute('aria-expanded', 'false');
        });
        if (!fuWasOpen) {
          fuItem.classList.add('fu_open');
          fuBtn.setAttribute('aria-expanded', 'true');
        }
      });
    });
    document.addEventListener('click', function (fuEvent) {
      if (!fuEvent.target.closest('.fu_menu_item')) {
        Array.prototype.forEach.call(fuMenuButtons, function (fuBtn) {
          fuBtn.parentNode.classList.remove('fu_open');
          fuBtn.setAttribute('aria-expanded', 'false');
        });
      }
    });

    fu_request('/api/categories').then(function (fuData) {
      var fuList = (fuData && fuData.fu_list) || [];
      var fuMenuHtml = '<a href="images.html">全部影像</a>' + fuList.map(function (fuCategory) {
        return '<a href="images.html?categoryId=' + fuCategory.fu_id + '">' +
          fu_escape(fuCategory.fu_name) + '<small>' + (fuCategory.fu_image_count || 0) + '</small></a>';
      }).join('');
      ['fu_topic_menu', 'fu_topic_menu_top'].forEach(function (fuId) {
        var fuBox = document.getElementById(fuId);
        if (fuBox) {
          fuBox.innerHTML = fuMenuHtml;
        }
      });
    }).catch(function (fuErr) {
      console.error('[加载影像专题菜单失败]', fuErr);
    });

    var fuUserWrap = document.getElementById('fu_user');
    var fuUserBtn = document.getElementById('fu_user_btn');
    if (fuUserWrap && fuUserBtn) {
      fuUserBtn.addEventListener('click', function (fuEvent) {
        fuEvent.stopPropagation();
        var fuOpen = fuUserWrap.classList.toggle('fu_open');
        fuUserBtn.setAttribute('aria-expanded', fuOpen ? 'true' : 'false');
      });
      document.addEventListener('click', function (fuEvent) {
        if (!fuUserWrap.contains(fuEvent.target)) {
          fuUserWrap.classList.remove('fu_open');
          fuUserBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    var fuLogoutBtn = document.getElementById('fu_logout_btn');
    if (fuLogoutBtn) {
      fuLogoutBtn.addEventListener('click', async function () {
        try {
          await fu_request('/api/auth/logout', { method: 'POST', fu_no_redirect: true });
        } catch (fuErr) {
          console.error('[退出登录] 服务端退出失败，已清除本地登录态', fuErr);
        }
        fu_logout_local();
        fu_toast('已退出登录', 'success');
        fuWindow.setTimeout(function () {
          fuWindow.location.href = 'index.html';
        }, 500);
      });
    }
  }

  /* ---------- 页脚 ---------- */
  function fu_render_footer() {
    var fuMount = document.getElementById('fu_footer_mount');
    if (!fuMount) {
      return;
    }

    fuMount.innerHTML =
      '<footer class="fu_footer">' +
        '<div class="fu_footer_inner">' +
          '<div class="fu_footer_grid">' +
            '<div class="fu_footer_brand">' +
              '<a class="fu_logo" href="index.html">' +
                '<span class="fu_logo_mark">' + fu_icon('earth') + '</span>' +
                '<span class="fu_logo_text"><span class="fu_logo_cn">地球观测站</span><span class="fu_logo_en">Terra Observatory</span></span>' +
              '</a>' +
              '<p class="fu_footer_desc">从轨道高度回望蓝色行星，浏览卫星影像、阅读科普故事，理解遥感影像背后的科学信息。</p>' +
              '<div class="fu_footer_social">' +
                '<a href="about.html"><i class="fu_iconfont fu_if_weixin" aria-hidden="true"></i>微信公众号</a>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<p class="fu_footer_title">探索</p>' +
              '<div class="fu_footer_links">' +
                '<a href="index.html">首页</a>' +
                '<a href="images.html">影像库</a>' +
                '<a href="stories.html">地球故事</a>' +
                '<a href="search.html">全站搜索</a>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<p class="fu_footer_title">关于</p>' +
              '<div class="fu_footer_links">' +
                '<a href="about.html">站点介绍</a>' +
                '<a href="about.html#fu_data_source">数据来源</a>' +
                '<a href="about.html#fu_tech">技术说明</a>' +
                '<a href="images.html">内容分类</a>' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<p class="fu_footer_title">数据说明</p>' +
              '<p class="fu_footer_note">站内影像与故事用于教学演示，卫星名称、拍摄地点与拍摄时间标注于各详情页，数据来源说明见「关于」页面。</p>' +
            '</div>' +
          '</div>' +
          '<div class="fu_footer_bottom">' +
            '<span>© 2026 地球观测站 TERRA OBSERVATORY · 高级网页设计Ⅰ课程作品</span>' +
            '<span>傅若涵 · 24001010929 · 原生 HTML / CSS / JavaScript + Express + MySQL</span>' +
          '</div>' +
        '</div>' +
      '</footer>' +
      '<button class="fu_back_top" type="button" id="fu_back_top" aria-label="返回顶部">' + fu_icon('arrow-up') + '</button>';

    var fuBackTop = document.getElementById('fu_back_top');
    if (fuBackTop) {
      fuBackTop.addEventListener('click', function () {
        fuWindow.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
  }

  /* ---------- 滚动监听 ---------- */
  function fu_bind_scroll() {
    var fuHeader = document.getElementById('fu_header');
    var fuBackTop = document.getElementById('fu_back_top');
    var fuAlwaysSolid = fuHeader && fuHeader.classList.contains('fu_header_solid');

    function fu_on_scroll() {
      var fuScrollTop = fuWindow.scrollY || document.documentElement.scrollTop;
      if (fuHeader) {
        if (fuAlwaysSolid || fuScrollTop > 40) {
          fuHeader.classList.add('fu_header_solid');
        } else {
          fuHeader.classList.remove('fu_header_solid');
        }
      }
      if (fuBackTop) {
        fuBackTop.classList.toggle('fu_back_top_show', fuScrollTop > 420);
      }
    }

    fuWindow.addEventListener('scroll', fu_on_scroll, { passive: true });
    fu_on_scroll();
  }

  /* ---------- 卡片组件 ---------- */
  function fu_image_card_html(fuItem, fuOptions) {
    var fuOpts = fuOptions || {};
    var fuTitle = fuItem.fu_title || '未命名影像';
    var fuViews = fu_format_number(fuItem.fu_view_count || 0);
    var fuSatellite = fuItem.fu_satellite ?
      '<span>' + fu_icon('satellite') + fu_escape(fuItem.fu_satellite) + '</span>' : '';
    var fuLocation = fuItem.fu_location ?
      '<span>' + fu_icon('earth') + fu_escape(fuItem.fu_location) + '</span>' : '';
    var fuTag = fuItem.fu_category_name ?
      '<span class="fu_card_tag">' + fu_escape(fuItem.fu_category_name) + '</span>' : '';
    var fuSimilarBtn = fuOpts.fuSimilar ?
      '<button class="fu_card_similar_btn" type="button" data-fu-similar-src="' + fu_escape(fuItem.fu_image || '') +
        '" data-fu-similar-title="' + fu_escape(fuTitle) + '">' + fu_icon('search') + '<span>找相似</span></button>' : '';

    return '<a class="fu_media_card" href="image-detail.html?id=' + encodeURIComponent(fuItem.fu_id) + '"' +
      (fuOpts.fuStyle ? ' style="' + fu_escape(fuOpts.fuStyle) + '"' : '') + '>' +
        '<div class="fu_card_media">' +
          '<img src="' + fu_escape(fuItem.fu_image || '') + '" alt="' + fu_escape(fuTitle) + '" loading="lazy">' +
          fuTag + fuSimilarBtn +
        '</div>' +
        '<div class="fu_card_body">' +
          '<h3 class="fu_card_title">' + fu_escape(fuTitle) + '</h3>' +
          '<div class="fu_card_meta">' + fuSatellite + fuLocation + '</div>' +
          '<div class="fu_card_foot">' +
            '<span class="fu_card_views">' + fu_icon('chart') + fuViews + ' 次浏览</span>' +
            '<span>影像详情 →</span>' +
          '</div>' +
        '</div>' +
      '</a>';
  }

  function fu_story_card_html(fuItem, fuVariant) {
    var fuTitle = fuItem.fu_title || '未命名故事';
    var fuTag = fuItem.fu_category_name ?
      '<span class="fu_card_tag">' + fu_escape(fuItem.fu_category_name) + '</span>' : '';
    var fuAuthor = fuItem.fu_author_name ?
      '<span>' + fu_icon('user') + fu_escape(fuItem.fu_author_name) + '</span>' : '';
    var fuDate = fuItem.fu_published_at ?
      '<span>' + fu_icon('camera') + fu_format_date(fuItem.fu_published_at) + '</span>' : '';
    var fuViews = '<span>' + fu_icon('chart') + fu_format_number(fuItem.fu_view_count || 0) + ' 次阅读</span>';

    return '<a class="' + (fuVariant === 'row' ? 'fu_story_row' : 'fu_story_card') + '" href="story-detail.html?id=' +
      encodeURIComponent(fuItem.fu_id) + '">' +
        '<div class="fu_story_media">' +
          '<img src="' + fu_escape(fuItem.fu_cover || '') + '" alt="' + fu_escape(fuTitle) + '" loading="lazy">' +
          fuTag +
        '</div>' +
        '<div class="fu_story_body">' +
          '<h3 class="fu_story_title">' + fu_escape(fuTitle) + '</h3>' +
          '<p class="fu_story_summary">' + fu_escape(fuItem.fu_summary || '') + '</p>' +
          '<div class="fu_story_meta">' + fuAuthor + fuDate + fuViews + '</div>' +
        '</div>' +
      '</a>';
  }

  function fu_pagination_html(fuPage, fuTotalPages, fuTotal) {
    var fuPrevDisabled = fuPage <= 1 ? ' disabled' : '';
    var fuNextDisabled = fuPage >= fuTotalPages ? ' disabled' : '';
    return '<div class="fu_pagination">' +
      '<button class="fu_pagination_btn" type="button" data-fu-page="prev"' + fuPrevDisabled + '>← 上一页</button>' +
      '<span class="fu_pagination_info">第 <strong>' + fuPage + '</strong> / ' + fuTotalPages + ' 页' +
        '<span class="fu_pagination_total"> · 共 ' + fu_format_number(fuTotal) + ' 条</span></span>' +
      '<button class="fu_pagination_btn" type="button" data-fu-page="next"' + fuNextDisabled + '>下一页 →</button>' +
    '</div>';
  }

  /* ---------- 评论区组件 ---------- */
  function fu_mount_comments(fuMount, fuTargetType, fuTargetId) {
    if (!fuMount) {
      return;
    }

    fuMount.innerHTML =
      '<section class="fu_comments">' +
        '<div class="fu_comments_head">' +
          '<h2>评论</h2><span class="fu_comments_count" id="fu_comment_count">加载中</span>' +
        '</div>' +
        '<div id="fu_comment_form_area"></div>' +
        '<div class="fu_comment_list" id="fu_comment_list">' + fu_loading_html('正在加载评论') + '</div>' +
      '</section>';

    var fuList = document.getElementById('fu_comment_list');
    var fuCount = document.getElementById('fu_comment_count');
    var fuFormArea = document.getElementById('fu_comment_form_area');

    if (fu_is_login()) {
      fuFormArea.innerHTML =
        '<form class="fu_comment_form" id="fu_comment_form" novalidate>' +
          '<label class="fu_label" for="fu_comment_input">写下你的观测笔记</label>' +
          '<textarea class="fu_textarea" id="fu_comment_input" maxlength="500" placeholder="分享你对这张影像或这篇故事的理解（1-500 字）"></textarea>' +
          '<div class="fu_form_error" id="fu_comment_error"></div>' +
          '<div class="fu_comment_form_foot">' +
            '<span class="fu_comment_charcount" id="fu_comment_charcount">0 / 500</span>' +
            '<button class="fu_btn fu_btn_primary fu_btn_sm" type="submit" id="fu_comment_submit">发表评论</button>' +
          '</div>' +
        '</form>';
    } else {
      fuFormArea.innerHTML =
        '<div class="fu_comment_login">' +
          '<span>登录后即可参与评论，与更多观测者交流。</span>' +
          '<a class="fu_btn fu_btn_secondary fu_btn_sm" href="login.html?redirect=' +
            encodeURIComponent(fu_current_redirect()) + '">去登录</a>' +
        '</div>';
    }

    function fu_render_list(fuData) {
      var fuDataList = (fuData && fuData.fu_list) || [];
      if (fuCount) {
        fuCount.textContent = (fuData && fuData.fu_total ? fuData.fu_total : fuDataList.length) + ' 条';
      }
      if (!fuDataList.length) {
        fuList.innerHTML = fu_empty_html('还没有评论', '成为第一位留下观测笔记的读者。');
        return;
      }
      fuList.innerHTML = fuDataList.map(function (fuItem) {
        var fuNickname = fuItem.fu_user_nickname || '匿名观测者';
        return '<div class="fu_comment_item">' +
          '<span class="fu_comment_avatar">' + fu_escape(fuNickname.slice(0, 1)) + '</span>' +
          '<div class="fu_comment_body">' +
            '<div class="fu_comment_top">' +
              '<span class="fu_comment_user">' + fu_escape(fuNickname) + '</span>' +
              '<span class="fu_comment_time">' + fu_format_date(fuItem.fu_created_at) + '</span>' +
            '</div>' +
            '<p class="fu_comment_text">' + fu_escape(fuItem.fu_content) + '</p>' +
          '</div>' +
        '</div>';
      }).join('');
    }

    async function fu_load_comments() {
      try {
        var fuData = await fu_request('/api/comments?targetType=' + encodeURIComponent(fuTargetType) +
          '&targetId=' + encodeURIComponent(fuTargetId));
        fu_render_list(fuData);
      } catch (fuErr) {
        console.error('[评论列表] 加载失败', fuErr);
        fuList.innerHTML = fu_empty_html('评论加载失败', fuErr.message || '请稍后重试');
        if (fuCount) {
          fuCount.textContent = '—';
        }
      }
    }

    var fuForm = document.getElementById('fu_comment_form');
    if (fuForm) {
      var fuInput = document.getElementById('fu_comment_input');
      var fuError = document.getElementById('fu_comment_error');
      var fuCharcount = document.getElementById('fu_comment_charcount');
      var fuSubmit = document.getElementById('fu_comment_submit');

      fuInput.addEventListener('input', function () {
        var fuLength = fuInput.value.trim().length;
        fuCharcount.textContent = fuLength + ' / 500';
        fuCharcount.classList.toggle('fu_comment_charcount_warn', fuLength > 500);
        if (fuLength > 0) {
          fuError.textContent = '';
          fuInput.classList.remove('fu_input_error', 'fu_textarea_error');
        }
      });

      fuForm.addEventListener('submit', async function (fuEvent) {
        fuEvent.preventDefault();
        var fuContent = fuInput.value.trim();

        if (fuContent.length === 0) {
          fuError.textContent = '评论内容不能为空';
          fuInput.classList.add('fu_textarea_error');
          return;
        }
        if (fuContent.length > 500) {
          fuError.textContent = '评论内容不能超过 500 个字符';
          fuInput.classList.add('fu_textarea_error');
          return;
        }

        fuError.textContent = '';
        fuInput.classList.remove('fu_textarea_error');
        fuSubmit.disabled = true;
        fuSubmit.textContent = '发表中…';

        try {
          var fuCreated = await fu_request('/api/comments', {
            method: 'POST',
            body: JSON.stringify({ targetType: fuTargetType, targetId: Number(fuTargetId), content: fuContent })
          });
          console.log('[发表评论] 成功', fuCreated);
          fuInput.value = '';
          fuCharcount.textContent = '0 / 500';
          fu_toast('评论发表成功', 'success');
          await fu_load_comments();
        } catch (fuErr) {
          console.error('[发表评论] 失败', fuErr);
          fuError.textContent = fuErr.message || '评论发表失败';
          fu_toast(fuErr.message || '评论发表失败', 'error');
        } finally {
          fuSubmit.disabled = false;
          fuSubmit.textContent = '发表评论';
        }
      });
    }

    fu_load_comments();
  }

  /* ---------- 导出到全局 ---------- */
  fuWindow.fu_request = fu_request;
  fuWindow.fu_get_token = fu_get_token;
  fuWindow.fu_set_token = fu_set_token;
  fuWindow.fu_get_user = fu_get_user;
  fuWindow.fu_set_user = fu_set_user;
  fuWindow.fu_is_login = fu_is_login;
  fuWindow.fu_logout_local = fu_logout_local;
  fuWindow.fu_current_redirect = fu_current_redirect;
  fuWindow.fu_escape = fu_escape;
  fuWindow.fu_format_date = fu_format_date;
  fuWindow.fu_format_number = fu_format_number;
  fuWindow.fu_icon = fu_icon;
  fuWindow.fu_get_query = fu_get_query;
  fuWindow.fu_toast = fu_toast;
  fuWindow.fu_loading_html = fu_loading_html;
  fuWindow.fu_empty_html = fu_empty_html;
  fuWindow.fu_render_header = fu_render_header;
  fuWindow.fu_render_footer = fu_render_footer;
  fuWindow.fu_bind_scroll = fu_bind_scroll;
  fuWindow.fu_image_card_html = fu_image_card_html;
  fuWindow.fu_story_card_html = fu_story_card_html;
  fuWindow.fu_pagination_html = fu_pagination_html;
  fuWindow.fu_mount_comments = fu_mount_comments;

})(window);
