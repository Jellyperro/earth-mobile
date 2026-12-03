/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 影像路由：/api/images
 */
const fuExpress = require('express');
const fuImageController = require('../controllers/fu_image_controller');

const fuRouter = fuExpress.Router();

fuRouter.get('/', fuImageController.fu_list);
fuRouter.get('/:id', fuImageController.fu_detail);

module.exports = fuRouter;
