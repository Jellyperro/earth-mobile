/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 认证路由：/api/auth
 */
const fuExpress = require('express');
const fuAuthController = require('../controllers/fu_auth_controller');
const { fu_auth_middleware } = require('../middlewares/fu_auth_middleware');

const fuRouter = fuExpress.Router();

fuRouter.post('/register', fuAuthController.fu_register);
fuRouter.post('/login', fuAuthController.fu_login);
fuRouter.post('/logout', fu_auth_middleware, fuAuthController.fu_logout);
fuRouter.get('/profile', fu_auth_middleware, fuAuthController.fu_profile);
fuRouter.put('/profile', fu_auth_middleware, fuAuthController.fu_update_profile);

module.exports = fuRouter;
