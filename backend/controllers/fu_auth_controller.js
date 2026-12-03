/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 认证控制器：注册、登录、退出、个人资料
 */
const fuUserModel = require('../models/fu_user_model');
const fuTokenModel = require('../models/fu_token_model');
const fuFavoriteModel = require('../models/fu_favorite_model');
const { fu_ok, fu_fail } = require('../utils/fu_response');
const { fu_hash_password, fu_verify_password, fu_generate_token, fu_token_expires_at } = require('../utils/fu_auth');
const { FU_USERNAME_REG, FU_EMAIL_REG, fu_text } = require('../utils/fu_validate');

/**
 * POST /api/auth/register 注册
 */
async function fu_register(fuReq, fuRes) {
  try {
    const fuBody = fuReq.body || {};
    const fuUsername = fu_text(fuBody.username);
    const fuPassword = typeof fuBody.password === 'string' ? fuBody.password : '';
    const fuNickname = fu_text(fuBody.nickname);
    const fuEmail = fu_text(fuBody.email);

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

    const fuExists = await fuUserModel.fu_find_by_username(fuUsername);
    if (fuExists) {
      return fu_fail(fuRes, '用户名已被注册', 400);
    }

    const fuUser = await fuUserModel.fu_create({
      fu_username: fuUsername,
      fu_password: fu_hash_password(fuPassword),
      fu_nickname: fuNickname,
      fu_email: fuEmail,
      fu_role: 'user',
      fu_status: 1
    });

    const fuToken = fu_generate_token();
    const fuExpiresAt = fu_token_expires_at();
    await fuTokenModel.fu_create(fuUser.fu_id, fuToken, fuExpiresAt);

    fu_ok(fuRes, {
      fu_token: fuToken,
      fu_expires_at: fuExpiresAt,
      fu_user: fuUser
    }, '注册成功');
  } catch (fuErr) {
    console.error('[注册失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * POST /api/auth/login 登录
 */
async function fu_login(fuReq, fuRes) {
  try {
    const fuBody = fuReq.body || {};
    const fuUsername = fu_text(fuBody.username);
    const fuPassword = typeof fuBody.password === 'string' ? fuBody.password : '';

    if (!fuUsername || !fuPassword) {
      return fu_fail(fuRes, '用户名或密码错误', 400);
    }

    const fuUser = await fuUserModel.fu_find_by_username(fuUsername);
    if (!fuUser || !fu_verify_password(fuPassword, fuUser.fu_password)) {
      return fu_fail(fuRes, '用户名或密码错误', 400);
    }
    if (Number(fuUser.fu_status) !== 1) {
      return fu_fail(fuRes, '账号已被禁用', 403);
    }

    const fuToken = fu_generate_token();
    const fuExpiresAt = fu_token_expires_at();
    await fuTokenModel.fu_create(fuUser.fu_id, fuToken, fuExpiresAt);

    delete fuUser.fu_password;
    fu_ok(fuRes, {
      fu_token: fuToken,
      fu_expires_at: fuExpiresAt,
      fu_user: fuUser
    }, '登录成功');
  } catch (fuErr) {
    console.error('[登录失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * POST /api/auth/logout 退出登录
 */
async function fu_logout(fuReq, fuRes) {
  try {
    await fuTokenModel.fu_remove(fuReq.fu_token);
    fu_ok(fuRes, null, '已退出登录');
  } catch (fuErr) {
    console.error('[退出登录失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * GET /api/auth/profile 获取个人资料
 */
async function fu_profile(fuReq, fuRes) {
  try {
    const fuUser = await fuUserModel.fu_find_by_id(fuReq.fu_user.fu_id);
    if (!fuUser) {
      return fu_fail(fuRes, '用户不存在', 404);
    }
    const fuFavoriteTotal = await fuFavoriteModel.fu_count_by_user(fuUser.fu_id);
    fu_ok(fuRes, { fu_user: fuUser, fu_favorite_total: fuFavoriteTotal });
  } catch (fuErr) {
    console.error('[获取个人资料失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * PUT /api/auth/profile 修改个人资料
 */
async function fu_update_profile(fuReq, fuRes) {
  try {
    const fuBody = fuReq.body || {};
    const fuData = {};

    const fuNicknameRaw = fuBody.nickname !== undefined ? fuBody.nickname : fuBody.fu_nickname;
    const fuEmailRaw = fuBody.email !== undefined ? fuBody.email : fuBody.fu_email;

    if (fuNicknameRaw !== undefined) {
      const fuNickname = fu_text(fuNicknameRaw);
      if (fuNickname.length < 1 || fuNickname.length > 20) {
        return fu_fail(fuRes, '昵称需为 1-20 个字符', 400);
      }
      fuData.fu_nickname = fuNickname;
    }
    if (fuEmailRaw !== undefined) {
      const fuEmail = fu_text(fuEmailRaw);
      if (fuEmail && (!FU_EMAIL_REG.test(fuEmail) || fuEmail.length > 64)) {
        return fu_fail(fuRes, '邮箱格式不正确', 400);
      }
      fuData.fu_email = fuEmail;
    }
    if (!Object.keys(fuData).length) {
      return fu_fail(fuRes, '没有需要修改的内容', 400);
    }

    const fuUser = await fuUserModel.fu_update_profile(fuReq.fu_user.fu_id, fuData);
    fu_ok(fuRes, { fu_user: fuUser }, '资料已更新');
  } catch (fuErr) {
    console.error('[修改个人资料失败]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

module.exports = {
  fu_register,
  fu_login,
  fu_logout,
  fu_profile,
  fu_update_profile
};
