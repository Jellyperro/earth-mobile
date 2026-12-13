/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-12 | 大模型：DeepSeek-V4.1-Flash
 * AI 控制器：影像解读（/api/ai/interpret）+ 对话式问答（/api/ai/chat）
 * 问答接口优先调用大模型，未配置密钥、超时或失败时回退本地知识库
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

/* ---------- 对话式 AI 问答 ---------- */

const FU_CHAT_MAX_COUNT = 20;
const FU_CHAT_MAX_CONTENT = 1000;
const FU_CHAT_MAX_TOTAL = 6000;
const FU_CHAT_RATE_LIMIT = 15;
const FU_CHAT_RATE_WINDOW = 60 * 1000;
const FU_CHAT_TIMEOUT = 15000;

// 简单限流：IP -> { fu_start, fu_count }
const fu_chat_rate_map = new Map();

const FU_CHAT_SYSTEM_PROMPT = [
  '你是「地球观测站」（TERRA OBSERVATORY）的中文科普助手。',
  '你只回答与地球观测、卫星影像、遥感、自然地理以及本站内容相关的问题。',
  '回答控制在 300 字以内，语言通俗易懂，不要使用 Markdown 标题、表格或代码块，直接输出正文。',
  '遇到与主题无关的问题，礼貌说明你的范围，并把话题引导回本站的影像库、地球故事与站点功能。',
  '不得编造站外数据；不确定时明确说明不确定，并建议参考公开对地观测机构发布的资料。'
].join('');

// 本地知识库兜底答案
const FU_CHAT_LOCAL_KB = [
  {
    fuKeywords: ['藻华', '赤潮', '水华'],
    fuAnswer: '藻华是水体中浮游藻类在短时间内大量繁殖的现象。卫星影像上常表现为海面或湖面成片、边界较模糊的绿色、蓝绿色甚至褐红色条带，与周围深蓝色的水体形成强烈对比。富营养化、充足日照与缓慢水流是常见诱因，遥感通过可见光与近红外波段记录的水色差异来追踪它的范围与消退过程。可以先在「海洋与水体」分类里对照几幅影像，再读相关故事了解监测方法。'
  },
  {
    fuKeywords: ['冰川', '冰盖', '海冰', '极地'],
    fuAnswer: '冰川退缩在影像上最直观的表现是白色冰体边缘逐年后退，露出下方深色的岩石或冰碛物，同时末端可能出现新的融水湖泊。比较同一地点不同年份的影像，看冰舌长度与冰面裂隙密度，就能感受到变化的方向。站内「冰川与极地」分类里的影像标注了拍摄卫星与日期，适合按时间顺序对照浏览，再结合故事理解气候背景。'
  },
  {
    fuKeywords: ['野火', '火灾', '烟雾', '烟羽'],
    fuAnswer: '野火在卫星影像上有两种典型痕迹：一是明火与过火区，过火后的地表呈深褐色或黑色，与周围植被界限清晰；二是随风延伸的烟羽，在可见光下是灰白色羽状带，在短波红外与热红外波段则能进一步判断火点强度。烟雾升入对流层后会被高空风输送数百公里，影响区域大气成分与能见度。可以对照「野火监测」分类的影像与故事，观察火情与风向的关系。'
  },
  {
    fuKeywords: ['火山', '熔岩', '火山灰', '地质'],
    fuAnswer: '火山喷发在轨道视角下往往呈现三种可识别信息：火山口附近的熔岩流呈暗红或黑色条带，火山灰柱与二氧化硫气团形成向上扩散的羽流，喷发后山坡与沟谷的形态也会被新的沉积物改写。热红外波段能捕捉高温异常，帮助区分明火与冷却中的熔岩。站内「火山与地质」分类收录了相关影像，建议与地球故事配合阅读，理解喷发过程与观测手段。'
  },
  {
    fuKeywords: ['飓风', '台风', '热带气旋', '风暴'],
    fuAnswer: '热带气旋在卫星影像上最醒目的结构是螺旋云带与中央的台风眼：眼区通常云量稀少、边界清晰，眼墙附近云顶最高、对流最强。影像上的云系旋转方向、眼区大小和云带对称性，都能帮助判断强度与所处阶段。静止轨道卫星可以按分钟级连续观测，展示它的移动与演变。可以在「大气与气候」分类中按时间对照多幅影像。'
  },
  {
    fuKeywords: ['极光', '极光椭圆', '地磁', '夜空'],
    fuAnswer: '极光出现在夜侧高纬地区的上层大气，是太阳风带电粒子沿地磁场线进入电离层、激发氧与氮原子发光的结果。卫星夜侧影像上，它常呈现沿地磁纬度分布的绿色或红色弧状光带，强弱与太阳活动、地磁扰动密切相关。站内「极光与夜空」分类的影像展示了极光椭圆的位置变化，适合与地磁暴相关的故事一起阅读。'
  },
  {
    fuKeywords: ['卫星', '遥感', '分辨率', '轨道', '波段'],
    fuAnswer: '本站影像来自不同对地观测平台：有的位于约七百公里的太阳同步轨道，每天在相同地方时经过同一地区，便于长期对比；有的在静止轨道上连续凝视同一片区域，用于天气监测。空间分辨率决定能看清多小的目标，波段组合则决定我们看到的是真彩色还是植被、水体、热异常增强的假彩色。理解这两点，就能读懂大部分影像的呈现方式。'
  },
  {
    fuKeywords: ['收藏', '登录', '注册', '个人中心', '账号'],
    fuAnswer: '登录后可以在影像详情页点击收藏，把影像加入「我的收藏」，在个人中心统一查看；也可以参与评论，与其他观测者交流。注册只需填写用户名、密码与昵称，登录状态保存在本地并通过令牌校验，有效期七天。若只是想浏览内容，不登录同样可以阅读全部影像与故事。'
  },
  {
    fuKeywords: ['后台', '管理', '数据总览', '发布'],
    fuAnswer: '站点后台仅供管理员使用，可以维护影像、故事、分类与用户数据，并在数据总览中查看影像数量、浏览量与最近七天的新增情况。普通观测者无需进入后台；如果你关心站点的数据结构与分类体系，可以在「关于本站」页面查看技术说明与内容组织方式。'
  }
];

