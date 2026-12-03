/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 登录鉴权中间件：解析 Authorization: Bearer <token>，校验令牌并把用户挂到 req.fu_user
 */
const fuPool = require('../config/fu_db');
const { fu_fail } = require('../utils/fu_response');

/**
 * 登录校验中间件
 */
async function fu_auth_middleware(fuReq, fuRes, fuNext) {
  try {
    const fuHeader = typeof fuReq.headers.authorization === 'string' ? fuReq.headers.authorization : '';
    const fuMatch = /^Bearer\s+(.+)$/i.exec(fuHeader.trim());
    if (!fuMatch) {
      return fu_fail(fuRes, '请先登录后再操作', 401);
    }
    const fuToken = fuMatch[1].trim();
    if (!fuToken) {
      return fu_fail(fuRes, '请先登录后再操作', 401);
    }

    const fuSql = `
      SELECT
        t.fu_token,
        u.fu_id,
        u.fu_username,
        u.fu_nickname,
        u.fu_email,
        u.fu_role,
        u.fu_avatar,
        u.fu_status,
        DATE_FORMAT(u.fu_created_at, '%Y-%m-%d %H:%i:%s') AS fu_created_at
      FROM fu_tokens t
      JOIN fu_users u ON u.fu_id = t.fu_user_id
      WHERE t.fu_token = ? AND t.fu_expires_at > NOW()
      LIMIT 1
    `;
    const [fuRows] = await fuPool.query(fuSql, [fuToken]);
    if (!fuRows.length) {
      return fu_fail(fuRes, '登录已过期，请重新登录', 401);
    }

    const fuRow = fuRows[0];
    if (Number(fuRow.fu_status) !== 1) {
      return fu_fail(fuRes, '账号已被禁用', 401);
    }

    fuReq.fu_user = {
      fu_id: fuRow.fu_id,
      fu_username: fuRow.fu_username,
      fu_nickname: fuRow.fu_nickname,
      fu_email: fuRow.fu_email,
      fu_role: fuRow.fu_role,
      fu_avatar: fuRow.fu_avatar,
      fu_status: fuRow.fu_status,
      fu_created_at: fuRow.fu_created_at
    };
    fuReq.fu_token = fuToken;
    fuNext();
  } catch (fuErr) {
    console.error('[鉴权异常]', fuErr);
    fu_fail(fuRes, '服务器内部错误', 500);
  }
}

/**
 * 管理员权限校验中间件（需先经过登录校验）
 */
function fu_admin_middleware(fuReq, fuRes, fuNext) {
  if (!fuReq.fu_user || fuReq.fu_user.fu_role !== 'admin') {
    return fu_fail(fuRes, '无权限访问该接口', 403);
  }
  fuNext();
}

module.exports = { fu_auth_middleware, fu_admin_middleware };
