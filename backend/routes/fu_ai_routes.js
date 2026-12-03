/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * AI 解读路由：/api/ai
 */
const fuExpress = require('express');
const fuAiController = require('../controllers/fu_ai_controller');
const { fu_auth_middleware } = require('../middlewares/fu_auth_middleware');

const fuRouter = fuExpress.Router();

fuRouter.post('/interpret', fu_auth_middleware, fuAiController.fu_interpret);

module.exports = fuRouter;
