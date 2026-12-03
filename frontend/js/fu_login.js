/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 登录页脚本：表单校验、密码显示切换、登录提交与站内回跳
 */

(function (fuWindow) {
  'use strict';

  var fuUsernameReg = /^[A-Za-z0-9_]{3,20}$/;

  var fuForm = null;
  var fuUsername = null;
  var fuPassword = null;
  var fuPasswordToggle = null;
  var fuSubmit = null;
  var fuUsernameError = null;
  var fuPasswordError = null;
  var fuFormError = null;

  /* ---------- 提示 ---------- */
  function fu_show_field_error(fuInput, fuErrorEl, fuMessage) {
    if (fuErrorEl) {
      fuErrorEl.textContent = fuMessage || '';
    }
    if (fuInput) {
      fuInput.classList.toggle('fu_input_error', !!fuMessage);
    }
  }

  /* ---------- 回跳地址：只允许站内相对地址 ---------- */
  function fu_safe_redirect(fuRaw) {
    var fuTarget = (fuRaw || '').trim();
    if (!fuTarget) {
      return 'index.html';
    }
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(fuTarget)) {
      return 'index.html';
    }
    if (fuTarget.indexOf('//') === 0 || fuTarget.indexOf('\\') !== -1 || fuTarget.indexOf('..') !== -1) {
      return 'index.html';
    }
    if (/^login\.html/i.test(fuTarget)) {
      return 'index.html';
    }
    return fuTarget;
  }

  /* ---------- 校验 ---------- */
  function fu_validate() {
    var fuUsernameValue = fuUsername.value.trim();
    var fuPasswordValue = fuPassword.value;
    var fuFirstInvalid = null;

    if (!fuUsernameValue) {
      fu_show_field_error(fuUsername, fuUsernameError, '请输入用户名');
      fuFirstInvalid = fuFirstInvalid || fuUsername;
    } else if (!fuUsernameReg.test(fuUsernameValue)) {
      fu_show_field_error(fuUsername, fuUsernameError, '用户名需为 3-20 位字母、数字或下划线');
      fuFirstInvalid = fuFirstInvalid || fuUsername;
    } else {
      fu_show_field_error(fuUsername, fuUsernameError, '');
    }

    if (!fuPasswordValue) {
      fu_show_field_error(fuPassword, fuPasswordError, '请输入密码');
      fuFirstInvalid = fuFirstInvalid || fuPassword;
    } else if (fuPasswordValue.length < 6) {
      fu_show_field_error(fuPassword, fuPasswordError, '密码长度不能少于 6 位');
      fuFirstInvalid = fuFirstInvalid || fuPassword;
    } else {
      fu_show_field_error(fuPassword, fuPasswordError, '');
    }

    if (fuFirstInvalid) {
      fuFirstInvalid.focus();
      return false;
    }
    return true;
  }

  /* ---------- 密码显示切换 ---------- */
  function fu_toggle_password() {
    var fuVisible = fuPassword.type === 'password';
    fuPassword.type = fuVisible ? 'text' : 'password';
    fuPasswordToggle.textContent = fuVisible ? '隐藏' : '显示';
    fuPasswordToggle.setAttribute('aria-pressed', fuVisible ? 'true' : 'false');
    fuPasswordToggle.setAttribute('aria-label', fuVisible ? '隐藏密码' : '显示密码');
  }

  /* ---------- 提交 ---------- */
  async function fu_submit_handler(fuEvent) {
    fuEvent.preventDefault();
    fuFormError.textContent = '';

    if (!fu_validate()) {
      return;
    }

    var fuRedirect = fu_safe_redirect(fu_get_query('redirect'));
    fuSubmit.disabled = true;
    fuSubmit.textContent = '登录中…';

    try {
      var fuData = await fu_request('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          username: fuUsername.value.trim(),
          password: fuPassword.value
        }),
        fu_no_redirect: true
      });

      console.log('[登录] 成功', fuData.fu_user);
      fu_set_token(fuData.fu_token, fuData.fu_user);
      fu_toast('登录成功，正在进入…', 'success');
      fuWindow.setTimeout(function () {
        fuWindow.location.href = fuRedirect;
      }, 420);
    } catch (fuErr) {
      console.error('[登录] 失败', fuErr);
      fuFormError.textContent = fuErr.message || '登录失败，请稍后重试';
      fu_toast(fuErr.message || '登录失败，请稍后重试', 'error');
      fuSubmit.disabled = false;
      fuSubmit.textContent = '登录';
    }
  }

  /* ---------- 初始化 ---------- */
  function fu_init() {
    fu_render_header('');
    fu_render_footer();
    fu_bind_scroll();

    fuForm = document.getElementById('fu_login_form');
    fuUsername = document.getElementById('fu_login_username');
    fuPassword = document.getElementById('fu_login_password');
    fuPasswordToggle = document.getElementById('fu_login_pwd_toggle');
    fuSubmit = document.getElementById('fu_login_submit');
    fuUsernameError = document.getElementById('fu_login_username_error');
    fuPasswordError = document.getElementById('fu_login_password_error');
    fuFormError = document.getElementById('fu_login_error');

    if (!fuForm) {
      return;
    }

    fuForm.addEventListener('submit', fu_submit_handler);
    fuPasswordToggle.addEventListener('click', fu_toggle_password);

    fuUsername.addEventListener('input', function () {
      fu_show_field_error(fuUsername, fuUsernameError, '');
      fuFormError.textContent = '';
    });
    fuPassword.addEventListener('input', function () {
      fu_show_field_error(fuPassword, fuPasswordError, '');
      fuFormError.textContent = '';
    });
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
