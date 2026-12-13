/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-12 | 大模型：DeepSeek-V4.1-Flash
 * AI 路由：/api/ai（解读需登录，问答公开访问）
 */
const fuExpress = require('express');
const fuAiController = require('../controllers/fu_ai_controller');
const { fu_auth_middleware } = require('../middlewares/fu_auth_middleware');

const fuRouter = fuExpress.Router();

fuRouter.post('/interpret', fu_auth_middleware, fuAiController.fu_interpret);
fuRouter.post('/chat', fuAiController.fu_ai_chat);

module.exports = fuRouter;
