/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 故事路由：/api/stories
 */
const fuExpress = require('express');
const fuStoryController = require('../controllers/fu_story_controller');

const fuRouter = fuExpress.Router();

fuRouter.get('/', fuStoryController.fu_list);
fuRouter.get('/:id', fuStoryController.fu_detail);

module.exports = fuRouter;
