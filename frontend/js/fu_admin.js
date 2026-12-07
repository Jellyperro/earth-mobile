/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端公共脚本：权限守卫、侧边栏与顶栏渲染、请求封装、确认框、分页、表格与表单工具
 */

(function (fuWindow) {
  'use strict';

  var fuAdminMenu = [
    { fuKey: 'dashboard', fuLabel: '仪表盘', fuHref: 'index.html', fuIcon: 'chart' },
    { fuKey: 'images', fuLabel: '影像管理', fuHref: 'images.html', fuIcon: 'camera' },
    { fuKey: 'stories', fuLabel: '故事管理', fuHref: 'stories.html', fuIcon: 'bookmark' },
    { fuKey: 'categories', fuLabel: '分类管理', fuHref: 'categories.html', fuIcon: 'menu' },
    { fuKey: 'users', fuLabel: '用户管理', fuHref: 'users.html', fuIcon: 'user' }
  ];

  // 本地图片目录下的 13 个可用文件名
  var fuAdminImageFiles = [
    'fu_img_earth_full.jpg',
    'fu_img_clouds.jpg',
    'fu_img_hurricane.jpg',
    'fu_img_wildfire.jpg',
    'fu_img_ocean.jpg',
    'fu_img_glacier.jpg',
    'fu_img_sea_ice.jpg',
    'fu_img_volcano.jpg',
    'fu_img_desert.jpg',
    'fu_img_river_delta.jpg',
    'fu_img_city_lights.jpg',
    'fu_img_aurora.jpg',
    'fu_hero_earth.jpg'
  ];

  var fuAdminCategoryCache = null;
  var fuAdminCurrent = { fuActive: 'dashboard', fuTitle: '管理端' };

  /* ---------- 基础工具 ---------- */

  /**
   * 管理端子目录下的图标引用（相对 fonts 目录）
   * @param {string} fuName
   * @param {string} fuClass
   * @returns {string}
   */
  function fu_admin_icon(fuName, fuClass) {
    return '<svg class="fu_icon ' + (fuClass || '') + '" aria-hidden="true"><use href="../fonts/icons.svg#fu-icon-' +
      fu_escape(fuName) + '"></use></svg>';
  }

  /**
   * 日期时间展示（截取到分钟）
   * @param {string} fuValue
   * @returns {string}
   */
  function fu_admin_datetime(fuValue) {
    if (!fuValue) {
      return '—';
    }
    return String(fuValue).replace('T', ' ').slice(0, 16);
  }

  /**
   * 把数据库时间转换为 datetime-local 需要的格式
   * @param {string} fuValue
   * @returns {string}
   */
  function fu_admin_to_datetime_local(fuValue) {
    if (!fuValue) {
      return '';
    }
    return String(fuValue).replace(' ', 'T').slice(0, 16);
  }

  /**
   * 图片地址缩略图
   * @param {string} fuSrc
   * @param {string} fuAlt
   * @returns {string}
   */
  function fu_admin_thumb(fuSrc, fuAlt) {
    if (!fuSrc) {
      return '<span class="fu_admin_thumb fu_admin_thumb_empty">' + fu_admin_icon('camera') + '</span>';
    }
    return '<img class="fu_admin_thumb" src="' + fu_escape(fuSrc) + '" alt="' + fu_escape(fuAlt || '') +
      '" loading="lazy">';
  }

  /**
   * 内容状态标签
   * @param {number|string} fuStatus
   * @returns {string}
   */
  function fu_admin_status_badge(fuStatus) {
    if (Number(fuStatus) === 1) {
      return '<span class="fu_admin_badge fu_admin_badge_on">上架</span>';
    }
    return '<span class="fu_admin_badge fu_admin_badge_off">下架</span>';
  }

  /**
   * 故事发布状态标签
   * @param {number|string} fuStatus
   * @returns {string}
   */
  function fu_admin_publish_badge(fuStatus) {
    if (Number(fuStatus) === 1) {
      return '<span class="fu_admin_badge fu_admin_badge_on">已发布</span>';
    }
    return '<span class="fu_admin_badge fu_admin_badge_off">已下架</span>';
  }

  /**
   * 用户状态标签
   * @param {number|string} fuStatus
   * @returns {string}
   */
  function fu_admin_user_status_badge(fuStatus) {
    if (Number(fuStatus) === 1) {
      return '<span class="fu_admin_badge fu_admin_badge_on">正常</span>';
    }
    return '<span class="fu_admin_badge fu_admin_badge_off">禁用</span>';
  }

  /**
   * 用户角色标签
   * @param {string} fuRole
   * @returns {string}
   */
  function fu_admin_role_badge(fuRole) {
    if (fuRole === 'admin') {
      return '<span class="fu_admin_badge fu_admin_badge_role">管理员</span>';
    }
    return '<span class="fu_admin_badge fu_admin_badge_role_user">观测者</span>';
  }

  /* ---------- 提示 ---------- */

  /**
   * 管理端统一提示
   * @param {string} fuMessage
   * @param {string} fuType success / error / info
   */
  function fu_admin_toast(fuMessage, fuType) {
    fu_toast(fuMessage, fuType);
  }

  /* ---------- 登录守卫 ---------- */

  /**
   * 计算登录回跳地址（相对 frontend 根目录）
   * @returns {string}
   */
  function fu_admin_login_target() {
    var fuPath = fuWindow.location.pathname.replace(/^\//, '');
    return fuPath || 'admin/index.html';
  }

  function fu_admin_redirect_login() {
    var fuTarget = '../login.html?redirect=' + encodeURIComponent(fu_admin_login_target());
    fuWindow.location.replace(fuTarget);
  }

  /**
   * 统一请求封装：后台接口 401 时跳登录页，403 时提示
   * @param {string} fuPath
   * @param {object} fuOptions
   * @returns {Promise<object>}
   */
  async function fu_admin_request(fuPath, fuOptions) {
    var fuOpts = Object.assign({}, fuOptions || {}, { fu_no_redirect: true });
    try {
      return await fu_request(fuPath, fuOpts);
    } catch (fuErr) {
      if (fuErr && fuErr.fuCode === 401) {
        fu_logout_local();
        fu_admin_redirect_login();
      } else if (fuErr && fuErr.fuCode === 403) {
        fu_toast('无权限访问该接口', 'error');
      }
      throw fuErr;
    }
  }

  /**
   * 显示拦截页（无权限 / 鉴权异常）
   * @param {string} fuTitle
   * @param {string} fuText
   * @param {string} fuActionsHtml
   */
  function fu_admin_show_block(fuTitle, fuText, fuActionsHtml) {
    var fuLayout = document.querySelector('.fu_admin_layout');
    if (fuLayout) {
      fuLayout.classList.add('fu_hidden');
    }
    var fuOld = document.querySelector('.fu_admin_denied');
    if (fuOld) {
      fuOld.remove();
    }
    var fuBox = document.createElement('div');
    fuBox.className = 'fu_admin_denied';
    fuBox.innerHTML =
      '<div class="fu_admin_denied_card">' +
        fu_admin_icon('earth') +
        '<h1>' + fu_escape(fuTitle) + '</h1>' +
        '<p>' + fu_escape(fuText) + '</p>' +
        '<div class="fu_admin_denied_actions">' + (fuActionsHtml || '') + '</div>' +
      '</div>';
    document.body.appendChild(fuBox);
  }

  /**
   * 校验登录态与管理员角色
   * @returns {Promise<object|null>}
   */
  async function fu_admin_guard() {
    if (!fu_get_token()) {
      fu_admin_redirect_login();
      return null;
    }

    try {
      var fuData = await fu_admin_request('/api/auth/profile');
      console.log('[管理端守卫] 个人资料校验通过', fuData);
      var fuUser = fuData && fuData.fu_user;
      if (!fuUser) {
        throw new Error('未获取到管理员资料');
      }
      fu_set_user(fuUser);
      if (fuUser.fu_role !== 'admin') {
        fu_admin_show_block(
          '当前账号无管理权限',
          '账号「' + (fuUser.fu_nickname || fuUser.fu_username) + '」的角色为普通观测者，无法访问管理端。请使用管理员账号登录。',
          '<a class="fu_btn fu_btn_primary fu_btn_sm" href="../index.html">返回前台首页</a>' +
          '<a class="fu_btn fu_btn_secondary fu_btn_sm" href="../login.html">切换账号</a>'
        );
        return null;
      }
      return fuUser;
    } catch (fuErr) {
      console.error('[管理端守卫] 校验失败', fuErr);
      if (fuErr && fuErr.fuCode === 401) {
        return null;
      }
      fu_admin_show_block(
        '管理端鉴权失败',
        fuErr.message || '无法连接服务器，请稍后重试。',
        '<button class="fu_btn fu_btn_primary fu_btn_sm" type="button" id="fu_admin_retry">重新加载</button>' +
        '<a class="fu_btn fu_btn_secondary fu_btn_sm" href="../index.html">返回前台首页</a>'
      );
      var fuRetry = document.getElementById('fu_admin_retry');
      if (fuRetry) {
        fuRetry.addEventListener('click', function () {
          fuWindow.location.reload();
        });
      }
      return null;
    }
  }

  /* ---------- 侧边栏与顶栏 ---------- */

  /**
   * 渲染侧边栏和顶栏
   * @param {string} fuActiveKey
   * @param {string} fuTitle
   * @param {object|null} fuUser
   */
  function fu_admin_render_shell(fuActiveKey, fuTitle, fuUser) {
    fuAdminCurrent = { fuActive: fuActiveKey || 'dashboard', fuTitle: fuTitle || '管理端' };

    var fuSidebar = document.getElementById('fu_admin_sidebar');
    if (fuSidebar) {
      var fuMenuHtml = fuAdminMenu.map(function (fuItem) {
        var fuIsActive = fuItem.fuKey === fuActiveKey;
        return '<a class="fu_sidebar_link' + (fuIsActive ? ' fu_sidebar_link_active' : '') +
          '" href="' + fuItem.fuHref + '"' + (fuIsActive ? ' aria-current="page"' : '') + '>' +
          fu_admin_icon(fuItem.fuIcon) + '<span>' + fuItem.fuLabel + '</span></a>';
      }).join('');

      fuSidebar.innerHTML =
        '<div class="fu_sidebar_brand">' +
          '<span class="fu_sidebar_brand_mark">' + fu_admin_icon('earth') + '</span>' +
          '<span class="fu_sidebar_brand_text"><strong>地球观测站</strong><small>管理控制台</small></span>' +
        '</div>' +
        '<nav class="fu_sidebar_group" aria-label="管理菜单">' +
          '<p class="fu_sidebar_title">Management / 内容管理</p>' + fuMenuHtml +
        '</nav>' +
        '<div class="fu_sidebar_group">' +
          '<p class="fu_sidebar_title">System / 站点与账号</p>' +
          '<a class="fu_sidebar_link" href="../index.html">' + fu_admin_icon('earth') + '<span>返回前台</span></a>' +
          '<button class="fu_sidebar_link fu_sidebar_logout" type="button" id="fu_admin_logout_side">' +
            fu_admin_icon('logout') + '<span>退出登录</span></button>' +
        '</div>' +
        '<div class="fu_sidebar_foot">TERRA OBSERVATORY<br>ADMIN CONSOLE · v1.0</div>';
    }

    var fuNickname = (fuUser && (fuUser.fu_nickname || fuUser.fu_username)) || '管理员';
    var fuTopbar = document.getElementById('fu_admin_topbar');
    if (fuTopbar) {
      fuTopbar.innerHTML =
        '<div class="fu_admin_topbar_left">' +
          '<span class="fu_admin_topbar_eyebrow">Control Console / 管理控制台</span>' +
          '<div class="fu_admin_topbar_row">' +
            '<h1 id="fu_admin_page_title">' + fu_escape(fuTitle || '管理端') + '</h1>' +
            '<span class="fu_admin_live"><i></i>鉴权已通过</span>' +
          '</div>' +
        '</div>' +
        '<div class="fu_admin_topbar_right">' +
          '<a class="fu_admin_backsite" href="../index.html">返回前台 ↗</a>' +
          '<div class="fu_admin_admin">' +
            '<span class="fu_admin_avatar">' + fu_escape(String(fuNickname).slice(0, 1)) + '</span>' +
            '<span class="fu_admin_admin_meta"><strong>' + fu_escape(fuNickname) + '</strong><small>管理员</small></span>' +
          '</div>' +
          '<button class="fu_btn fu_btn_secondary fu_btn_sm" type="button" id="fu_admin_logout">退出</button>' +
        '</div>';
    }

    var fuLogoutBtn = document.getElementById('fu_admin_logout');
    if (fuLogoutBtn) {
      fuLogoutBtn.addEventListener('click', fu_admin_logout);
    }
    var fuLogoutSide = document.getElementById('fu_admin_logout_side');
    if (fuLogoutSide) {
      fuLogoutSide.addEventListener('click', fu_admin_logout);
    }
  }

  /**
   * 重新渲染顶栏中的管理员信息
   * @param {object} fuUser
   */
  function fu_admin_refresh_user(fuUser) {
    fu_admin_render_shell(fuAdminCurrent.fuActive, fuAdminCurrent.fuTitle, fuUser);
  }

  /**
   * 退出登录
   */
  async function fu_admin_logout() {
    try {
      await fu_request('/api/auth/logout', { method: 'POST', fu_no_redirect: true });
    } catch (fuErr) {
      console.error('[管理端退出] 服务端退出失败，已清除本地登录态', fuErr);
    }
    fu_logout_local();
    fuWindow.location.href = '../login.html';
  }

  /**
   * 页面启动：渲染框架 → 守卫校验 → 执行页面初始化
   * @param {object} fuOptions { fuActive, fuTitle, fuReady }
   */
  async function fu_admin_boot(fuOptions) {
    var fuOpts = fuOptions || {};
    if (!fu_get_token()) {
      fu_admin_redirect_login();
      return;
    }

    fu_admin_render_shell(fuOpts.fuActive, fuOpts.fuTitle, fu_get_user());

    var fuUser = await fu_admin_guard();
    if (!fuUser) {
      return;
    }

    fu_admin_render_shell(fuOpts.fuActive, fuOpts.fuTitle, fuUser);
    if (typeof fuOpts.fuReady === 'function') {
      fuOpts.fuReady(fuUser);
    }
  }

  /* ---------- 确认弹窗 ---------- */

  /**
   * 二次确认弹窗
   * @param {object} fuOptions { fuTitle, fuMessage, fuConfirmText, fuDanger }
   * @returns {Promise<boolean>}
   */
  function fu_admin_confirm(fuOptions) {
    var fuOpts = fuOptions || {};
    return new Promise(function (fuResolve) {
      var fuMask = document.createElement('div');
      fuMask.className = 'fu_modal_mask fu_modal_open';
      fuMask.innerHTML =
        '<div class="fu_modal fu_admin_confirm" role="dialog" aria-modal="true" aria-labelledby="fu_admin_confirm_title">' +
          '<div class="fu_modal_head">' +
            '<h3 id="fu_admin_confirm_title">' + fu_escape(fuOpts.fuTitle || '请确认') + '</h3>' +
            '<button class="fu_modal_close" type="button" data-fu-confirm="cancel" aria-label="关闭">' +
              fu_admin_icon('close') + '</button>' +
          '</div>' +
          '<div class="fu_modal_body">' +
            '<p class="fu_admin_confirm_text">' + fu_escape(fuOpts.fuMessage || '') + '</p>' +
          '</div>' +
          '<div class="fu_modal_foot">' +
            '<button class="fu_btn fu_btn_secondary fu_btn_sm" type="button" data-fu-confirm="cancel">取消</button>' +
            '<button class="fu_btn ' + (fuOpts.fuDanger ? 'fu_btn_danger' : 'fu_btn_primary') +
              ' fu_btn_sm" type="button" data-fu-confirm="ok">' +
              fu_escape(fuOpts.fuConfirmText || '确认') + '</button>' +
          '</div>' +
        '</div>';

      function fuClose(fuResult) {
        document.removeEventListener('keydown', fuOnKey);
        fuMask.remove();
        fuResolve(fuResult);
      }

      function fuOnKey(fuEvent) {
        if (fuEvent.key === 'Escape') {
          fuClose(false);
        }
      }

      fuMask.addEventListener('click', function (fuEvent) {
        var fuTarget = fuEvent.target.closest('[data-fu-confirm]');
        if (!fuTarget) {
          if (fuEvent.target === fuMask) {
            fuClose(false);
          }
          return;
        }
        fuClose(fuTarget.getAttribute('data-fu-confirm') === 'ok');
      });
      document.addEventListener('keydown', fuOnKey);
      document.body.appendChild(fuMask);
      var fuOkBtn = fuMask.querySelector('[data-fu-confirm="ok"]');
      if (fuOkBtn) {
        fuOkBtn.focus();
      }
    });
  }

  /* ---------- 模态框 ---------- */

  function fu_admin_open_modal(fuModalId) {
    var fuMask = document.getElementById(fuModalId);
    if (!fuMask) {
      return;
    }
    fuMask.classList.add('fu_modal_open');
    fuMask.setAttribute('aria-hidden', 'false');
    document.body.classList.add('fu_no_scroll');
    var fuFirstInput = fuMask.querySelector('input:not([disabled]), select, textarea');
    if (fuFirstInput) {
      fuWindow.setTimeout(function () {
        fuFirstInput.focus();
      }, 120);
    }
  }

  function fu_admin_close_modal(fuModalId) {
    var fuMask = document.getElementById(fuModalId);
    if (!fuMask) {
      return;
    }
    fuMask.classList.remove('fu_modal_open');
    fuMask.setAttribute('aria-hidden', 'true');
    if (!document.querySelector('.fu_modal_mask.fu_modal_open')) {
      document.body.classList.remove('fu_no_scroll');
    }
  }

  /**
   * 绑定模态框关闭行为（关闭按钮、点击遮罩、Esc）
   * @param {string} fuModalId
   */
  function fu_admin_bind_modal(fuModalId) {
    var fuMask = document.getElementById(fuModalId);
    if (!fuMask) {
      return;
    }
    fuMask.addEventListener('click', function (fuEvent) {
      if (fuEvent.target === fuMask || fuEvent.target.closest('[data-fu-close]')) {
        fu_admin_close_modal(fuModalId);
      }
    });
    document.addEventListener('keydown', function (fuEvent) {
      if (fuEvent.key === 'Escape' && fuMask.classList.contains('fu_modal_open')) {
        fu_admin_close_modal(fuModalId);
      }
    });
  }

  /* ---------- 表单工具 ---------- */

  function fu_admin_mark_field(fuInput, fuMessage) {
    if (!fuInput) {
      return;
    }
    var fuIsTextarea = fuInput.tagName === 'TEXTAREA';
    fuInput.classList.toggle(fuIsTextarea ? 'fu_textarea_error' : 'fu_input_error', !!fuMessage);
    var fuField = fuInput.closest('.fu_field');
    var fuErrorEl = fuField ? fuField.querySelector('.fu_form_error') : null;
    if (fuErrorEl) {
      fuErrorEl.textContent = fuMessage || '';
    }
  }

  function fu_admin_clear_errors(fuForm) {
    if (!fuForm) {
      return;
    }
    fuForm.querySelectorAll('.fu_input_error, .fu_textarea_error').forEach(function (fuEl) {
      fuEl.classList.remove('fu_input_error', 'fu_textarea_error');
    });
    fuForm.querySelectorAll('.fu_form_error').forEach(function (fuEl) {
      fuEl.textContent = '';
    });
  }

  /* ---------- 表格与分页 ---------- */

  function fu_admin_loading_row(fuCols, fuText) {
    return '<tr><td colspan="' + fuCols + '" class="fu_admin_table_state">' +
      fu_loading_html(fuText || '正在加载') + '</td></tr>';
  }

  function fu_admin_empty_row(fuCols, fuText) {
    return '<tr><td colspan="' + fuCols + '" class="fu_admin_table_state">' +
      '<span class="fu_admin_table_empty">' + fu_escape(fuText || '暂无数据') + '</span></td></tr>';
  }

  function fu_admin_error_row(fuCols, fuText) {
    return '<tr><td colspan="' + fuCols + '" class="fu_admin_table_state">' +
      '<span class="fu_admin_table_error">' + fu_escape(fuText || '加载失败') + '</span></td></tr>';
  }

  /**
   * 渲染分页控件
   * @param {HTMLElement} fuMount
   * @param {object} fuOptions { fuPage, fuPageSize, fuTotal, fuOnChange }
   */
  function fu_admin_render_pagination(fuMount, fuOptions) {
    if (!fuMount) {
      return;
    }
    var fuOpts = fuOptions || {};
    var fuTotal = Number(fuOpts.fuTotal) || 0;
    var fuPageSize = Number(fuOpts.fuPageSize) || 10;
    var fuTotalPages = Math.max(1, Math.ceil(fuTotal / fuPageSize));
    var fuPage = Math.min(Math.max(1, Number(fuOpts.fuPage) || 1), fuTotalPages);

    var fuPageItems = [];
    var fuStart = Math.max(1, fuPage - 2);
    var fuEnd = Math.min(fuTotalPages, fuPage + 2);
    if (fuStart > 1) {
      fuPageItems.push(1);
      if (fuStart > 2) {
        fuPageItems.push('...');
      }
    }
    for (var fuIndex = fuStart; fuIndex <= fuEnd; fuIndex += 1) {
      fuPageItems.push(fuIndex);
    }
    if (fuEnd < fuTotalPages) {
      if (fuEnd < fuTotalPages - 1) {
        fuPageItems.push('...');
      }
      fuPageItems.push(fuTotalPages);
    }

    var fuNumbersHtml = fuPageItems.map(function (fuItem) {
      if (fuItem === '...') {
        return '<span class="fu_pagination_gap">…</span>';
      }
      return '<button class="fu_pagination_num' + (fuItem === fuPage ? ' fu_pagination_num_active' : '') +
        '" type="button" data-fu-page="' + fuItem + '">' + fuItem + '</button>';
    }).join('');

    fuMount.innerHTML =
      '<div class="fu_pagination fu_admin_pagination">' +
        '<button class="fu_pagination_btn" type="button" data-fu-page="prev"' +
          (fuPage <= 1 ? ' disabled' : '') + '>← 上一页</button>' +
        '<span class="fu_pagination_info">第 <strong>' + fuPage + '</strong> / ' + fuTotalPages + ' 页' +
          '<span class="fu_pagination_total"> · 共 ' + fu_format_number(fuTotal) + ' 条</span></span>' +
        '<span class="fu_admin_pages">' + fuNumbersHtml + '</span>' +
        '<button class="fu_pagination_btn" type="button" data-fu-page="next"' +
          (fuPage >= fuTotalPages ? ' disabled' : '') + '>下一页 →</button>' +
      '</div>';

    fuMount.querySelectorAll('[data-fu-page]').forEach(function (fuBtn) {
      fuBtn.addEventListener('click', function () {
        var fuRaw = fuBtn.getAttribute('data-fu-page');
        var fuTargetPage = fuPage;
        if (fuRaw === 'prev') {
          fuTargetPage = fuPage - 1;
        } else if (fuRaw === 'next') {
          fuTargetPage = fuPage + 1;
        } else {
          fuTargetPage = Number(fuRaw);
        }
        if (fuTargetPage < 1 || fuTargetPage > fuTotalPages || fuTargetPage === fuPage) {
          return;
        }
        if (typeof fuOpts.fuOnChange === 'function') {
          fuOpts.fuOnChange(fuTargetPage);
        }
      });
    });
  }

  /**
   * 绑定表格行内操作按钮（data-fu-action / data-fu-id）
   * @param {HTMLElement} fuRoot
   * @param {object} fuHandlers
   */
  function fu_admin_bind_actions(fuRoot, fuHandlers) {
    if (!fuRoot) {
      return;
    }
    fuRoot.addEventListener('click', function (fuEvent) {
      var fuBtn = fuEvent.target.closest('[data-fu-action]');
      if (!fuBtn || !fuRoot.contains(fuBtn)) {
        return;
      }
      var fuAction = fuBtn.getAttribute('data-fu-action');
      var fuId = Number(fuBtn.getAttribute('data-fu-id'));
      if (fuHandlers && typeof fuHandlers[fuAction] === 'function') {
        fuHandlers[fuAction](fuId, fuBtn);
      }
    });
  }

  /* ---------- 分类与图片选项 ---------- */

  /**
   * 获取分类列表（带缓存）
   * @param {boolean} fuForce
   * @returns {Promise<Array>}
   */
  async function fu_admin_load_categories(fuForce) {
    if (fuAdminCategoryCache && !fuForce) {
      return fuAdminCategoryCache;
    }
    var fuData = await fu_admin_request('/api/categories');
    console.log('[管理端] 分类列表', fuData);
    fuAdminCategoryCache = (fuData && fuData.fu_list) || [];
    return fuAdminCategoryCache;
  }

  function fu_admin_invalidate_categories() {
    fuAdminCategoryCache = null;
  }

  /**
   * 填充分类下拉
   * @param {HTMLSelectElement} fuSelect
   * @param {Array} fuCategories
   * @param {object} fuOptions { fuPlaceholder, fuKeepValue }
   */
  function fu_admin_fill_category_select(fuSelect, fuCategories, fuOptions) {
    if (!fuSelect) {
      return;
    }
    var fuOpts = fuOptions || {};
    var fuCurrent = fuOpts.fuKeepValue ? fuSelect.value : '';
    var fuPlaceholder = fuOpts.fuPlaceholder === undefined ? '全部分类' : fuOpts.fuPlaceholder;
    var fuHtml = '<option value="">' + fu_escape(fuPlaceholder) + '</option>';
    (fuCategories || []).forEach(function (fuItem) {
      fuHtml += '<option value="' + fu_escape(fuItem.fu_id) + '">' + fu_escape(fuItem.fu_name) + '</option>';
    });
    fuSelect.innerHTML = fuHtml;
    if (fuCurrent) {
      fuSelect.value = fuCurrent;
    }
  }

  /**
   * 填充本地图片下拉并同步文本输入
   * @param {HTMLSelectElement} fuSelect
   * @param {HTMLInputElement} fuInput
   * @param {string} fuCurrentValue
   */
  function fu_admin_fill_image_select(fuSelect, fuInput, fuCurrentValue) {
    if (!fuSelect) {
      return;
    }
    var fuHtml = fuAdminImageFiles.map(function (fuFile) {
      var fuValue = '/images/' + fuFile;
      return '<option value="' + fu_escape(fuValue) + '">' + fu_escape(fuFile) + '</option>';
    }).join('');
    fuHtml += '<option value="__custom__">自定义路径…</option>';
    fuSelect.innerHTML = fuHtml;
    fu_admin_set_image_picker(fuSelect, fuInput, fuCurrentValue);
  }

  /**
   * 同步图片下拉与文本输入
   * @param {HTMLSelectElement} fuSelect
   * @param {HTMLInputElement} fuInput
   * @param {string} fuValue
   */
  function fu_admin_set_image_picker(fuSelect, fuInput, fuValue) {
    var fuPath = fuValue || '';
    if (fuSelect) {
      var fuMatched = fuAdminImageFiles.some(function (fuFile) {
        return '/images/' + fuFile === fuPath;
      });
      fuSelect.value = fuMatched ? fuPath : '__custom__';
      if (!fuPath && fuSelect.options.length) {
        fuSelect.value = fuSelect.options[0].value;
        fuPath = fuSelect.options[0].value;
      }
    }
    if (fuInput) {
      fuInput.value = fuPath;
    }
  }

  /**
   * 绑定图片下拉与文本输入联动
   * @param {HTMLSelectElement} fuSelect
   * @param {HTMLInputElement} fuInput
   */
  function fu_admin_bind_image_picker(fuSelect, fuInput) {
    if (!fuSelect || !fuInput) {
      return;
    }
    fuSelect.addEventListener('change', function () {
      if (fuSelect.value === '__custom__') {
        fuInput.focus();
        return;
      }
      fuInput.value = fuSelect.value;
    });
    fuInput.addEventListener('input', function () {
      var fuValue = fuInput.value.trim();
      var fuMatched = fuAdminImageFiles.some(function (fuFile) {
        return '/images/' + fuFile === fuValue;
      });
      fuSelect.value = fuMatched ? fuValue : '__custom__';
    });
  }

  /* ---------- 导出 ---------- */
  fuWindow.fu_admin_toast = fu_admin_toast;
  fuWindow.fu_admin_icon = fu_admin_icon;
  fuWindow.fu_admin_datetime = fu_admin_datetime;
  fuWindow.fu_admin_to_datetime_local = fu_admin_to_datetime_local;
  fuWindow.fu_admin_thumb = fu_admin_thumb;
  fuWindow.fu_admin_status_badge = fu_admin_status_badge;
  fuWindow.fu_admin_publish_badge = fu_admin_publish_badge;
  fuWindow.fu_admin_user_status_badge = fu_admin_user_status_badge;
  fuWindow.fu_admin_role_badge = fu_admin_role_badge;
  fuWindow.fu_admin_request = fu_admin_request;
  fuWindow.fu_admin_guard = fu_admin_guard;
  fuWindow.fu_admin_boot = fu_admin_boot;
  fuWindow.fu_admin_refresh_user = fu_admin_refresh_user;
  fuWindow.fu_admin_confirm = fu_admin_confirm;
  fuWindow.fu_admin_open_modal = fu_admin_open_modal;
  fuWindow.fu_admin_close_modal = fu_admin_close_modal;
  fuWindow.fu_admin_bind_modal = fu_admin_bind_modal;
  fuWindow.fu_admin_mark_field = fu_admin_mark_field;
  fuWindow.fu_admin_clear_errors = fu_admin_clear_errors;
  fuWindow.fu_admin_loading_row = fu_admin_loading_row;
  fuWindow.fu_admin_empty_row = fu_admin_empty_row;
  fuWindow.fu_admin_error_row = fu_admin_error_row;
  fuWindow.fu_admin_render_pagination = fu_admin_render_pagination;
  fuWindow.fu_admin_bind_actions = fu_admin_bind_actions;
  fuWindow.fu_admin_load_categories = fu_admin_load_categories;
  fuWindow.fu_admin_invalidate_categories = fu_admin_invalidate_categories;
  fuWindow.fu_admin_fill_category_select = fu_admin_fill_category_select;
  fuWindow.fu_admin_fill_image_select = fu_admin_fill_image_select;
  fuWindow.fu_admin_set_image_picker = fu_admin_set_image_picker;
  fuWindow.fu_admin_bind_image_picker = fu_admin_bind_image_picker;

})(window);
