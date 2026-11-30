/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 用户路由
 */
const fuExpress = require('express');
const fuRouter = fuExpress.Router();
const fuUserController = require('../controllers/fu_user_controller');

fuRouter.get('/', fuUserController.fu_list_users);

module.exports = fuRouter;
