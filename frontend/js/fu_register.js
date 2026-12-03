/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 注册页脚本：逐项表单校验、注册提交与自动登录
 */

(function (fuWindow) {
  'use strict';

  var fuUsernameReg = /^[A-Za-z0-9_]{3,20}$/;
  var fuEmailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  var fuForm = null;
  var fuSubmit = null;
  var fuFormError = null;

  var fuFields = {};

  /* ---------- 提示 ---------- */
  function fu_show_field_error(fuName, fuMessage) {
    var fuField = fuFields[fuName];
    if (!fuField) {
      return;
    }
    if (fuField.error) {
      fuField.error.textContent = fuMessage || '';
    }
    if (fuField.input) {
      fuField.input.classList.toggle('fu_input_error', !!fuMessage);
    }
  }

  /* ---------- 校验 ---------- */
  function fu_validate() {
    var fuUsernameValue = fuFields.username.input.value.trim();
    var fuNicknameValue = fuFields.nickname.input.value.trim();
    var fuEmailValue = fuFields.email.input.value.trim();
    var fuPasswordValue = fuFields.password.input.value;
    var fuConfirmValue = fuFields.confirm.input.value;
    var fuTermsChecked = fuFields.terms.input.checked;
    var fuFirstInvalid = null;

    if (!fuUsernameValue) {
      fu_show_field_error('username', '请输入用户名');
      fuFirstInvalid = fuFirstInvalid || fuFields.username.input;
    } else if (!fuUsernameReg.test(fuUsernameValue)) {
      fu_show_field_error('username', '用户名需为 3-20 位字母、数字或下划线');
      fuFirstInvalid = fuFirstInvalid || fuFields.username.input;
    } else {
      fu_show_field_error('username', '');
    }

    if (!fuNicknameValue) {
      fu_show_field_error('nickname', '请输入昵称');
      fuFirstInvalid = fuFirstInvalid || fuFields.nickname.input;
    } else if (fuNicknameValue.length > 20) {
      fu_show_field_error('nickname', '昵称不能超过 20 个字符');
      fuFirstInvalid = fuFirstInvalid || fuFields.nickname.input;
    } else {
      fu_show_field_error('nickname', '');
    }

    if (fuEmailValue && (!fuEmailReg.test(fuEmailValue) || fuEmailValue.length > 64)) {
      fu_show_field_error('email', '邮箱格式不正确（例如 name@example.com）');
      fuFirstInvalid = fuFirstInvalid || fuFields.email.input;
    } else {
      fu_show_field_error('email', '');
    }

    if (!fuPasswordValue) {
      fu_show_field_error('password', '请输入密码');
      fuFirstInvalid = fuFirstInvalid || fuFields.password.input;
    } else if (fuPasswordValue.length < 6) {
      fu_show_field_error('password', '密码长度不能少于 6 位');
      fuFirstInvalid = fuFirstInvalid || fuFields.password.input;
    } else {
      fu_show_field_error('password', '');
    }

    if (!fuConfirmValue) {
      fu_show_field_error('confirm', '请再次输入密码');
      fuFirstInvalid = fuFirstInvalid || fuFields.confirm.input;
    } else if (fuConfirmValue !== fuPasswordValue) {
      fu_show_field_error('confirm', '两次输入的密码不一致');
      fuFirstInvalid = fuFirstInvalid || fuFields.confirm.input;
    } else {
      fu_show_field_error('confirm', '');
    }

    if (!fuTermsChecked) {
      fu_show_field_error('terms', '请先勾选同意服务条款');
      fuFirstInvalid = fuFirstInvalid || fuFields.terms.input;
    } else {
      fu_show_field_error('terms', '');
    }

    if (fuFirstInvalid) {
      fuFirstInvalid.focus();
      return false;
    }
    return true;
  }

  /* ---------- 提交 ---------- */
  async function fu_submit_handler(fuEvent) {
    fuEvent.preventDefault();
    fuFormError.textContent = '';

    if (!fu_validate()) {
      return;
    }

    fuSubmit.disabled = true;
    fuSubmit.textContent = '注册中…';

    try {
      var fuData = await fu_request('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          username: fuFields.username.input.value.trim(),
          nickname: fuFields.nickname.input.value.trim(),
          email: fuFields.email.input.value.trim(),
          password: fuFields.password.input.value
        }),
        fu_no_redirect: true
      });

      console.log('[注册] 成功', fuData.fu_user);

      if (fuData && fuData.fu_token) {
        fu_set_token(fuData.fu_token, fuData.fu_user);
        fu_toast('注册成功，已自动登录', 'success');
        fuWindow.setTimeout(function () {
          fuWindow.location.href = 'index.html';
        }, 500);
      } else {
        fu_toast('注册成功，请登录', 'success');
        fuWindow.setTimeout(function () {
          fuWindow.location.href = 'login.html';
        }, 500);
      }
    } catch (fuErr) {
      console.error('[注册] 失败', fuErr);
      fuFormError.textContent = fuErr.message || '注册失败，请稍后重试';
      fu_toast(fuErr.message || '注册失败，请稍后重试', 'error');
      fuSubmit.disabled = false;
      fuSubmit.textContent = '注册';
    }
  }

  /* ---------- 初始化 ---------- */
  function fu_init() {
    fu_render_header('');
    fu_render_footer();
    fu_bind_scroll();

    fuForm = document.getElementById('fu_register_form');
    fuSubmit = document.getElementById('fu_register_submit');
    fuFormError = document.getElementById('fu_register_error');

    fuFields = {
      username: {
        input: document.getElementById('fu_reg_username'),
        error: document.getElementById('fu_reg_username_error')
      },
      nickname: {
        input: document.getElementById('fu_reg_nickname'),
        error: document.getElementById('fu_reg_nickname_error')
      },
      email: {
        input: document.getElementById('fu_reg_email'),
        error: document.getElementById('fu_reg_email_error')
      },
      password: {
        input: document.getElementById('fu_reg_password'),
        error: document.getElementById('fu_reg_password_error')
      },
      confirm: {
        input: document.getElementById('fu_reg_confirm'),
        error: document.getElementById('fu_reg_confirm_error')
      },
      terms: {
        input: document.getElementById('fu_reg_terms'),
        error: document.getElementById('fu_reg_terms_error')
      }
    };

    if (!fuForm) {
      return;
    }

    fuForm.addEventListener('submit', fu_submit_handler);

    Object.keys(fuFields).forEach(function (fuName) {
      var fuField = fuFields[fuName];
      var fuEventName = fuField.input.type === 'checkbox' ? 'change' : 'input';
      fuField.input.addEventListener(fuEventName, function () {
        fu_show_field_error(fuName, '');
        fuFormError.textContent = '';
      });
    });
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
