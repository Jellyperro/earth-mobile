/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 物种科普路由
 */
const fuExpress = require('express');
const fuRouter = fuExpress.Router();
const fuSpeciesController = require('../controllers/fu_species_controller');

fuRouter.get('/', fuSpeciesController.fu_list_species);
fuRouter.get('/:id', fuSpeciesController.fu_get_species_detail);

module.exports = fuRouter;
