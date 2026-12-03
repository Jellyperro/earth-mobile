/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端控制器：影像、故事、分类、用户的内容管理及数据总览
 */
const fuImageModel = require('../models/fu_image_model');
const fuStoryModel = require('../models/fu_story_model');
const fuCategoryModel = require('../models/fu_category_model');
const fuUserModel = require('../models/fu_user_model');
const fuFavoriteModel = require('../models/fu_favorite_model');
const fuStatsModel = require('../models/fu_stats_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_parse_pagination } = require('../utils/fu_query');
const { fu_hash_password } = require('../utils/fu_auth');
const {
  FU_USERNAME_REG,
  FU_EMAIL_REG,
  FU_SLUG_REG,
  fu_text,
  fu_positive_int,
  fu_valid_date,
  fu_parse_datetime
} = require('../utils/fu_validate');

/**
 * 解析影像请求体（部分字段可选，创建时由调用方检查必填）
 * @param {object} fuBody
 * @returns {{ fuError: string|null, fuData: object }}
 */
function fu_parse_image_payload(fuBody) {
  const fuData = {};

  if (fuBody.title !== undefined) {
    const fuTitle = fu_text(fuBody.title);
    if (!fuTitle || fuTitle.length > 100) {
      return { fuError: '影像标题不能为空且不超过 100 个字符', fuData };
    }
    fuData.fu_title = fuTitle;
  }
  if (fuBody.categoryId !== undefined) {
    const fuCategoryId = fu_positive_int(fuBody.categoryId);
    if (!fuCategoryId) {
      return { fuError: '请选择正确的影像分类', fuData };
    }
    fuData.fu_category_id = fuCategoryId;
  }
  if (fuBody.image !== undefined) {
    const fuImage = fu_text(fuBody.image);
    if (!fuImage || fuImage.length > 255) {
      return { fuError: '影像图片路径不能为空且不超过 255 个字符', fuData };
    }
    fuData.fu_image = fuImage;
  }
  if (fuBody.satellite !== undefined) {
    fuData.fu_satellite = fu_text(fuBody.satellite);
  }
  if (fuBody.location !== undefined) {
    fuData.fu_location = fu_text(fuBody.location);
  }
  if (fuBody.capturedAt !== undefined) {
    const fuCapturedAt = fu_text(fuBody.capturedAt);
    if (fuCapturedAt && !fu_valid_date(fuCapturedAt)) {
      return { fuError: '拍摄日期格式应为 YYYY-MM-DD', fuData };
    }
    fuData.fu_captured_at = fuCapturedAt || null;
  }
  if (fuBody.description !== undefined) {
    fuData.fu_description = fu_text(fuBody.description) || null;
  }
  if (fuBody.aiSummary !== undefined) {
    fuData.fu_ai_summary = fu_text(fuBody.aiSummary) || null;
  }
  if (fuBody.status !== undefined) {
    const fuStatus = Number(fuBody.status);
    if (fuStatus !== 0 && fuStatus !== 1) {
      return { fuError: '状态值应为 0 或 1', fuData };
    }
    fuData.fu_status = fuStatus;
  }

  return { fuError: null, fuData };
}

/**
 * 解析故事请求体
 * @param {object} fuBody
 * @returns {{ fuError: string|null, fuData: object }}
 */
function fu_parse_story_payload(fuBody) {
  const fuData = {};

  if (fuBody.title !== undefined) {
    const fuTitle = fu_text(fuBody.title);
    if (!fuTitle || fuTitle.length > 100) {
      return { fuError: '故事标题不能为空且不超过 100 个字符', fuData };
    }
    fuData.fu_title = fuTitle;
  }
  if (fuBody.categoryId !== undefined) {
    const fuCategoryId = fu_positive_int(fuBody.categoryId);
    if (!fuCategoryId) {
      return { fuError: '请选择正确的故事分类', fuData };
    }
    fuData.fu_category_id = fuCategoryId;
  }
  if (fuBody.summary !== undefined) {
    const fuSummary = fu_text(fuBody.summary);
    if (fuSummary.length > 255) {
      return { fuError: '故事摘要不能超过 255 个字符', fuData };
    }
    fuData.fu_summary = fuSummary;
  }
  if (fuBody.content !== undefined) {
    fuData.fu_content = typeof fuBody.content === 'string' ? fuBody.content : '';
  }
  if (fuBody.cover !== undefined) {
    const fuCover = fu_text(fuBody.cover);
    if (fuCover.length > 255) {
      return { fuError: '封面图地址不能超过 255 个字符', fuData };
    }
    fuData.fu_cover = fuCover;
  }
  if (fuBody.authorId !== undefined) {
    const fuAuthorId = fu_positive_int(fuBody.authorId);
    if (!fuAuthorId) {
      return { fuError: '作者编号不正确', fuData };
    }
    fuData.fu_author_id = fuAuthorId;
  }
  if (fuBody.publishedAt !== undefined) {
    const fuPublishedAt = fu_text(fuBody.publishedAt);
    if (fuPublishedAt) {
      const fuDate = fu_parse_datetime(fuPublishedAt);
      if (!fuDate) {
        return { fuError: '发布时间格式不正确', fuData };
      }
      fuData.fu_published_at = fuDate;
    }
  }
  if (fuBody.status !== undefined) {
    const fuStatus = Number(fuBody.status);
    if (fuStatus !== 0 && fuStatus !== 1) {
      return { fuError: '状态值应为 0 或 1', fuData };
    }
    fuData.fu_status = fuStatus;
  }

  return { fuError: null, fuData };
}

/* ===================== 影像管理 ===================== */

/**
 * GET /api/admin/images 影像列表（含下架）
 */
async function fu_image_list(fuReq, fuRes) {
  try {
    const { fuPage, fuPageSize, fuOffset } = fu_parse_pagination(fuReq.query);
    const fuKeyword = fu_text(fuReq.query.keyword);
    const fuCategoryId = fu_positive_int(fuReq.query.categoryId);

    const fuTotal = await fuImageModel.fu_count_admin({ fuKeyword, fuCategoryId });
    const fuList = await fuImageModel.fu_list_admin({
      fuKeyword,
      fuCategoryId,
      fuLimit: fuPageSize,
      fuOffset
    });

    fu_ok(fuRes, {
      fu_total: fuTotal,
      fu_page: fuPage,
      fu_page_size: fuPageSize,
      fu_list: fuList
    });
  } catch (fuErr) {
    console.error('[管理端获取影像列表失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * POST /api/admin/images 新增影像
 */
async function fu_image_create(fuReq, fuRes) {
  try {
    const { fuError, fuData } = fu_parse_image_payload(fuReq.body || {});
    if (fuError) {
      return fu_fail(fuRes, fuError, 400);
    }
    if (!fuData.fu_title) {
      return fu_fail(fuRes, '影像标题不能为空', 400);
    }
    if (!fuData.fu_category_id) {
      return fu_fail(fuRes, '请选择影像分类', 400);
    }
    if (!fuData.fu_image) {
      return fu_fail(fuRes, '影像图片路径不能为空', 400);
    }

    const fuCategory = await fuCategoryModel.fu_find_by_id(fuData.fu_category_id);
    if (!fuCategory) {
      return fu_fail(fuRes, '所选分类不存在', 400);
    }

    const fuImage = await fuImageModel.fu_create(fuData);
    fu_ok(fuRes, fuImage, '影像新增成功');
  } catch (fuErr) {
    console.error('[管理端新增影像失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * PUT /api/admin/images/:id 修改影像
 */
async function fu_image_update(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '影像编号不正确', 400);
    }
    const fuExists = await fuImageModel.fu_exist(fuId);
    if (!fuExists) {
      return fu_fail(fuRes, '未找到该影像', 404);
    }

    const { fuError, fuData } = fu_parse_image_payload(fuReq.body || {});
    if (fuError) {
      return fu_fail(fuRes, fuError, 400);
    }
    if (!Object.keys(fuData).length) {
      return fu_fail(fuRes, '没有需要修改的内容', 400);
    }
    if (fuData.fu_category_id) {
      const fuCategory = await fuCategoryModel.fu_find_by_id(fuData.fu_category_id);
      if (!fuCategory) {
        return fu_fail(fuRes, '所选分类不存在', 400);
      }
    }

    const fuImage = await fuImageModel.fu_update(fuId, fuData);
    fu_ok(fuRes, fuImage, '影像修改成功');
  } catch (fuErr) {
    console.error('[管理端修改影像失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * DELETE /api/admin/images/:id 删除影像
 */
async function fu_image_remove(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '影像编号不正确', 400);
    }
    const fuAffected = await fuImageModel.fu_remove(fuId);
    if (!fuAffected) {
      return fu_fail(fuRes, '未找到该影像', 404);
    }
    fu_ok(fuRes, { fu_id: fuId }, '影像删除成功');
  } catch (fuErr) {
    console.error('[管理端删除影像失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/* ===================== 故事管理 ===================== */

/**
 * GET /api/admin/stories 故事列表（含下架）
 */
async function fu_story_list(fuReq, fuRes) {
  try {
    const { fuPage, fuPageSize, fuOffset } = fu_parse_pagination(fuReq.query);
    const fuKeyword = fu_text(fuReq.query.keyword);
    const fuCategoryId = fu_positive_int(fuReq.query.categoryId);

    const fuTotal = await fuStoryModel.fu_count_admin({ fuKeyword, fuCategoryId });
    const fuList = await fuStoryModel.fu_list_admin({
      fuKeyword,
      fuCategoryId,
      fuLimit: fuPageSize,
      fuOffset
    });

    fu_ok(fuRes, {
      fu_total: fuTotal,
      fu_page: fuPage,
      fu_page_size: fuPageSize,
      fu_list: fuList
    });
  } catch (fuErr) {
    console.error('[管理端获取故事列表失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * POST /api/admin/stories 新增故事
 */
async function fu_story_create(fuReq, fuRes) {
  try {
    const { fuError, fuData } = fu_parse_story_payload(fuReq.body || {});
    if (fuError) {
      return fu_fail(fuRes, fuError, 400);
    }
    if (!fuData.fu_title) {
      return fu_fail(fuRes, '故事标题不能为空', 400);
    }
    if (!fuData.fu_category_id) {
      return fu_fail(fuRes, '请选择故事分类', 400);
    }

    const fuCategory = await fuCategoryModel.fu_find_by_id(fuData.fu_category_id);
    if (!fuCategory) {
      return fu_fail(fuRes, '所选分类不存在', 400);
    }

    if (!fuData.fu_author_id) {
      fuData.fu_author_id = fuReq.fu_user.fu_id;
    } else {
      const fuAuthor = await fuUserModel.fu_find_by_id(fuData.fu_author_id);
      if (!fuAuthor) {
        return fu_fail(fuRes, '所选作者不存在', 400);
      }
    }

    const fuStory = await fuStoryModel.fu_create(fuData);
    fu_ok(fuRes, fuStory, '故事新增成功');
  } catch (fuErr) {
    console.error('[管理端新增故事失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * PUT /api/admin/stories/:id 修改故事
 */
async function fu_story_update(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '故事编号不正确', 400);
    }
    const fuExists = await fuStoryModel.fu_exist(fuId);
    if (!fuExists) {
      return fu_fail(fuRes, '未找到该故事', 404);
    }

    const { fuError, fuData } = fu_parse_story_payload(fuReq.body || {});
    if (fuError) {
      return fu_fail(fuRes, fuError, 400);
    }
    if (!Object.keys(fuData).length) {
      return fu_fail(fuRes, '没有需要修改的内容', 400);
    }
    if (fuData.fu_category_id) {
      const fuCategory = await fuCategoryModel.fu_find_by_id(fuData.fu_category_id);
      if (!fuCategory) {
        return fu_fail(fuRes, '所选分类不存在', 400);
      }
    }
    if (fuData.fu_author_id) {
      const fuAuthor = await fuUserModel.fu_find_by_id(fuData.fu_author_id);
      if (!fuAuthor) {
        return fu_fail(fuRes, '所选作者不存在', 400);
      }
    }

    const fuStory = await fuStoryModel.fu_update(fuId, fuData);
    fu_ok(fuRes, fuStory, '故事修改成功');
  } catch (fuErr) {
    console.error('[管理端修改故事失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * DELETE /api/admin/stories/:id 删除故事
 */
async function fu_story_remove(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '故事编号不正确', 400);
    }
    const fuAffected = await fuStoryModel.fu_remove(fuId);
    if (!fuAffected) {
      return fu_fail(fuRes, '未找到该故事', 404);
    }
    fu_ok(fuRes, { fu_id: fuId }, '故事删除成功');
  } catch (fuErr) {
    console.error('[管理端删除故事失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/* ===================== 分类管理 ===================== */

/**
 * GET /api/admin/categories 分类列表
 */
async function fu_category_list(fuReq, fuRes) {
  try {
    const fuList = await fuCategoryModel.fu_list_admin();
    fu_ok(fuRes, { fu_total: fuList.length, fu_list: fuList });
  } catch (fuErr) {
    console.error('[管理端获取分类列表失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * POST /api/admin/categories 新增分类
 */
async function fu_category_create(fuReq, fuRes) {
  try {
    const fuBody = fuReq.body || {};
    const fuName = fu_text(fuBody.name);
    const fuSlug = fu_text(fuBody.slug);
    const fuDescription = fu_text(fuBody.description);

    if (!fuName || fuName.length > 32) {
      return fu_fail(fuRes, '分类名称不能为空且不超过 32 个字符', 400);
    }
    if (!FU_SLUG_REG.test(fuSlug)) {
      return fu_fail(fuRes, '分类标识需为 1-32 位字母、数字、下划线或连字符', 400);
    }
    if (fuDescription.length > 255) {
      return fu_fail(fuRes, '分类简介不能超过 255 个字符', 400);
    }
    const fuSort = fuBody.sort === undefined ? 0 : Number(fuBody.sort);
    if (!Number.isInteger(fuSort)) {
      return fu_fail(fuRes, '排序值应为整数', 400);
    }
    const fuSlugExists = await fuCategoryModel.fu_find_by_slug(fuSlug);
    if (fuSlugExists) {
      return fu_fail(fuRes, '该分类标识已存在', 400);
    }

    const fuCategory = await fuCategoryModel.fu_create({
      fu_name: fuName,
      fu_slug: fuSlug,
      fu_description: fuDescription,
      fu_sort: fuSort
    });
    fu_ok(fuRes, fuCategory, '分类新增成功');
  } catch (fuErr) {
    console.error('[管理端新增分类失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * PUT /api/admin/categories/:id 修改分类
 */
async function fu_category_update(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '分类编号不正确', 400);
    }
    const fuExists = await fuCategoryModel.fu_find_by_id(fuId);
    if (!fuExists) {
      return fu_fail(fuRes, '未找到该分类', 404);
    }

    const fuBody = fuReq.body || {};
    const fuData = {};

    if (fuBody.name !== undefined) {
      const fuName = fu_text(fuBody.name);
      if (!fuName || fuName.length > 32) {
        return fu_fail(fuRes, '分类名称不能为空且不超过 32 个字符', 400);
      }
      fuData.fu_name = fuName;
    }
    if (fuBody.slug !== undefined) {
      const fuSlug = fu_text(fuBody.slug);
      if (!FU_SLUG_REG.test(fuSlug)) {
        return fu_fail(fuRes, '分类标识需为 1-32 位字母、数字、下划线或连字符', 400);
      }
      const fuSlugExists = await fuCategoryModel.fu_find_by_slug(fuSlug);
      if (fuSlugExists && Number(fuSlugExists.fu_id) !== fuId) {
        return fu_fail(fuRes, '该分类标识已存在', 400);
      }
      fuData.fu_slug = fuSlug;
    }
    if (fuBody.description !== undefined) {
      const fuDescription = fu_text(fuBody.description);
      if (fuDescription.length > 255) {
        return fu_fail(fuRes, '分类简介不能超过 255 个字符', 400);
      }
      fuData.fu_description = fuDescription;
    }
    if (fuBody.sort !== undefined) {
      const fuSort = Number(fuBody.sort);
      if (!Number.isInteger(fuSort)) {
        return fu_fail(fuRes, '排序值应为整数', 400);
      }
      fuData.fu_sort = fuSort;
    }
    if (!Object.keys(fuData).length) {
      return fu_fail(fuRes, '没有需要修改的内容', 400);
    }

    const fuCategory = await fuCategoryModel.fu_update(fuId, fuData);
    fu_ok(fuRes, fuCategory, '分类修改成功');
  } catch (fuErr) {
    console.error('[管理端修改分类失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * DELETE /api/admin/categories/:id 删除分类
 */
async function fu_category_remove(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '分类编号不正确', 400);
    }
    const fuExists = await fuCategoryModel.fu_find_by_id(fuId);
    if (!fuExists) {
      return fu_fail(fuRes, '未找到该分类', 404);
    }
    const fuImageTotal = await fuCategoryModel.fu_count_images(fuId);
    if (fuImageTotal > 0) {
      return fu_fail(fuRes, '该分类下存在影像，无法删除', 400);
    }
    const fuStoryTotal = await fuCategoryModel.fu_count_stories(fuId);
    if (fuStoryTotal > 0) {
      return fu_fail(fuRes, '该分类下存在故事，无法删除', 400);
    }

    await fuCategoryModel.fu_remove(fuId);
    fu_ok(fuRes, { fu_id: fuId }, '分类删除成功');
  } catch (fuErr) {
    console.error('[管理端删除分类失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/* ===================== 用户管理 ===================== */

/**
 * GET /api/admin/users 用户列表
 */
async function fu_user_list(fuReq, fuRes) {
  try {
    const { fuPage, fuPageSize, fuOffset } = fu_parse_pagination(fuReq.query);
    const fuKeyword = fu_text(fuReq.query.keyword);

    const fuTotal = await fuUserModel.fu_count(fuKeyword);
    const fuList = await fuUserModel.fu_list({
      fuKeyword,
      fuLimit: fuPageSize,
      fuOffset
    });

    fu_ok(fuRes, {
      fu_total: fuTotal,
      fu_page: fuPage,
      fu_page_size: fuPageSize,
      fu_list: fuList
    });
  } catch (fuErr) {
    console.error('[管理端获取用户列表失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * POST /api/admin/users 创建用户
 */
async function fu_user_create(fuReq, fuRes) {
  try {
    const fuBody = fuReq.body || {};
    const fuUsername = fu_text(fuBody.username);
    const fuPassword = typeof fuBody.password === 'string' ? fuBody.password : '';
    const fuNickname = fu_text(fuBody.nickname);
    const fuEmail = fu_text(fuBody.email);
    const fuRole = fuBody.role === undefined ? 'user' : fu_text(fuBody.role);

    if (!FU_USERNAME_REG.test(fuUsername)) {
      return fu_fail(fuRes, '用户名需为 3-20 位字母、数字或下划线', 400);
    }
    if (fuPassword.length < 6) {
      return fu_fail(fuRes, '密码长度不能少于 6 位', 400);
    }
    if (fuNickname.length < 1 || fuNickname.length > 20) {
      return fu_fail(fuRes, '昵称需为 1-20 个字符', 400);
    }
    if (fuEmail && (!FU_EMAIL_REG.test(fuEmail) || fuEmail.length > 64)) {
      return fu_fail(fuRes, '邮箱格式不正确', 400);
    }
    if (fuRole !== 'admin' && fuRole !== 'user') {
      return fu_fail(fuRes, '角色只能为 admin 或 user', 400);
    }
    let fuStatus = 1;
    if (fuBody.status !== undefined) {
      fuStatus = Number(fuBody.status);
      if (fuStatus !== 0 && fuStatus !== 1) {
        return fu_fail(fuRes, '状态值应为 0 或 1', 400);
      }
    }

    const fuExists = await fuUserModel.fu_find_by_username(fuUsername);
    if (fuExists) {
      return fu_fail(fuRes, '用户名已被注册', 400);
    }

    const fuUser = await fuUserModel.fu_create({
      fu_username: fuUsername,
      fu_password: fu_hash_password(fuPassword),
      fu_nickname: fuNickname,
      fu_email: fuEmail,
      fu_role: fuRole,
      fu_status: fuStatus
    });
    fu_ok(fuRes, fuUser, '用户创建成功');
  } catch (fuErr) {
    console.error('[管理端创建用户失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * PUT /api/admin/users/:id 修改用户
 */
async function fu_user_update(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '用户编号不正确', 400);
    }
    const fuExists = await fuUserModel.fu_find_by_id(fuId);
    if (!fuExists) {
      return fu_fail(fuRes, '未找到该用户', 404);
    }

    const fuBody = fuReq.body || {};
    const fuData = {};

    if (fuBody.nickname !== undefined) {
      const fuNickname = fu_text(fuBody.nickname);
      if (fuNickname.length < 1 || fuNickname.length > 20) {
        return fu_fail(fuRes, '昵称需为 1-20 个字符', 400);
      }
      fuData.fu_nickname = fuNickname;
    }
    if (fuBody.email !== undefined) {
      const fuEmail = fu_text(fuBody.email);
      if (fuEmail && (!FU_EMAIL_REG.test(fuEmail) || fuEmail.length > 64)) {
        return fu_fail(fuRes, '邮箱格式不正确', 400);
      }
      fuData.fu_email = fuEmail;
    }
    if (fuBody.role !== undefined) {
      const fuRole = fu_text(fuBody.role);
      if (fuRole !== 'admin' && fuRole !== 'user') {
        return fu_fail(fuRes, '角色只能为 admin 或 user', 400);
      }
      fuData.fu_role = fuRole;
    }
    if (fuBody.status !== undefined) {
      const fuStatus = Number(fuBody.status);
      if (fuStatus !== 0 && fuStatus !== 1) {
        return fu_fail(fuRes, '状态值应为 0 或 1', 400);
      }
      fuData.fu_status = fuStatus;
    }
    if (fuBody.password !== undefined && fuBody.password !== '') {
      const fuPassword = typeof fuBody.password === 'string' ? fuBody.password : '';
      if (fuPassword.length < 6) {
        return fu_fail(fuRes, '密码长度不能少于 6 位', 400);
      }
      fuData.fu_password = fu_hash_password(fuPassword);
    }
    if (!Object.keys(fuData).length) {
      return fu_fail(fuRes, '没有需要修改的内容', 400);
    }

    const fuUser = await fuUserModel.fu_update_admin(fuId, fuData);
    fu_ok(fuRes, fuUser, '用户修改成功');
  } catch (fuErr) {
    console.error('[管理端修改用户失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * DELETE /api/admin/users/:id 删除用户
 */
async function fu_user_remove(fuReq, fuRes) {
  try {
    const fuId = fu_positive_int(fuReq.params.id);
    if (!fuId) {
      return fu_fail(fuRes, '用户编号不正确', 400);
    }
    if (fuId === Number(fuReq.fu_user.fu_id)) {
      return fu_fail(fuRes, '不能删除当前登录的用户', 400);
    }
    const fuStoryTotal = await fuStoryModel.fu_count_by_author(fuId);
    if (fuStoryTotal > 0) {
      return fu_fail(fuRes, '该用户存在关联故事，无法删除', 400);
    }
    const fuAffected = await fuUserModel.fu_remove(fuId);
    if (!fuAffected) {
      return fu_fail(fuRes, '未找到该用户', 404);
    }
    fu_ok(fuRes, { fu_id: fuId }, '用户删除成功');
  } catch (fuErr) {
    console.error('[管理端删除用户失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/* ===================== 数据总览 ===================== */

/**
 * GET /api/admin/stats/overview 管理端总览
 */
async function fu_stats_overview(fuReq, fuRes) {
  try {
    const [
      fuImageTotal,
      fuStoryTotal,
      fuUserTotal,
      fuFavoriteTotal,
      fuImageViewTotal,
      fuCategoryDistribution,
      fuRecentRaw
    ] = await Promise.all([
      fuImageModel.fu_count_all(),
      fuStoryModel.fu_count_all(),
      fuUserModel.fu_count_all(),
      fuFavoriteModel.fu_count_all(),
      fuImageModel.fu_view_total(),
      fuStatsModel.fu_category_distribution(),
      fuStatsModel.fu_recent_image_days()
    ]);

    const fuCountMap = new Map(fuRecentRaw.map((fuItem) => [fuItem.fu_date, fuItem.fu_count]));
    const fuRecentDays = [];
    const fuNow = new Date();
    for (let fuIndex = 6; fuIndex >= 0; fuIndex -= 1) {
      const fuDay = new Date(fuNow.getFullYear(), fuNow.getMonth(), fuNow.getDate() - fuIndex);
      const fuMonth = String(fuDay.getMonth() + 1).padStart(2, '0');
      const fuDateKey = `${fuDay.getFullYear()}-${fuMonth}-${String(fuDay.getDate()).padStart(2, '0')}`;
      fuRecentDays.push({
        fu_date: `${fuMonth}-${String(fuDay.getDate()).padStart(2, '0')}`,
        fu_count: fuCountMap.get(fuDateKey) || 0
      });
    }

    fu_ok(fuRes, {
      fu_image_total: fuImageTotal,
      fu_story_total: fuStoryTotal,
      fu_user_total: fuUserTotal,
      fu_favorite_total: fuFavoriteTotal,
      fu_image_view_total: fuImageViewTotal,
      fu_category_distribution: fuCategoryDistribution,
      fu_recent_days: fuRecentDays
    });
  } catch (fuErr) {
    console.error('[管理端获取总览失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = {
  fu_image_list,
  fu_image_create,
  fu_image_update,
  fu_image_remove,
  fu_story_list,
  fu_story_create,
  fu_story_update,
  fu_story_remove,
  fu_category_list,
  fu_category_create,
  fu_category_update,
  fu_category_remove,
  fu_user_list,
  fu_user_create,
  fu_user_update,
  fu_user_remove,
  fu_stats_overview
};
