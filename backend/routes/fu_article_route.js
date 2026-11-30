/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章路由
 */
const fuExpress = require('express');
const fuRouter = fuExpress.Router();
const fuArticleController = require('../controllers/fu_article_controller');

fuRouter.get('/', fuArticleController.fu_list_articles);
fuRouter.get('/:id([0-9]+)/comments', fuArticleController.fu_list_article_comments);
fuRouter.get('/:id([0-9]+)', fuArticleController.fu_get_article_detail);

module.exports = fuRouter;
