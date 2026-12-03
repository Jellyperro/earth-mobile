/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端故事管理脚本：列表筛选与分页、新增、编辑、删除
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
    fuEls.searchForm = document.getElementById('fu_stories_search_form');
    fuEls.keyword = document.getElementById('fu_stories_keyword');
    fuEls.category = document.getElementById('fu_stories_category');
    fuEls.addBtn = document.getElementById('fu_stories_add');
    fuEls.meta = document.getElementById('fu_stories_meta');
    fuEls.tbody = document.getElementById('fu_stories_tbody');
    fuEls.pagination = document.getElementById('fu_stories_pagination');

    fuEls.modalTitle = document.getElementById('fu_story_modal_title');
    fuEls.form = document.getElementById('fu_story_form');
    fuEls.formError = document.getElementById('fu_story_form_error');
    fuEls.submit = document.getElementById('fu_story_submit');
    fuEls.title = document.getElementById('fu_story_title');
    fuEls.categoryField = document.getElementById('fu_story_category');
    fuEls.summary = document.getElementById('fu_story_summary');
    fuEls.content = document.getElementById('fu_story_content');
    fuEls.coverPick = document.getElementById('fu_story_cover_pick');
    fuEls.cover = document.getElementById('fu_story_cover');
    fuEls.published = document.getElementById('fu_story_published');
    fuEls.status = document.getElementById('fu_story_status');
  }

  function fu_now_local() {
    var fuNow = new Date();
    var fuMonth = String(fuNow.getMonth() + 1).padStart(2, '0');
    var fuDay = String(fuNow.getDate()).padStart(2, '0');
    var fuHour = String(fuNow.getHours()).padStart(2, '0');
    var fuMinute = String(fuNow.getMinutes()).padStart(2, '0');
    return fuNow.getFullYear() + '-' + fuMonth + '-' + fuDay + 'T' + fuHour + ':' + fuMinute;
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
    fu_admin_bind_modal('fu_story_modal');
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
      console.error('[故事管理] 分类加载失败', fuErr);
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
    fuEls.tbody.innerHTML = fu_admin_loading_row(7, '正在加载故事');
    fuEls.pagination.innerHTML = '';
    fuEls.meta.textContent = '正在加载故事列表…';

    try {
      var fuData = await fu_admin_request('/api/admin/stories?' + fu_build_query());
      console.log('[故事管理] 列表接口返回', fuData);

      fuState.fuTotal = Number(fuData.fu_total) || 0;
      fuState.fuPage = Number(fuData.fu_page) || fuState.fuPage;
      var fuList = fuData.fu_list || [];

      fuRowMap = {};
      fuList.forEach(function (fuItem) {
        fuRowMap[fuItem.fu_id] = fuItem;
      });

      fu_render_rows(fuList);
      fuEls.meta.innerHTML = '共 <strong>' + fu_format_number(fuState.fuTotal) + '</strong> 篇故事' +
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
      console.error('[故事管理] 列表加载失败', fuErr);
      fuEls.tbody.innerHTML = fu_admin_error_row(7, '故事列表加载失败：' + (fuErr.message || '请稍后重试'));
      fuEls.meta.textContent = '故事列表加载失败';
      fu_toast(fuErr.message || '故事列表加载失败', 'error');
    }
  }

  function fu_render_rows(fuList) {
    if (!fuList.length) {
      fuEls.tbody.innerHTML = fu_admin_empty_row(7, '没有符合条件的故事');
      return;
    }
    fuEls.tbody.innerHTML = fuList.map(function (fuItem) {
      return '<tr>' +
        '<td><strong>' + fu_escape(fuItem.fu_title) + '</strong></td>' +
        '<td>' + fu_escape(fuItem.fu_category_name || '—') + '</td>' +
        '<td>' + fu_escape(fuItem.fu_author_name || '—') + '</td>' +
        '<td>' + fu_admin_datetime(fuItem.fu_published_at) + '</td>' +
        '<td>' + fu_format_number(fuItem.fu_view_count) + '</td>' +
        '<td>' + fu_admin_publish_badge(fuItem.fu_status) + '</td>' +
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
    fuEls.modalTitle.textContent = '新增故事';
    fuEls.status.value = '1';
    fuEls.published.value = fu_now_local();
    fu_admin_set_image_picker(fuEls.coverPick, fuEls.cover, '');
    fu_admin_open_modal('fu_story_modal');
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
    fuEls.modalTitle.textContent = '编辑故事';
    fuEls.title.value = fuItem.fu_title || '';
    fuEls.categoryField.value = String(fuItem.fu_category_id || '');
    fuEls.summary.value = fuItem.fu_summary || '';
    fuEls.content.value = fuItem.fu_content || '';
    fuEls.published.value = fu_admin_to_datetime_local(fuItem.fu_published_at);
    fuEls.status.value = String(Number(fuItem.fu_status) === 0 ? 0 : 1);
    fu_admin_set_image_picker(fuEls.coverPick, fuEls.cover, fuItem.fu_cover || '');
    fu_admin_open_modal('fu_story_modal');
  }

  function fu_validate_form() {
    var fuValid = true;
    var fuTitle = fuEls.title.value.trim();
    var fuCategoryId = fuEls.categoryField.value;
    var fuSummary = fuEls.summary.value.trim();
    var fuCover = fuEls.cover.value.trim();

    if (!fuTitle) {
      fu_admin_mark_field(fuEls.title, '请输入故事标题');
      fuValid = false;
    } else if (fuTitle.length > 100) {
      fu_admin_mark_field(fuEls.title, '故事标题不能超过 100 个字符');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.title, '');
    }

    if (!fuCategoryId) {
      fu_admin_mark_field(fuEls.categoryField, '请选择故事分类');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.categoryField, '');
    }

    if (fuSummary.length > 255) {
      fu_admin_mark_field(fuEls.summary, '故事摘要不能超过 255 个字符');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.summary, '');
    }

    if (fuCover.length > 255) {
      fu_admin_mark_field(fuEls.cover, '封面图地址不能超过 255 个字符');
      fuValid = false;
    } else {
      fu_admin_mark_field(fuEls.cover, '');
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
      summary: fuEls.summary.value.trim(),
      content: fuEls.content.value,
      cover: fuEls.cover.value.trim(),
      status: Number(fuEls.status.value)
    };
    if (fuEls.published.value) {
      fuPayload.publishedAt = fuEls.published.value;
    }

    fuEls.submit.disabled = true;
    fuEls.submit.textContent = '保存中…';

    try {
      if (fuEditingId) {
        await fu_admin_request('/api/admin/stories/' + fuEditingId, {
          method: 'PUT',
          body: JSON.stringify(fuPayload)
        });
        fu_toast('故事修改成功', 'success');
      } else {
        await fu_admin_request('/api/admin/stories', {
          method: 'POST',
          body: JSON.stringify(fuPayload)
        });
        fu_toast('故事新增成功', 'success');
        fuState.fuPage = 1;
      }
      fu_admin_close_modal('fu_story_modal');
      fu_load_list();
    } catch (fuErr) {
      console.error('[故事管理] 保存失败', fuErr);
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
      fuTitle: '删除故事',
      fuMessage: '确认删除故事「' + fuItem.fu_title + '」？该操作不可恢复。',
      fuConfirmText: '删除',
      fuDanger: true
    });
    if (!fuConfirmed) {
      return;
    }

    try {
      await fu_admin_request('/api/admin/stories/' + fuId, { method: 'DELETE' });
      fu_toast('故事删除成功', 'success');
      if (fuState.fuPage > 1 && Object.keys(fuRowMap).length === 1) {
        fuState.fuPage -= 1;
      }
      fu_load_list();
    } catch (fuErr) {
      console.error('[故事管理] 删除失败', fuErr);
      fu_toast(fuErr.message || '删除失败，请稍后重试', 'error');
    }
  }

  async function fu_init(fuUser) {
    console.log('[故事管理] 当前管理员', fuUser);
    fu_cache_els();
    fu_bind_events();
    fu_admin_fill_image_select(fuEls.coverPick, fuEls.cover, '');
    fu_admin_bind_image_picker(fuEls.coverPick, fuEls.cover);
    await fu_load_categories();
    fu_load_list();
  }

  document.addEventListener('DOMContentLoaded', function () {
    fu_admin_boot({ fuActive: 'stories', fuTitle: '故事管理', fuReady: fu_init });
  });

})(window);
