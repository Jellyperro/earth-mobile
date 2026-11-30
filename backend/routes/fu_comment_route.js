/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 评论路由
 */
const fuExpress = require('express');
const fuRouter = fuExpress.Router();
const fuCommentController = require('../controllers/fu_comment_controller');

fuRouter.get('/', fuCommentController.fu_list_comments);
fuRouter.post('/', fuCommentController.fu_create_comment);

module.exports = fuRouter;
