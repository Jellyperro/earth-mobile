/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 收藏路由：/api/favorites
 */
const fuExpress = require('express');
const fuFavoriteController = require('../controllers/fu_favorite_controller');
const { fu_auth_middleware } = require('../middlewares/fu_auth_middleware');

const fuRouter = fuExpress.Router();

fuRouter.use(fu_auth_middleware);
fuRouter.get('/', fuFavoriteController.fu_list);
fuRouter.post('/', fuFavoriteController.fu_create);
fuRouter.delete('/:imageId', fuFavoriteController.fu_remove);

module.exports = fuRouter;
