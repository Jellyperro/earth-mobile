/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端用户管理脚本：列表搜索与分页、新增、编辑、重置密码、删除
 */

(function (fuWindow) {
  'use strict';

  var fuState = {
    fuPage: 1,
    fuPageSize: 10,
    fuKeyword: '',
    fuTotal: 0
  };
  var fuRowMap = {};
  var fuEditingId = null;
  var fuCurrentUser = null;
  var fuEls = {};

  function fu_cache_els() {
    fuEls.searchForm = document.getElementById('fu_users_search_form');
    fuEls.keyword = document.getElementById('fu_users_keyword');
    fuEls.addBtn = document.getElementById('fu_users_add');
    fuEls.meta = document.getElementById('fu_users_meta');
    fuEls.tbody = document.getElementById('fu_users_tbody');
    fuEls.pagination = document.getElementById('fu_users_pagination');

    fuEls.modalTitle = document.getElementById('fu_user_modal_title');
    fuEls.form = document.getElementById('fu_user_form');
    fuEls.formError = document.getElementById('fu_user_form_error');
    fuEls.submit = document.getElementById('fu_user_submit');
    fuEls.username = document.getElementById('fu_user_username');
    fuEls.password = document.getElementById('fu_user_password');
    fuEls.passwordLabel = document.getElementById('fu_user_password_label');
    fuEls.nickname = document.getElementById('fu_user_nickname');
    fuEls.email = document.getElementById('fu_user_email');
    fuEls.role = document.getElementById('fu_user_role');
    fuEls.status = document.getElementById('fu_user_status');
    fuEls.statusField = document.getElementById('fu_user_status_field');
  }

  function fu_bind_events() {
    fuEls.searchForm.addEventListener('submit', function (fuEvent) {
      fuEvent.preventDefault();
      fuState.fuKeyword = fuEls.keyword.value.trim();
      fuState.fuPage = 1;
      fu_load_list();
    });

    fuEls.addBtn.addEventListener('click', fu_open_create);
    fuEls.form.addEventListener('submit', fu_submit_form);
    fu_admin_bind_modal('fu_user_modal');
    fu_admin_bind_actions(fuEls.tbody, {
      edit: fu_open_edit,
      delete: fu_delete
    });
  }

  function fu_build_query() {
    var fuParams = new URLSearchParams();
    fuParams.set('page', String(fuState.fuPage));
    fuParams.set('pageSize', String(fuState.fuPageSize));
    if (fuState.fuKeyword) {
      fuParams.set('keyword', fuState.fuKeyword);
    }
    return fuParams.toString();
  }

  async function fu_load_list() {
    fuEls.tbody.innerHTML = fu_admin_loading_row(8, '正在加载用户');
    fuEls.pagination.innerHTML = '';
    fuEls.meta.textContent = '正在加载用户列表…';

    try {
      var fuData = await fu_admin_request('/api/admin/users?' + fu_build_query());
      console.log('[用户管理] 列表接口返回', fuData);

      fuState.fuTotal = Number(fuData.fu_total) || 0;
      fuState.fuPage = Number(fuData.fu_page) || fuState.fuPage;
      var fuList = fuData.fu_list || [];

      fuRowMap = {};
      fuList.forEach(function (fuItem) {
        fuRowMap[fuItem.fu_id] = fuItem;
      });

      fu_render_rows(fuList);
      fuEls.meta.innerHTML = '共 <strong>' + fu_format_number(fuState.fuTotal) + '</strong> 个账号' +
        (fuState.fuKeyword ? ' · 关键词「' + fu_escape(fuState.fuKeyword) + '」' : '');

      fu_admin_render_pagination(fuEls.pagination, {
        fuPage: fuState.fuPage,
        fuPageSize: fuState.fuPageSize,
        fuTotal: fuState.fuTotal,
        fuOnChange: function (fuPage) {
          fuState.fuPage = fuPage;
          fu_load_list();
        }
      });
    } catch (fuErr) {
      console.error('[用户管理] 列表加载失败', fuErr);
      fuEls.tbody.innerHTML = fu_admin_error_row(8, '用户列表加载失败：' + (fuErr.message || '请稍后重试'));
      fuEls.meta.textContent = '用户列表加载失败';
      fu_toast(fuErr.message || '用户列表加载失败', 'error');
    }
  }

  function fu_render_rows(fuList) {
    if (!fuList.length) {
      fuEls.tbody.innerHTML = fu_admin_empty_row(8, '没有符合条件的用户');
      return;
    }
    fuEls.tbody.innerHTML = fuList.map(function (fuItem) {
      return '<tr>' +
        '<td>' + fu_escape(fuItem.fu_id) + '</td>' +
        '<td><strong>' + fu_escape(fuItem.fu_username) + '</strong></td>' +
        '<td>' + fu_escape(fuItem.fu_nickname || '—') + '</td>' +
        '<td>' + fu_escape(fuItem.fu_email || '—') + '</td>' +
        '<td>' + fu_admin_role_badge(fuItem.fu_role) + '</td>' +
        '<td>' + fu_admin_user_status_badge(fuItem.fu_status) + '</td>' +
        '<td>' + fu_admin_datetime(fuItem.fu_created_at) + '</td>' +
        '<td>' +
          '<div class="fu_table_actions">' +
            '<button class="fu_btn fu_btn_secondary fu_btn_sm" type="button" data-fu-action="edit" data-fu-id="' +
              fu_escape(fuItem.fu_id) + '">编辑</button>' +
            '<button class="fu_btn fu_btn_danger fu_btn_sm" type="button" data-fu-action="delete" data-fu-id="' +
              fu_escape(fuItem.fu_id) + '">删除</button>' +
          '</div>' +
        '</td>' +
      '</tr>';
    }).join('');
  }

  function fu_open_create() {
    fuEditingId = null;
    fuEls.form.reset();
    fu_admin_clear_errors(fuEls.form);
    fuEls.formError.textContent = '';
    fuEls.modalTitle.textContent = '新增用户';
    fuEls.username.readOnly = false;
    fuEls.passwordLabel.textContent = '密码 *';
    fuEls.password.setAttribute('placeholder', '不少于 6 位');
    fuEls.statusField.classList.add('fu_hidden');
    fuEls.role.value = 'user';
    fuEls.status.value = '1';
    fu_admin_open_modal('fu_user_modal');
  }

  function fu_open_edit(fuId) {
    var fuItem = fuRowMap[fuId];
    if (!fuItem) {
      return;
    }
    fuEditingId = fuId;
    fuEls.form.reset();
    fu_admin_clear_errors(fuEls.form);
    fuEls.formError.textContent = '';
    fuEls.modalTitle.textContent = '编辑用户';
    fuEls.username.readOnly = true;
    fuEls.username.value = fuItem.fu_username || '';
    fuEls.passwordLabel.textContent = '重置密码（留空则不修改）';
    fuEls.password.setAttribute('placeholder', '不修改请留空，至少 6 位');
    fuEls.statusField.classList.remove('fu_hidden');
    fuEls.nickname.value = fuItem.fu_nickname || '';
    fuEls.email.value = fuItem.fu_email || '';
    fuEls.role.value = fuItem.fu_role === 'admin' ? 'admin' : 'user';
    fuEls.status.value = String(Number(fuItem.fu_status) === 0 ? 0 : 1);
    fu_admin_open_modal('fu_user_modal');
  }

  function fu_validate_form() {
    var fuValid = true;
    var fuUsername = fuEls.username.value.trim();
    var fuPassword = fuEls.password.value;
    var fuNickname = fuEls.nickname.value.trim();
    var fuEmail = fuEls.email.value.trim();

    if (!fuEditingId && !/^[A-Za-z0-9_]{3,20}$/.test(fuUsername)) {
      fu_admin_mark_field(fuEls.username, '用户名需为 3-20 位字母、数字或下划线');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.username, '');
    }

    if (!fuEditingId && fuPassword.length < 6) {
      fu_admin_mark_field(fuEls.password, '密码长度不能少于 6 位');
      fuValid = false;
    } else if (fuEditingId && fuPassword && fuPassword.length < 6) {
      fu_admin_mark_field(fuEls.password, '重置密码长度不能少于 6 位');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.password, '');
    }

    if (fuNickname.length < 1 || fuNickname.length > 20) {
      fu_admin_mark_field(fuEls.nickname, '昵称需为 1-20 个字符');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.nickname, '');
    }

    if (fuEmail && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fuEmail) || fuEmail.length > 64)) {
      fu_admin_mark_field(fuEls.email, '邮箱格式不正确');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.email, '');
    }

    return fuValid;
  }

  async function fu_submit_form(fuEvent) {
    fuEvent.preventDefault();
    fuEls.formError.textContent = '';

    if (!fu_validate_form()) {
      return;
    }

    var fuPayload;
    var fuEditingSelf = fuEditingId && fuCurrentUser && Number(fuEditingId) === Number(fuCurrentUser.fu_id);

    if (fuEditingId) {
      fuPayload = {
        nickname: fuEls.nickname.value.trim(),
        email: fuEls.email.value.trim(),
        role: fuEls.role.value,
        status: Number(fuEls.status.value)
      };
      if (fuEls.password.value) {
        fuPayload.password = fuEls.password.value;
      }
    } else {
      fuPayload = {
        username: fuEls.username.value.trim(),
        password: fuEls.password.value,
        nickname: fuEls.nickname.value.trim(),
        email: fuEls.email.value.trim(),
        role: fuEls.role.value
      };
    }

    fuEls.submit.disabled = true;
    fuEls.submit.textContent = '保存中…';

    try {
      if (fuEditingId) {
        await fu_admin_request('/api/admin/users/' + fuEditingId, {
          method: 'PUT',
          body: JSON.stringify(fuPayload)
        });
        fu_toast('用户修改成功', 'success');
        if (fuEditingSelf) {
          var fuStored = fu_get_user() || {};
          fuStored.fu_nickname = fuPayload.nickname;
          fuStored.fu_email = fuPayload.email;
          fuStored.fu_role = fuPayload.role;
          fuStored.fu_status = fuPayload.status;
          fu_set_user(fuStored);
          fuCurrentUser = fuStored;
          fu_admin_refresh_user(fuStored);
        }
      } else {
        await fu_admin_request('/api/admin/users', {
          method: 'POST',
          body: JSON.stringify(fuPayload)
        });
        fu_toast('用户创建成功', 'success');
        fuState.fuPage = 1;
      }
      fu_admin_close_modal('fu_user_modal');
      fu_load_list();
    } catch (fuErr) {
      console.error('[用户管理] 保存失败', fuErr);
      fuEls.formError.textContent = fuErr.message || '保存失败，请稍后重试';
      fu_toast(fuErr.message || '保存失败，请稍后重试', 'error');
    } finally {
      fuEls.submit.disabled = false;
      fuEls.submit.textContent = '保存';
    }
  }

  async function fu_delete(fuId) {
    var fuItem = fuRowMap[fuId];
    if (!fuItem) {
      return;
    }
    if (fuCurrentUser && Number(fuId) === Number(fuCurrentUser.fu_id)) {
      fu_toast('不能删除当前登录的用户', 'error');
      return;
    }
    var fuConfirmed = await fu_admin_confirm({
      fuTitle: '删除用户',
      fuMessage: '确认删除用户「' + fuItem.fu_nickname + '（' + fuItem.fu_username + '）」？该操作不可恢复。',
      fuConfirmText: '删除',
      fuDanger: true
    });
    if (!fuConfirmed) {
      return;
    }

    try {
      await fu_admin_request('/api/admin/users/' + fuId, { method: 'DELETE' });
      fu_toast('用户删除成功', 'success');
      if (fuState.fuPage > 1 && Object.keys(fuRowMap).length === 1) {
        fuState.fuPage -= 1;
      }
      fu_load_list();
    } catch (fuErr) {
      console.error('[用户管理] 删除失败', fuErr);
      fu_toast(fuErr.message || '删除失败，请稍后重试', 'error');
    }
  }

  function fu_init(fuUser) {
    console.log('[用户管理] 当前管理员', fuUser);
    fuCurrentUser = fuUser;
    fu_cache_els();
    fu_bind_events();
    fu_load_list();
  }

  document.addEventListener('DOMContentLoaded', function () {
    fu_admin_boot({ fuActive: 'users', fuTitle: '用户管理', fuReady: fu_init });
  });

})(window);
