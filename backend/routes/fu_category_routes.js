/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 分类路由：/api/categories
 */
const fuExpress = require('express');
const fuCategoryController = require('../controllers/fu_category_controller');

const fuRouter = fuExpress.Router();

fuRouter.get('/', fuCategoryController.fu_list);

module.exports = fuRouter;