const FU_CHAT_FALLBACK = '当前为本地知识库模式，可先浏览影像库与地球故事。';

/**
 * 取客户端 IP（限流用）
 * @param {object} fuReq
 * @returns {string}
 */
function fu_chat_client_ip(fuReq) {
  const fuForwarded = String(fuReq.headers['x-forwarded-for'] || '').split(',')[0].trim();
  if (fuForwarded) return fuForwarded;
  return fuReq.ip || (fuReq.socket && fuReq.socket.remoteAddress) || 'unknown';
}

/**
 * 同一 IP 每分钟最多 15 次
 * @param {string} fuIp
 * @returns {boolean} true 表示已超限
 */
function fu_chat_rate_limited(fuIp) {
  const fuNow = Date.now();

  if (fu_chat_rate_map.size > 500) {
    fu_chat_rate_map.forEach((fuRecord, fuKey) => {
      if (fuNow - fuRecord.fu_start >= FU_CHAT_RATE_WINDOW) {
        fu_chat_rate_map.delete(fuKey);
      }
    });
  }

  const fuRecord = fu_chat_rate_map.get(fuIp);
  if (!fuRecord || fuNow - fuRecord.fu_start >= FU_CHAT_RATE_WINDOW) {
    fu_chat_rate_map.set(fuIp, { fu_start: fuNow, fu_count: 1 });
    return false;
  }
  if (fuRecord.fu_count >= FU_CHAT_RATE_LIMIT) {
    return true;
  }
  fuRecord.fu_count += 1;
  return false;
}

/**
 * 校验并规范化 messages
 * @param {object} fuBody
 * @returns {{fu_error?: string, fu_list?: Array<{role: string, content: string}>}}
 */
function fu_chat_normalize(fuBody) {
  const fuMessages = fuBody ? fuBody.messages : null;
  if (!Array.isArray(fuMessages)) {
    return { fu_error: 'messages 必须是数组' };
  }
  if (fuMessages.length < 1 || fuMessages.length > FU_CHAT_MAX_COUNT) {
    return { fu_error: `messages 需包含 1-${FU_CHAT_MAX_COUNT} 条对话消息` };
  }

  let fuTotal = 0;
  const fuList = [];
  for (let fuIndex = 0; fuIndex < fuMessages.length; fuIndex += 1) {
    const fuItem = fuMessages[fuIndex] || {};
    const fuRole = typeof fuItem.role === 'string' ? fuItem.role.trim() : '';
    if (fuRole !== 'user' && fuRole !== 'assistant') {
      return { fu_error: `第 ${fuIndex + 1} 条消息的 role 只能是 user 或 assistant` };
    }
    const fuContent = typeof fuItem.content === 'string' ? fuItem.content.trim() : '';
    if (fuContent.length < 1 || fuContent.length > FU_CHAT_MAX_CONTENT) {
      return { fu_error: `第 ${fuIndex + 1} 条消息内容需为 1-${FU_CHAT_MAX_CONTENT} 字` };
    }
    fuTotal += fuContent.length;
    fuList.push({ role: fuRole, content: fuContent });
  }

  if (fuTotal > FU_CHAT_MAX_TOTAL) {
    return { fu_error: `对话总长度不能超过 ${FU_CHAT_MAX_TOTAL} 字` };
  }
  return { fu_list: fuList };
}

