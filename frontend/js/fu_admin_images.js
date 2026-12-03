/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端影像管理脚本：列表筛选与分页、新增、编辑、删除
 */

(function (fuWindow) {
  'use strict';

  var fuState = {
    fuPage: 1,
    fuPageSize: 10,
    fuKeyword: '',
    fuCategoryId: '',
    fuTotal: 0
  };
  var fuRowMap = {};
  var fuEditingId = null;
  var fuEls = {};

  function fu_cache_els() {
    fuEls.searchForm = document.getElementById('fu_images_search_form');
    fuEls.keyword = document.getElementById('fu_images_keyword');
    fuEls.category = document.getElementById('fu_images_category');
    fuEls.addBtn = document.getElementById('fu_images_add');
    fuEls.meta = document.getElementById('fu_images_meta');
    fuEls.tbody = document.getElementById('fu_images_tbody');
    fuEls.pagination = document.getElementById('fu_images_pagination');

    fuEls.modal = document.getElementById('fu_image_modal');
    fuEls.modalTitle = document.getElementById('fu_image_modal_title');
    fuEls.form = document.getElementById('fu_image_form');
    fuEls.formError = document.getElementById('fu_img_form_error');
    fuEls.submit = document.getElementById('fu_img_submit');
    fuEls.title = document.getElementById('fu_img_title');
    fuEls.categoryField = document.getElementById('fu_img_category');
    fuEls.satellite = document.getElementById('fu_img_satellite');
    fuEls.location = document.getElementById('fu_img_location');
    fuEls.captured = document.getElementById('fu_img_captured');
    fuEls.imagePick = document.getElementById('fu_img_image_pick');
    fuEls.image = document.getElementById('fu_img_image');
    fuEls.description = document.getElementById('fu_img_description');
    fuEls.status = document.getElementById('fu_img_status');
  }

  function fu_bind_events() {
    fuEls.searchForm.addEventListener('submit', function (fuEvent) {
      fuEvent.preventDefault();
      fuState.fuKeyword = fuEls.keyword.value.trim();
      fuState.fuPage = 1;
      fu_load_list();
    });

    fuEls.category.addEventListener('change', function () {
      fuState.fuCategoryId = fuEls.category.value;
      fuState.fuPage = 1;
      fu_load_list();
    });

    fuEls.addBtn.addEventListener('click', fu_open_create);
    fuEls.form.addEventListener('submit', fu_submit_form);
    fu_admin_bind_modal('fu_image_modal');
    fu_admin_bind_actions(fuEls.tbody, {
      edit: fu_open_edit,
      delete: fu_delete
    });
  }

  async function fu_load_categories() {
    try {
      var fuCategories = await fu_admin_load_categories(true);
      fu_admin_fill_category_select(fuEls.category, fuCategories, { fuPlaceholder: '全部分类' });
      fu_admin_fill_category_select(fuEls.categoryField, fuCategories, { fuPlaceholder: '请选择分类' });
    } catch (fuErr) {
      console.error('[影像管理] 分类加载失败', fuErr);
      fu_toast('分类列表加载失败：' + (fuErr.message || '请稍后重试'), 'error');
    }
  }

  function fu_build_query() {
    var fuParams = new URLSearchParams();
    fuParams.set('page', String(fuState.fuPage));
    fuParams.set('pageSize', String(fuState.fuPageSize));
    if (fuState.fuKeyword) {
      fuParams.set('keyword', fuState.fuKeyword);
    }
    if (fuState.fuCategoryId) {
      fuParams.set('categoryId', fuState.fuCategoryId);
    }
    return fuParams.toString();
  }

  async function fu_load_list() {
    fuEls.tbody.innerHTML = fu_admin_loading_row(9, '正在加载影像');
    fuEls.pagination.innerHTML = '';
    fuEls.meta.textContent = '正在加载影像列表…';

    try {
      var fuData = await fu_admin_request('/api/admin/images?' + fu_build_query());
      console.log('[影像管理] 列表接口返回', fuData);

      fuState.fuTotal = Number(fuData.fu_total) || 0;
      fuState.fuPage = Number(fuData.fu_page) || fuState.fuPage;
      var fuList = fuData.fu_list || [];

      fuRowMap = {};
      fuList.forEach(function (fuItem) {
        fuRowMap[fuItem.fu_id] = fuItem;
      });

      fu_render_rows(fuList);
      fuEls.meta.innerHTML = '共 <strong>' + fu_format_number(fuState.fuTotal) + '</strong> 条影像' +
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
      console.error('[影像管理] 列表加载失败', fuErr);
      fuEls.tbody.innerHTML = fu_admin_error_row(9, '影像列表加载失败：' + (fuErr.message || '请稍后重试'));
      fuEls.meta.textContent = '影像列表加载失败';
      fu_toast(fuErr.message || '影像列表加载失败', 'error');
    }
  }

  function fu_render_rows(fuList) {
    if (!fuList.length) {
      fuEls.tbody.innerHTML = fu_admin_empty_row(9, '没有符合条件的影像');
      return;
    }
    fuEls.tbody.innerHTML = fuList.map(function (fuItem) {
      return '<tr>' +
        '<td>' + fu_admin_thumb(fuItem.fu_image, fuItem.fu_title) + '</td>' +
        '<td><strong>' + fu_escape(fuItem.fu_title) + '</strong></td>' +
        '<td>' + fu_escape(fuItem.fu_category_name || '—') + '</td>' +
        '<td>' + fu_escape(fuItem.fu_satellite || '—') + '</td>' +
        '<td>' + fu_escape(fuItem.fu_location || '—') + '</td>' +
        '<td>' + fu_format_date(fuItem.fu_captured_at) + '</td>' +
        '<td>' + fu_format_number(fuItem.fu_view_count) + '</td>' +
        '<td>' + fu_admin_status_badge(fuItem.fu_status) + '</td>' +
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
    fuEls.modalTitle.textContent = '新增影像';
    fuEls.status.value = '1';
    fu_admin_set_image_picker(fuEls.imagePick, fuEls.image, '');
    fu_admin_open_modal('fu_image_modal');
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
    fuEls.modalTitle.textContent = '编辑影像';
    fuEls.title.value = fuItem.fu_title || '';
    fuEls.categoryField.value = String(fuItem.fu_category_id || '');
    fuEls.satellite.value = fuItem.fu_satellite || '';
    fuEls.location.value = fuItem.fu_location || '';
    fuEls.captured.value = fuItem.fu_captured_at ? String(fuItem.fu_captured_at).slice(0, 10) : '';
    fuEls.description.value = fuItem.fu_description || '';
    fuEls.status.value = String(Number(fuItem.fu_status) === 0 ? 0 : 1);
    fu_admin_set_image_picker(fuEls.imagePick, fuEls.image, fuItem.fu_image || '');
    fu_admin_open_modal('fu_image_modal');
  }

  function fu_validate_form() {
    var fuValid = true;
    var fuTitle = fuEls.title.value.trim();
    var fuCategoryId = fuEls.categoryField.value;
    var fuImage = fuEls.image.value.trim();

    if (!fuTitle) {
      fu_admin_mark_field(fuEls.title, '请输入影像标题');
      fuValid = false;
    } else if (fuTitle.length > 100) {
      fu_admin_mark_field(fuEls.title, '影像标题不能超过 100 个字符');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.title, '');
    }

    if (!fuCategoryId) {
      fu_admin_mark_field(fuEls.categoryField, '请选择影像分类');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.categoryField, '');
    }

    if (!fuImage) {
      fu_admin_mark_field(fuEls.image, '请填写图片路径');
      fuValid = false;
    } else if (fuImage.length > 255) {
      fu_admin_mark_field(fuEls.image, '图片路径不能超过 255 个字符');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.image, '');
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
      title: fuEls.title.value.trim(),
      categoryId: Number(fuEls.categoryField.value),
      image: fuEls.image.value.trim(),
      satellite: fuEls.satellite.value.trim(),
      location: fuEls.location.value.trim(),
      capturedAt: fuEls.captured.value,
      description: fuEls.description.value.trim(),
      status: Number(fuEls.status.value)
    };

    fuEls.submit.disabled = true;
    fuEls.submit.textContent = '保存中…';

    try {
      if (fuEditingId) {
        await fu_admin_request('/api/admin/images/' + fuEditingId, {
          method: 'PUT',
          body: JSON.stringify(fuPayload)
        });
        fu_toast('影像修改成功', 'success');
      } else {
        await fu_admin_request('/api/admin/images', {
          method: 'POST',
          body: JSON.stringify(fuPayload)
        });
        fu_toast('影像新增成功', 'success');
        fuState.fuPage = 1;
      }
      fu_admin_close_modal('fu_image_modal');
      fu_load_list();
    } catch (fuErr) {
      console.error('[影像管理] 保存失败', fuErr);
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
      fuTitle: '删除影像',
      fuMessage: '确认删除影像「' + fuItem.fu_title + '」？该操作不可恢复。',
      fuConfirmText: '删除',
      fuDanger: true
    });
    if (!fuConfirmed) {
      return;
    }

    try {
      await fu_admin_request('/api/admin/images/' + fuId, { method: 'DELETE' });
      fu_toast('影像删除成功', 'success');
      if (fuState.fuPage > 1 && Object.keys(fuRowMap).length === 1) {
        fuState.fuPage -= 1;
      }
      fu_load_list();
    } catch (fuErr) {
      console.error('[影像管理] 删除失败', fuErr);
      fu_toast(fuErr.message || '删除失败，请稍后重试', 'error');
    }
  }

  async function fu_init(fuUser) {
    console.log('[影像管理] 当前管理员', fuUser);
    fu_cache_els();
    fu_bind_events();
    fu_admin_fill_image_select(fuEls.imagePick, fuEls.image, '');
    fu_admin_bind_image_picker(fuEls.imagePick, fuEls.image);
    await fu_load_categories();
    fu_load_list();
  }

  document.addEventListener('DOMContentLoaded', function () {
    fu_admin_boot({ fuActive: 'images', fuTitle: '影像管理', fuReady: fu_init });
  });

})(window);
