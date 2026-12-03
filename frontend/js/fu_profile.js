/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 我的页面脚本：资料展示与编辑、收藏列表与取消收藏、管理端入口权限、退出登录
 */

(function (fuWindow) {
  'use strict';

  var fuEmailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var fuUser = null;
  var fuFavoriteTotal = 0;

  var fuForm = null;
  var fuNicknameInput = null;
  var fuEmailInput = null;
  var fuNicknameError = null;
  var fuEmailError = null;
  var fuFormError = null;
  var fuSaveButton = null;
  var fuFavoritesGrid = null;
  var fuFavoritesCount = null;

  /* ---------- 基础工具 ---------- */
  function fu_set_text(fuId, fuValue, fuFallback) {
    var fuElement = document.getElementById(fuId);
    if (fuElement) {
      fuElement.textContent = fuValue || fuFallback || '—';
    }
  }

  function fu_role_text(fuRole) {
    return fuRole === 'admin' ? '管理员' : '普通用户';
  }

  function fu_sync_header(fuNewUser) {
    var fuNickname = fuNewUser.fu_nickname || fuNewUser.fu_username || '观测者';
    var fuNameEl = document.querySelector('.fu_user_name');
    if (fuNameEl) {
      fuNameEl.textContent = fuNickname;
    }
    var fuAvatarEl = document.querySelector('.fu_user .fu_avatar');
    if (fuAvatarEl) {
      fuAvatarEl.textContent = fuNickname.slice(0, 1);
    }
    var fuMenuHead = document.querySelector('.fu_user_menu_head');
    if (fuMenuHead) {
      fuMenuHead.innerHTML = fu_escape(fuNickname) + '<small>' + fu_role_text(fuNewUser.fu_role) + '</small>';
    }
  }

  /* ---------- 资料渲染 ---------- */
  function fu_render_profile(fuProfileUser, fuFavoriteCount) {
    if (!fuProfileUser) {
      return;
    }
    fuUser = fuProfileUser;
    fuFavoriteTotal = Number(fuFavoriteCount || 0);

    var fuNickname = fuProfileUser.fu_nickname || fuProfileUser.fu_username || '观测者';
    var fuIsAdmin = fuProfileUser.fu_role === 'admin';

    fu_set_text('fu_profile_avatar', fuNickname.slice(0, 1));
    fu_set_text('fu_profile_nickname', fuNickname);
    fu_set_text('fu_profile_username', '@' + (fuProfileUser.fu_username || '—'));
    fu_set_text('fu_profile_username_text', '@' + (fuProfileUser.fu_username || '—'));
    fu_set_text('fu_profile_email', fuProfileUser.fu_email, '未填写');
    fu_set_text('fu_profile_created_at', fu_format_date(fuProfileUser.fu_created_at));
    fu_set_text('fu_profile_fav_total', fu_format_number(fuFavoriteTotal), '0');
    fu_set_text('fu_profile_status', Number(fuProfileUser.fu_status) === 1 ? '正常' : '已禁用');

    var fuRoleEl = document.getElementById('fu_profile_role');
    if (fuRoleEl) {
      fuRoleEl.textContent = fu_role_text(fuProfileUser.fu_role);
      fuRoleEl.classList.toggle('fu_tag_accent', fuIsAdmin);
    }

    var fuNicknameInputCurrent = fuNicknameInput && document.activeElement === fuNicknameInput;
    var fuEmailInputCurrent = fuEmailInput && document.activeElement === fuEmailInput;
    if (fuNicknameInput && !fuNicknameInputCurrent) {
      fuNicknameInput.value = fuProfileUser.fu_nickname || '';
    }
    if (fuEmailInput && !fuEmailInputCurrent) {
      fuEmailInput.value = fuProfileUser.fu_email || '';
    }

    var fuHint = document.getElementById('fu_profile_hint');
    if (fuHint) {
      fuHint.textContent = fuIsAdmin ? '' : '当前账号为普通用户，管理后台仅对管理员开放。';
    }

    fu_set_user(fuProfileUser);
    fu_sync_header(fuProfileUser);
  }

  function fu_update_favorite_total(fuTotal) {
    fuFavoriteTotal = Math.max(0, Number(fuTotal || 0));
    fu_set_text('fu_profile_fav_total', fu_format_number(fuFavoriteTotal), '0');
    if (fuFavoritesCount) {
      fuFavoritesCount.textContent = fuFavoriteTotal + ' 张';
    }
  }

  /* ---------- 收藏渲染 ---------- */
  function fu_favorite_card_html(fuItem) {
    var fuTitle = fuItem.fu_title || '未命名影像';
    var fuTag = fuItem.fu_category_name ?
      '<span class="fu_card_tag">' + fu_escape(fuItem.fu_category_name) + '</span>' : '';
    var fuSatellite = fuItem.fu_satellite ?
      '<span>' + fu_icon('satellite') + fu_escape(fuItem.fu_satellite) + '</span>' : '';
    var fuLocation = fuItem.fu_location ?
      '<span>' + fu_icon('earth') + fu_escape(fuItem.fu_location) + '</span>' : '';
    var fuFavoritedAt = fu_format_date(fuItem.fu_favorited_at);

    return '<article class="fu_fav_card">' +
        '<a class="fu_fav_link" href="image-detail.html?id=' + encodeURIComponent(fuItem.fu_id) + '">' +
          '<div class="fu_card_media">' +
            '<img src="' + fu_escape(fuItem.fu_image || '') + '" alt="' + fu_escape(fuTitle) + '" loading="lazy">' +
            fuTag +
          '</div>' +
          '<div class="fu_card_body">' +
            '<h3 class="fu_card_title">' + fu_escape(fuTitle) + '</h3>' +
            '<div class="fu_card_meta">' + fuSatellite + fuLocation + '</div>' +
            '<div class="fu_card_foot">' +
              '<span class="fu_card_views">' + fu_icon('bookmark') + fuFavoritedAt + ' 收藏</span>' +
              '<span>查看详情 →</span>' +
            '</div>' +
          '</div>' +
        '</a>' +
        '<button class="fu_btn fu_btn_danger fu_btn_sm fu_fav_remove" type="button" ' +
          'data-fu-fav-remove="' + encodeURIComponent(fuItem.fu_id) + '">' +
          fu_icon('close') + '取消收藏</button>' +
      '</article>';
  }

  async function fu_load_favorites() {
    if (!fuFavoritesGrid) {
      return;
    }
    fuFavoritesGrid.innerHTML = '<div class="fu_fav_full">' + fu_loading_html('正在加载收藏影像') + '</div>';

    try {
      var fuData = await fu_request('/api/favorites');
      var fuList = fuData.fu_list || [];
      console.log('[我的收藏] 加载成功', fuData);

      fu_update_favorite_total(typeof fuData.fu_total === 'number' ? fuData.fu_total : fuList.length);

      if (!fuList.length) {
        fuFavoritesGrid.innerHTML = '<div class="fu_fav_full">' +
          fu_empty_html('还没有收藏影像', '在影像详情页点击「收藏影像」，就能在这里随时回看。',
            '<a class="fu_btn fu_btn_secondary fu_btn_sm" href="images.html">去影像库逛逛</a>') +
          '</div>';
        return;
      }

      fuFavoritesGrid.innerHTML = fuList.map(fu_favorite_card_html).join('');
      fuFavoritesGrid.querySelectorAll('[data-fu-fav-remove]').forEach(function (fuButton) {
        fuButton.addEventListener('click', fu_remove_favorite);
      });
    } catch (fuErr) {
      console.error('[我的收藏] 加载失败', fuErr);
      fuFavoritesGrid.innerHTML = '<div class="fu_fav_full">' +
        fu_empty_html('收藏加载失败', fuErr.message || '请稍后重试',
          '<button class="fu_btn fu_btn_secondary fu_btn_sm" type="button" id="fu_fav_retry">重新加载</button>') +
        '</div>';
      var fuRetry = document.getElementById('fu_fav_retry');
      if (fuRetry) {
        fuRetry.addEventListener('click', fu_load_favorites);
      }
    }
  }

  async function fu_remove_favorite(fuEvent) {
    var fuButton = fuEvent.currentTarget;
    var fuImageId = fuButton.getAttribute('data-fu-fav-remove');
    if (!fuImageId) {
      return;
    }

    fuButton.disabled = true;
    fuButton.textContent = '取消中…';

    try {
      var fuData = await fu_request('/api/favorites/' + encodeURIComponent(fuImageId), {
        method: 'DELETE'
      });
      console.log('[取消收藏] 成功', fuData);
      fu_toast('已取消收藏', 'success');
      await fu_load_favorites();
    } catch (fuErr) {
      console.error('[取消收藏] 失败', fuErr);
      fu_toast(fuErr.message || '取消收藏失败', 'error');
      fuButton.disabled = false;
      fuButton.innerHTML = fu_icon('close') + '取消收藏';
    }
  }

  /* ---------- 资料加载与编辑 ---------- */
  async function fu_load_profile() {
    try {
      var fuData = await fu_request('/api/auth/profile');
      console.log('[个人资料] 加载成功', fuData);
      fu_render_profile(fuData.fu_user, fuData.fu_favorite_total);
    } catch (fuErr) {
      console.error('[个人资料] 加载失败', fuErr);
      if (fuErr.fuCode === 401) {
        return;
      }
      fu_set_text('fu_profile_nickname', '资料加载失败');
      fu_toast(fuErr.message || '个人资料加载失败', 'error');
    }
  }

  function fu_show_field_error(fuInput, fuErrorEl, fuMessage) {
    if (fuErrorEl) {
      fuErrorEl.textContent = fuMessage || '';
    }
    if (fuInput) {
      fuInput.classList.toggle('fu_input_error', !!fuMessage);
    }
  }

  async function fu_save_profile(fuEvent) {
    fuEvent.preventDefault();
    fuFormError.textContent = '';

    var fuNicknameValue = fuNicknameInput.value.trim();
    var fuEmailValue = fuEmailInput.value.trim();
    var fuFirstInvalid = null;

    if (!fuNicknameValue) {
      fu_show_field_error(fuNicknameInput, fuNicknameError, '请输入昵称');
      fuFirstInvalid = fuFirstInvalid || fuNicknameInput;
    } else if (fuNicknameValue.length > 20) {
      fu_show_field_error(fuNicknameInput, fuNicknameError, '昵称不能超过 20 个字符');
      fuFirstInvalid = fuFirstInvalid || fuNicknameInput;
    } else {
      fu_show_field_error(fuNicknameInput, fuNicknameError, '');
    }

    if (fuEmailValue && (!fuEmailReg.test(fuEmailValue) || fuEmailValue.length > 64)) {
      fu_show_field_error(fuEmailInput, fuEmailError, '邮箱格式不正确（例如 name@example.com）');
      fuFirstInvalid = fuFirstInvalid || fuEmailInput;
    } else {
      fu_show_field_error(fuEmailInput, fuEmailError, '');
    }

    if (fuFirstInvalid) {
      fuFirstInvalid.focus();
      return;
    }

    if (fuUser && fuNicknameValue === (fuUser.fu_nickname || '') && fuEmailValue === (fuUser.fu_email || '')) {
      fu_toast('资料未发生变化', 'info');
      return;
    }

    fuSaveButton.disabled = true;
    fuSaveButton.textContent = '保存中…';

    try {
      var fuData = await fu_request('/api/auth/profile', {
        method: 'PUT',
        body: JSON.stringify({ nickname: fuNicknameValue, email: fuEmailValue })
      });
      console.log('[资料编辑] 保存成功', fuData);
      fu_render_profile(fuData.fu_user, fuFavoriteTotal);
      fu_toast('资料已更新', 'success');
    } catch (fuErr) {
      console.error('[资料编辑] 保存失败', fuErr);
      fuFormError.textContent = fuErr.message || '资料保存失败，请稍后重试';
      fu_toast(fuErr.message || '资料保存失败', 'error');
    } finally {
      fuSaveButton.disabled = false;
      fuSaveButton.textContent = '保存修改';
    }
  }

  /* ---------- 管理端入口权限 ---------- */
  function fu_handle_admin_entry(fuEvent) {
    var fuCurrentUser = fuUser || fu_get_user();
    if (fuCurrentUser && fuCurrentUser.fu_role === 'admin') {
      return;
    }
    fuEvent.preventDefault();
    var fuMessage = '当前账号无管理权限，请使用管理员账号登录';
    var fuHint = document.getElementById('fu_profile_hint');
    if (fuHint) {
      fuHint.textContent = fuMessage;
    }
    fu_toast(fuMessage, 'error');
  }

  /* ---------- 退出登录 ---------- */
  async function fu_logout(fuEvent) {
    var fuButton = fuEvent.currentTarget;
    fuButton.disabled = true;
    fuButton.textContent = '正在退出…';

    try {
      await fu_request('/api/auth/logout', { method: 'POST', fu_no_redirect: true });
    } catch (fuErr) {
      console.error('[退出登录] 服务端退出失败，已清除本地登录态', fuErr);
    }

    fu_logout_local();
    fu_toast('已退出登录', 'success');
    fuWindow.setTimeout(function () {
      fuWindow.location.href = 'index.html';
    }, 420);
  }

  /* ---------- 初始化 ---------- */
  function fu_init() {
    if (!fu_is_login()) {
      fuWindow.location.replace('login.html?redirect=' + encodeURIComponent('profile.html'));
      return;
    }

    fu_render_header('');
    fu_render_footer();
    fu_bind_scroll();

    fuForm = document.getElementById('fu_profile_form');
    fuNicknameInput = document.getElementById('fu_profile_nickname_input');
    fuEmailInput = document.getElementById('fu_profile_email_input');
    fuNicknameError = document.getElementById('fu_profile_nickname_error');
    fuEmailError = document.getElementById('fu_profile_email_error');
    fuFormError = document.getElementById('fu_profile_form_error');
    fuSaveButton = document.getElementById('fu_profile_save');
    fuFavoritesGrid = document.getElementById('fu_favorites_grid');
    fuFavoritesCount = document.getElementById('fu_favorites_count');

    fuForm.addEventListener('submit', fu_save_profile);
    fuNicknameInput.addEventListener('input', function () {
      fu_show_field_error(fuNicknameInput, fuNicknameError, '');
      fuFormError.textContent = '';
    });
    fuEmailInput.addEventListener('input', function () {
      fu_show_field_error(fuEmailInput, fuEmailError, '');
      fuFormError.textContent = '';
    });

    document.getElementById('fu_admin_entry').addEventListener('click', fu_handle_admin_entry);
    document.getElementById('fu_profile_logout').addEventListener('click', fu_logout);

    fu_load_profile();
    fu_load_favorites();
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
