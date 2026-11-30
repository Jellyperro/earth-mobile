/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 生态分类路由
 */
const fuExpress = require('express');
const fuRouter = fuExpress.Router();
const fuCategoryController = require('../controllers/fu_category_controller');

fuRouter.get('/', fuCategoryController.fu_list_categories);

module.exports = fuRouter;
