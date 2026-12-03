/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 搜索路由：/api/search
 */
const fuExpress = require('express');
const fuSearchController = require('../controllers/fu_search_controller');

const fuRouter = fuExpress.Router();

fuRouter.get('/', fuSearchController.fu_search);

module.exports = fuRouter;
