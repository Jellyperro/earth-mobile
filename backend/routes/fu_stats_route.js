/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 统计路由
 */
const fuExpress = require('express');
const fuRouter = fuExpress.Router();
const fuStatsController = require('../controllers/fu_stats_controller');

fuRouter.get('/overview', fuStatsController.fu_get_overview);

module.exports = fuRouter;
