/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端分类管理脚本：列表搜索与分页、新增、编辑、删除
 */

(function (fuWindow) {
  'use strict';

  var fuState = {
    fuPage: 1,
    fuPageSize: 10,
    fuKeyword: '',
    fuTotal: 0
  };
  var fuAll = [];
  var fuFiltered = [];
  var fuRowMap = {};
  var fuEditingId = null;
  var fuEls = {};

  function fu_cache_els() {
    fuEls.searchForm = document.getElementById('fu_categories_search_form');
    fuEls.keyword = document.getElementById('fu_categories_keyword');
    fuEls.addBtn = document.getElementById('fu_categories_add');
    fuEls.meta = document.getElementById('fu_categories_meta');
    fuEls.tbody = document.getElementById('fu_categories_tbody');
    fuEls.pagination = document.getElementById('fu_categories_pagination');

    fuEls.modalTitle = document.getElementById('fu_category_modal_title');
    fuEls.form = document.getElementById('fu_category_form');
    fuEls.formError = document.getElementById('fu_cat_form_error');
    fuEls.submit = document.getElementById('fu_cat_submit');
    fuEls.name = document.getElementById('fu_cat_name');
    fuEls.slug = document.getElementById('fu_cat_slug');
    fuEls.description = document.getElementById('fu_cat_description');
    fuEls.sort = document.getElementById('fu_cat_sort');
  }

  function fu_bind_events() {
    fuEls.searchForm.addEventListener('submit', function (fuEvent) {
      fuEvent.preventDefault();
      fuState.fuKeyword = fuEls.keyword.value.trim();
      fuState.fuPage = 1;
      fu_apply_filter();
    });

    fuEls.addBtn.addEventListener('click', fu_open_create);
    fuEls.form.addEventListener('submit', fu_submit_form);
    fu_admin_bind_modal('fu_category_modal');
    fu_admin_bind_actions(fuEls.tbody, {
      edit: fu_open_edit,
      delete: fu_delete
    });
  }

  async function fu_load_list() {
    fuEls.tbody.innerHTML = fu_admin_loading_row(7, '正在加载分类');
    fuEls.pagination.innerHTML = '';
    fuEls.meta.textContent = '正在加载分类列表…';

    try {
      var fuData = await fu_admin_request('/api/admin/categories');
      console.log('[分类管理] 列表接口返回', fuData);
      fuAll = (fuData && fuData.fu_list) || [];
      fu_apply_filter();
    } catch (fuErr) {
      console.error('[分类管理] 列表加载失败', fuErr);
      fuEls.tbody.innerHTML = fu_admin_error_row(7, '分类列表加载失败：' + (fuErr.message || '请稍后重试'));
      fuEls.meta.textContent = '分类列表加载失败';
      fu_toast(fuErr.message || '分类列表加载失败', 'error');
    }
  }

  function fu_apply_filter() {
    var fuKeyword = fuState.fuKeyword.toLowerCase();
    fuFiltered = fuAll.filter(function (fuItem) {
      if (!fuKeyword) {
        return true;
      }
      return String(fuItem.fu_name || '').toLowerCase().indexOf(fuKeyword) !== -1 ||
        String(fuItem.fu_slug || '').toLowerCase().indexOf(fuKeyword) !== -1 ||
        String(fuItem.fu_description || '').toLowerCase().indexOf(fuKeyword) !== -1;
    });

    fuState.fuTotal = fuFiltered.length;
    var fuTotalPages = Math.max(1, Math.ceil(fuState.fuTotal / fuState.fuPageSize));
    if (fuState.fuPage > fuTotalPages) {
      fuState.fuPage = fuTotalPages;
    }

    var fuStart = (fuState.fuPage - 1) * fuState.fuPageSize;
    var fuList = fuFiltered.slice(fuStart, fuStart + fuState.fuPageSize);

    fuRowMap = {};
    fuList.forEach(function (fuItem) {
      fuRowMap[fuItem.fu_id] = fuItem;
    });

    fu_render_rows(fuList);
    fuEls.meta.innerHTML = '共 <strong>' + fu_format_number(fuState.fuTotal) + '</strong> 个分类' +
      (fuState.fuKeyword ? ' · 关键词「' + fu_escape(fuState.fuKeyword) + '」' : '');

    fu_admin_render_pagination(fuEls.pagination, {
      fuPage: fuState.fuPage,
      fuPageSize: fuState.fuPageSize,
      fuTotal: fuState.fuTotal,
      fuOnChange: function (fuPage) {
        fuState.fuPage = fuPage;
        fu_apply_filter();
      }
    });
  }

  function fu_render_rows(fuList) {
    if (!fuList.length) {
      fuEls.tbody.innerHTML = fu_admin_empty_row(7, fuState.fuKeyword ? '没有匹配的分类' : '暂无分类数据');
      return;
    }
    fuEls.tbody.innerHTML = fuList.map(function (fuItem) {
      return '<tr>' +
        '<td>' + fu_escape(fuItem.fu_id) + '</td>' +
        '<td><strong>' + fu_escape(fuItem.fu_name) + '</strong></td>' +
        '<td><code class="fu_admin_slug">' + fu_escape(fuItem.fu_slug) + '</code></td>' +
        '<td class="fu_admin_desc_cell" title="' + fu_escape(fuItem.fu_description || '') + '">' +
          fu_escape(fuItem.fu_description || '—') + '</td>' +
        '<td>' + fu_escape(fuItem.fu_sort) + '</td>' +
        '<td>' + fu_format_number(fuItem.fu_image_count) + '</td>' +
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
    fuEls.modalTitle.textContent = '新增分类';
    fuEls.sort.value = '0';
    fu_admin_open_modal('fu_category_modal');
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
    fuEls.modalTitle.textContent = '编辑分类';
    fuEls.name.value = fuItem.fu_name || '';
    fuEls.slug.value = fuItem.fu_slug || '';
    fuEls.description.value = fuItem.fu_description || '';
    fuEls.sort.value = String(fuItem.fu_sort === null || fuItem.fu_sort === undefined ? 0 : fuItem.fu_sort);
    fu_admin_open_modal('fu_category_modal');
  }

  function fu_validate_form() {
    var fuValid = true;
    var fuName = fuEls.name.value.trim();
    var fuSlug = fuEls.slug.value.trim();
    var fuDescription = fuEls.description.value.trim();
    var fuSort = Number(fuEls.sort.value);

    if (!fuName) {
      fu_admin_mark_field(fuEls.name, '请输入分类名称');
      fuValid = false;
    } else if (fuName.length > 32) {
      fu_admin_mark_field(fuEls.name, '分类名称不能超过 32 个字符');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.name, '');
    }

    if (!/^[A-Za-z0-9_-]{1,32}$/.test(fuSlug)) {
      fu_admin_mark_field(fuEls.slug, '分类标识需为 1-32 位字母、数字、下划线或连字符');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.slug, '');
    }

    if (fuDescription.length > 255) {
      fu_admin_mark_field(fuEls.description, '分类描述不能超过 255 个字符');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.description, '');
    }

    if (!Number.isInteger(fuSort)) {
      fu_admin_mark_field(fuEls.sort, '排序值应为整数');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.sort, '');
    }

    return fuValid;
  }

  async function fu_submit_form(fuEvent) {
    fuEvent.preventDefault();
    fuEls.formError.textContent = '';

    if (!fu_validate_form()) {
      return;
    }

    var fuPayload = {
      name: fuEls.name.value.trim(),
      slug: fuEls.slug.value.trim(),
      description: fuEls.description.value.trim(),
      sort: Number(fuEls.sort.value)
    };

    fuEls.submit.disabled = true;
    fuEls.submit.textContent = '保存中…';

    try {
      if (fuEditingId) {
        await fu_admin_request('/api/admin/categories/' + fuEditingId, {
          method: 'PUT',
          body: JSON.stringify(fuPayload)
        });
        fu_toast('分类修改成功', 'success');
      } else {
        await fu_admin_request('/api/admin/categories', {
          method: 'POST',
          body: JSON.stringify(fuPayload)
        });
        fu_toast('分类新增成功', 'success');
        fuState.fuPage = 1;
      }
      fu_admin_invalidate_categories();
      fu_admin_close_modal('fu_category_modal');
      fu_load_list();
    } catch (fuErr) {
      console.error('[分类管理] 保存失败', fuErr);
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
    var fuConfirmed = await fu_admin_confirm({
      fuTitle: '删除分类',
      fuMessage: '确认删除分类「' + fuItem.fu_name + '」？分类下存在影像或故事时将无法删除。',
      fuConfirmText: '删除',
      fuDanger: true
    });
    if (!fuConfirmed) {
      return;
    }

    try {
      await fu_admin_request('/api/admin/categories/' + fuId, { method: 'DELETE' });
      fu_toast('分类删除成功', 'success');
      fu_admin_invalidate_categories();
      fu_load_list();
    } catch (fuErr) {
      console.error('[分类管理] 删除失败', fuErr);
      fu_toast(fuErr.message || '删除失败，请稍后重试', 'error');
    }
  }

  function fu_init(fuUser) {
    console.log('[分类管理] 当前管理员', fuUser);
    fu_cache_els();
    fu_bind_events();
    fu_load_list();
  }

  document.addEventListener('DOMContentLoaded', function () {
    fu_admin_boot({ fuActive: 'categories', fuTitle: '分类管理', fuReady: fu_init });
  });

})(window);
