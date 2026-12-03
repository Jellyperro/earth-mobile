/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * AI 影像解读控制器：优先调用大模型，未配置或失败时回退本地模板
 */
const fuImageModel = require('../models/fu_image_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_positive_int } = require('../utils/fu_validate');

/**
 * 本地模板解读，保证 120-200 字
 * @param {object} fuImage
 * @returns {string}
 */
function fu_build_local_summary(fuImage) {
  let fuDesc = String(fuImage.fu_description || '').replace(/\s+/g, '');
  if (fuDesc.length > 60) {
    fuDesc = `${fuDesc.slice(0, 60)}……`;
  }

  const fuParts = [];
  fuParts.push(`《${fuImage.fu_title}》由${fuImage.fu_satellite || '对地观测卫星'}拍摄`);
  if (fuImage.fu_location) {
    fuParts.push(`，覆盖${fuImage.fu_location}`);
  }
  if (fuImage.fu_captured_at) {
    fuParts.push(`，成像日期为${fuImage.fu_captured_at}`);
  }
  fuParts.push(`，属于「${fuImage.fu_category_name || '对地观测'}」主题。`);
  if (fuDesc) {
    fuParts.push(`${fuDesc}${/[。！？；…]$/.test(fuDesc) ? '' : '。'}`);
  }
  fuParts.push('观看时可先把握整体纹理与色彩分区，再结合卫星轨道、成像波段和季节背景，理解其中的地表过程与人类活动影响。');

  let fuText = fuParts.join('');
  if (fuText.length < 120) {
    fuText += '这类影像常用于气候监测、灾害评估与生态研究，长期序列能帮助我们发现缓慢却重要的变化。';
  }
  if (fuText.length > 200) {
    fuText = `${fuText.slice(0, 199)}……`;
  }
  return fuText;
}

/**
 * 构造大模型提示词
 * @param {object} fuImage
 * @returns {string}
 */
function fu_build_prompt(fuImage) {
  const fuLines = [
    '你是一名卫星对地观测科普编辑。请根据下列影像信息，用 120-200 字中文写一段通俗易懂的科普解读。',
    '要求：不要使用 Markdown，不要分点罗列，不要出现英文长句，直接输出正文。',
    `标题：${fuImage.fu_title}`,
    `卫星：${fuImage.fu_satellite || '未知'}`,
    `地点：${fuImage.fu_location || '未知'}`,
    `拍摄日期：${fuImage.fu_captured_at || '未知'}`,
    `分类：${fuImage.fu_category_name || '对地观测'}`,
    `影像描述：${fuImage.fu_description || '暂无'}`
  ];
  return fuLines.join('\n');
}

/**
 * 调用 OpenAI 兼容接口生成解读
 * @param {object} fuImage
 * @returns {Promise<string>}
 */
async function fu_call_llm(fuImage) {
  const fuBaseUrl = (process.env.LLM_BASE_URL || '').trim().replace(/\/+$/, '') || 'https://api.openai.com/v1';
  const fuModel = (process.env.LLM_MODEL || '').trim() || 'gpt-4o-mini';
  const fuApiKey = (process.env.LLM_API_KEY || '').trim();

  const fuController = new AbortController();
  const fuTimer = setTimeout(() => fuController.abort(), 8000);

  try {
    const fuResponse = await fetch(`${fuBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${fuApiKey}`
      },
      body: JSON.stringify({
        model: fuModel,
        messages: [
          { role: 'system', content: '你是严谨、通俗的卫星对地观测科普编辑。' },
          { role: 'user', content: fu_build_prompt(fuImage) }
        ],
        temperature: 0.7
      }),
      signal: fuController.signal
    });

    if (!fuResponse.ok) {
      throw new Error(`大模型接口返回状态码 ${fuResponse.status}`);
    }
    const fuJson = await fuResponse.json();
    const fuContent = fuJson && fuJson.choices && fuJson.choices[0]
      && fuJson.choices[0].message && fuJson.choices[0].message.content;
    const fuSummary = typeof fuContent === 'string' ? fuContent.trim() : '';
    if (!fuSummary) {
      throw new Error('大模型返回内容为空');
    }
    return fuSummary;
  } finally {
    clearTimeout(fuTimer);
  }
}

/**
 * POST /api/ai/interpret 生成影像解读
 */
async function fu_interpret(fuReq, fuRes) {
  try {
    const fuBody = fuReq.body || {};
    const fuImageId = fu_positive_int(fuBody.imageId);
    if (!fuImageId) {
      return fu_fail(fuRes, '请选择要解读的影像', 400);
    }

    const fuImage = await fuImageModel.fu_find_with_category(fuImageId);
    if (!fuImage) {
      return fu_fail(fuRes, '未找到该影像', 404);
    }

    if ((process.env.LLM_API_KEY || '').trim()) {
      try {
        const fuSummary = await fu_call_llm(fuImage);
        await fuImageModel.fu_update_ai_summary(fuImageId, fuSummary);
        return fu_ok(fuRes, { fu_summary: fuSummary, fu_mode: 'llm' }, '解读生成成功');
      } catch (fuLlmErr) {
        console.error('[大模型解读失败，改用本地模板]', fuLlmErr && fuLlmErr.message ? fuLlmErr.message : fuLlmErr);
      }
    }

    const fuLocalSummary = fu_build_local_summary(fuImage);
    await fuImageModel.fu_update_ai_summary(fuImageId, fuLocalSummary);
    fu_ok(fuRes, { fu_summary: fuLocalSummary, fu_mode: 'local' }, '解读生成成功');
  } catch (fuErr) {
    console.error('[生成影像解读失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = { fu_interpret };
