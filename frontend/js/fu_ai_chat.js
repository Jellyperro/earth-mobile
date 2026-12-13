/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-12 | 大模型：DeepSeek-V4.1-Flash
 * AI 问答页脚本：消息气泡渲染、多轮上下文、打字指示、本地历史与清空确认
 */

(function (fuWindow) {
  'use strict';

  var fuHistoryKey = 'fu_ai_history';
  var fuMaxHistory = 20;
  var fuMaxContent = 1000;
  var fuMessages = [];
  var fuSending = false;

  var fuRecommendQuestions = [
    '什么是藻华？它为什么会出现在卫星图上？',
    '冰川退缩在影像上是什么样子？',
    '野火烟雾如何影响大气？',
    '本站的影像可以按什么分类浏览？'
  ];

  var fuStream = null;
  var fuForm = null;
  var fuInput = null;
  var fuSendBtn = null;
  var fuCount = null;
  var fuClearBtn = null;
  var fuConfirmBar = null;

  /* ---------- 本地历史 ---------- */
  function fu_load_history() {
    try {
      var fuRaw = fuWindow.localStorage.getItem(fuHistoryKey);
      if (!fuRaw) {
        return [];
      }
      var fuParsed = JSON.parse(fuRaw);
      if (!Array.isArray(fuParsed)) {
        return [];
      }
      var fuList = [];
      fuParsed.forEach(function (fuItem) {
        if (!fuItem) {
          return;
        }
        var fuRole = fuItem.role === 'assistant' ? 'assistant' : (fuItem.role === 'user' ? 'user' : '');
        var fuContent = typeof fuItem.content === 'string' ? fuItem.content.trim() : '';
        if (fuRole && fuContent) {
          fuList.push({ role: fuRole, content: fuContent });
        }
      });
      return fuList.slice(-fuMaxHistory);
    } catch (fuErr) {
      console.error('[AI 问答] 读取本地历史失败', fuErr);
      return [];
    }
  }

  function fu_save_history() {
    try {
      if (!fuMessages.length) {
        fuWindow.localStorage.removeItem(fuHistoryKey);
        return;
      }
      fuWindow.localStorage.setItem(fuHistoryKey, JSON.stringify(fuMessages.slice(-fuMaxHistory)));
    } catch (fuErr) {
      console.error('[AI 问答] 保存本地历史失败', fuErr);
    }
  }

  /* ---------- 渲染 ---------- */
  function fu_paragraph_html(fuContent) {
    var fuLines = String(fuContent || '').split('\n');
    var fuHtml = '';
    fuLines.forEach(function (fuLine) {
      var fuText = fuLine.trim();
      if (fuText) {
        fuHtml += '<p>' + fu_escape(fuText) + '</p>';
      }
    });
    return fuHtml || '<p></p>';
  }

  function fu_bubble_html(fuItem) {
    var fuIsUser = fuItem.role === 'user';
    return '<div class="fu_chat_row ' + (fuIsUser ? 'fu_chat_row_user' : 'fu_chat_row_ai') + '">' +
        (fuIsUser ? '' : '<span class="fu_chat_avatar" aria-hidden="true">' + fu_icon('earth') + '</span>') +
        '<div class="fu_chat_bubble ' + (fuIsUser ? 'fu_chat_bubble_user' : 'fu_chat_bubble_ai') + '">' +
          fu_paragraph_html(fuItem.content) +
        '</div>' +
      '</div>';
  }

  function fu_empty_html() {
    var fuChips = fuRecommendQuestions.map(function (fuQuestion) {
      return '<button class="fu_chat_chip" type="button" data-fu-chip="' + fu_escape(fuQuestion) + '">' +
        fu_escape(fuQuestion) + '</button>';
    }).join('');

    return '<div class="fu_chat_empty">' +
        '<span class="fu_chat_empty_icon" aria-hidden="true">' + fu_icon('earth') + '</span>' +
        '<h3>从一个问题开始</h3>' +
        '<p>助手只回答与地球观测、卫星影像和自然地理相关的问题，回答控制在 300 字以内。</p>' +
        '<div class="fu_chat_chips">' + fuChips + '</div>' +
      '</div>';
  }

  function fu_typing_html() {
    return '<div class="fu_chat_row fu_chat_row_ai">' +
        '<span class="fu_chat_avatar" aria-hidden="true">' + fu_icon('earth') + '</span>' +
        '<div class="fu_chat_bubble fu_chat_bubble_ai fu_chat_bubble_typing">' +
          '<span class="fu_chat_typing" aria-label="助手正在思考"><i></i><i></i><i></i></span>' +
        '</div>' +
      '</div>';
  }

  function fu_render_stream() {
    if (!fuStream) {
      return;
    }
    var fuHtml = '';
    if (!fuMessages.length) {
      fuHtml += fu_empty_html();
    } else {
      fuHtml += fuMessages.map(fu_bubble_html).join('');
    }
    if (fuSending) {
      fuHtml += fu_typing_html();
    }
    fuStream.innerHTML = fuHtml;
  }

  function fu_scroll_bottom() {
    if (!fuStream) {
      return;
    }
    fuStream.scrollTop = fuStream.scrollHeight;
  }

  function fu_update_count() {
    if (fuCount && fuInput) {
      fuCount.textContent = fuInput.value.trim().length + ' / ' + fuMaxContent;
    }
  }

  function fu_set_sending(fuFlag) {
    fuSending = fuFlag;
    if (fuSendBtn) {
      fuSendBtn.disabled = fuFlag;
      fuSendBtn.textContent = fuFlag ? '思考中…' : '发送';
    }
  }

  /* ---------- 发送 ---------- */
  async function fu_send(fuRawText) {
    if (fuSending) {
      return;
    }
    var fuText = String(fuRawText || '').trim();
    if (!fuText) {
      fu_toast('请先输入你的问题', 'info');
      if (fuInput) {
        fuInput.focus();
      }
      return;
    }
    if (fuText.length > fuMaxContent) {
      fu_toast('单个问题不能超过 ' + fuMaxContent + ' 字', 'error');
      return;
    }

    fuMessages.push({ role: 'user', content: fuText });
    fuMessages = fuMessages.slice(-fuMaxHistory);
    if (fuInput) {
      fuInput.value = '';
    }
    fu_update_count();
    fu_set_sending(true);
    fu_render_stream();
    fu_scroll_bottom();

    var fuPayload = {
      messages: fuMessages.map(function (fuItem) {
        return { role: fuItem.role, content: fuItem.content };
      })
    };
    console.log('[AI 问答] 发送请求', fuPayload);

    try {
      var fuData = await fu_request('/api/ai/chat', {
        method: 'POST',
        body: JSON.stringify(fuPayload)
      });
      console.log('[AI 问答] 收到响应', fuData);

      var fuAnswer = fuData && fuData.fu_answer ? String(fuData.fu_answer).trim() : '';
      if (!fuAnswer) {
        fuAnswer = '暂时没有获得回答，请换个问法再试一次。';
      }
      fuMessages.push({ role: 'assistant', content: fuAnswer });
      fuMessages = fuMessages.slice(-fuMaxHistory);
      if (fuData && fuData.fu_mode === 'local') {
        fu_toast('当前为本地知识库模式', 'info');
      }
    } catch (fuErr) {
      console.error('[AI 问答] 请求失败', fuErr);
      fuMessages.pop();
      if (fuInput) {
        fuInput.value = fuText;
        fu_update_count();
      }
      fu_toast(fuErr.message || '问答请求失败，请稍后重试', 'error');
    } finally {
      fu_set_sending(false);
      fu_save_history();
      fu_render_stream();
      fu_scroll_bottom();
      if (fuInput) {
        fuInput.focus();
      }
    }
  }

  /* ---------- 清空确认 ---------- */
  function fu_toggle_confirm(fuShow) {
    if (fuConfirmBar) {
      fuConfirmBar.classList.toggle('fu_hidden', !fuShow);
    }
  }

  function fu_clear_history() {
    fuMessages = [];
    fu_save_history();
    fu_render_stream();
    fu_toggle_confirm(false);
    fu_toast('对话已清空', 'success');
    if (fuInput) {
      fuInput.focus();
    }
  }

  /* ---------- 初始化 ---------- */
  function fu_init() {
    fu_render_header('ai');
    fu_render_footer();
    fu_bind_scroll();

    fuStream = document.getElementById('fu_chat_stream');
    fuForm = document.getElementById('fu_chat_form');
    fuInput = document.getElementById('fu_chat_input');
    fuSendBtn = document.getElementById('fu_chat_send');
    fuCount = document.getElementById('fu_chat_count');
    fuClearBtn = document.getElementById('fu_chat_clear');
    fuConfirmBar = document.getElementById('fu_chat_confirm');

    fuMessages = fu_load_history();
    fu_render_stream();
    fu_update_count();
    fu_scroll_bottom();

    // 支持通过 ai.html?q=问题 直接发起提问（便于分享与演示）
    var fuQuery = '';
    try {
      fuQuery = new URLSearchParams(window.location.search).get('q') || '';
    } catch (fuErr) {
      console.error('[AI 问答] 解析 q 参数失败', fuErr);
    }
    if (fuQuery && fuInput) {
      fuInput.value = fuQuery;
      fu_update_count();
      fu_send(fuQuery);
    }

    if (fuForm) {
      fuForm.addEventListener('submit', function (fuEvent) {
        fuEvent.preventDefault();
        fu_send(fuInput ? fuInput.value : '');
      });
    }

    if (fuInput) {
      fuInput.addEventListener('keydown', function (fuEvent) {
        if (fuEvent.key === 'Enter' && !fuEvent.shiftKey && !fuEvent.isComposing) {
          fuEvent.preventDefault();
          fu_send(fuInput.value);
        }
      });
      fuInput.addEventListener('input', fu_update_count);
    }

    if (fuStream) {
      fuStream.addEventListener('click', function (fuEvent) {
        var fuChip = fuEvent.target.closest('[data-fu-chip]');
        if (!fuChip) {
          return;
        }
        fu_send(fuChip.getAttribute('data-fu-chip'));
      });
    }

    if (fuClearBtn) {
      fuClearBtn.addEventListener('click', function () {
        if (!fuMessages.length && !fuSending) {
          fu_toast('当前还没有对话内容', 'info');
          return;
        }
        fu_toggle_confirm(true);
      });
    }

    var fuConfirmYes = document.getElementById('fu_chat_confirm_yes');
    if (fuConfirmYes) {
      fuConfirmYes.addEventListener('click', fu_clear_history);
    }

    var fuConfirmNo = document.getElementById('fu_chat_confirm_no');
    if (fuConfirmNo) {
      fuConfirmNo.addEventListener('click', function () {
        fu_toggle_confirm(false);
      });
    }
  }

  document.addEventListener('DOMContentLoaded', fu_init);

})(window);
