/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 评论路由：/api/comments
 */
const fuExpress = require('express');
const fuCommentController = require('../controllers/fu_comment_controller');
const { fu_auth_middleware } = require('../middlewares/fu_auth_middleware');

const fuRouter = fuExpress.Router();

fuRouter.get('/', fuCommentController.fu_list);
fuRouter.post('/', fu_auth_middleware, fuCommentController.fu_create);

module.exports = fuRouter;