/**
 * 本地知识库匹配作答
 * @param {string} fuQuestion
 * @returns {string}
 */
function fu_chat_local_answer(fuQuestion) {
  const fuText = String(fuQuestion || '').toLowerCase();
  if (!fuText) {
    return FU_CHAT_FALLBACK;
  }
  for (let fuIndex = 0; fuIndex < FU_CHAT_LOCAL_KB.length; fuIndex += 1) {
    const fuEntry = FU_CHAT_LOCAL_KB[fuIndex];
    const fuHit = fuEntry.fuKeywords.some((fuKeyword) => fuText.indexOf(fuKeyword.toLowerCase()) !== -1);
    if (fuHit) {
      return fuEntry.fuAnswer;
    }
  }
  return FU_CHAT_FALLBACK;
}

/**
 * 调用 OpenAI 兼容接口进行多轮问答，超时 15 秒
 * @param {Array<{role: string, content: string}>} fuList
 * @returns {Promise<string>}
 */
async function fu_chat_call_llm(fuList) {
  const fuBaseUrl = (process.env.LLM_BASE_URL || '').trim().replace(/\/+$/, '') || 'https://api.openai.com/v1';
  const fuModel = (process.env.LLM_MODEL || '').trim() || 'gpt-4o-mini';
  const fuApiKey = (process.env.LLM_API_KEY || '').trim();
  if (!fuApiKey) {
    throw new Error('未配置大模型密钥');
  }

  const fuController = new AbortController();
  const fuTimer = setTimeout(() => fuController.abort(), FU_CHAT_TIMEOUT);

  try {
    const fuResponse = await fetch(`${fuBaseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${fuApiKey}`
      },
      body: JSON.stringify({
        model: fuModel,
        messages: [{ role: 'system', content: FU_CHAT_SYSTEM_PROMPT }].concat(fuList),
        temperature: 0.6,
        max_tokens: 600,
        // 关闭推理过程，避免长思考超出 15 秒超时预算
        enable_thinking: false
      }),
      signal: fuController.signal
    });

    if (!fuResponse.ok) {
      throw new Error(`大模型接口返回状态码 ${fuResponse.status}`);
    }
    const fuJson = await fuResponse.json();
    const fuContent = fuJson && fuJson.choices && fuJson.choices[0]
      && fuJson.choices[0].message && fuJson.choices[0].message.content;
    const fuAnswer = typeof fuContent === 'string' ? fuContent.trim() : '';
    if (!fuAnswer) {
      throw new Error('大模型返回内容为空');
    }
    return fuAnswer;
  } finally {
    clearTimeout(fuTimer);
  }
}

/**
 * POST /api/ai/chat 对话式问答
 */
async function fu_ai_chat(fuReq, fuRes) {
  try {
    const fuNormalized = fu_chat_normalize(fuReq.body);
    if (fuNormalized.fu_error) {
      return fu_fail(fuRes, fuNormalized.fu_error, 400);
    }

    const fuIp = fu_chat_client_ip(fuReq);
    if (fu_chat_rate_limited(fuIp)) {
      return fu_fail(fuRes, '提问过于频繁，请稍后再试：同一 IP 每分钟最多 15 次', 429);
    }

    const fuList = fuNormalized.fu_list;
    let fuQuestion = '';
    for (let fuIndex = fuList.length - 1; fuIndex >= 0; fuIndex -= 1) {
      if (fuList[fuIndex].role === 'user') {
        fuQuestion = fuList[fuIndex].content;
        break;
      }
    }

    if ((process.env.LLM_API_KEY || '').trim()) {
      try {
        const fuAnswer = await fu_chat_call_llm(fuList);
        return fu_ok(fuRes, { fu_answer: fuAnswer, fu_mode: 'llm' }, 'ok');
      } catch (fuLlmErr) {
        console.error('[AI 问答调用大模型失败，改用本地知识库]',
          fuLlmErr && fuLlmErr.name === 'AbortError' ? '调用超时' : (fuLlmErr && fuLlmErr.message ? fuLlmErr.message : fuLlmErr));
      }
    }

    fu_ok(fuRes, { fu_answer: fu_chat_local_answer(fuQuestion), fu_mode: 'local' }, 'ok');
  } catch (fuErr) {
    console.error('[AI 问答处理失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = { fu_interpret, fu_ai_chat };
