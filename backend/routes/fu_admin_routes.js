/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端路由：/api/admin（需登录 + 管理员权限）
 */
const fuExpress = require('express');
const fuAdminController = require('../controllers/fu_admin_controller');
const { fu_auth_middleware, fu_admin_middleware } = require('../middlewares/fu_auth_middleware');

const fuRouter = fuExpress.Router();

fuRouter.use(fu_auth_middleware, fu_admin_middleware);

// 影像管理
fuRouter.get('/images', fuAdminController.fu_image_list);
fuRouter.post('/images', fuAdminController.fu_image_create);
fuRouter.put('/images/:id', fuAdminController.fu_image_update);
fuRouter.delete('/images/:id', fuAdminController.fu_image_remove);

// 故事管理
fuRouter.get('/stories', fuAdminController.fu_story_list);
fuRouter.post('/stories', fuAdminController.fu_story_create);
fuRouter.put('/stories/:id', fuAdminController.fu_story_update);
fuRouter.delete('/stories/:id', fuAdminController.fu_story_remove);

// 分类管理
fuRouter.get('/categories', fuAdminController.fu_category_list);
fuRouter.post('/categories', fuAdminController.fu_category_create);
fuRouter.put('/categories/:id', fuAdminController.fu_category_update);
fuRouter.delete('/categories/:id', fuAdminController.fu_category_remove);

// 用户管理
fuRouter.get('/users', fuAdminController.fu_user_list);
fuRouter.post('/users', fuAdminController.fu_user_create);
fuRouter.put('/users/:id', fuAdminController.fu_user_update);
fuRouter.delete('/users/:id', fuAdminController.fu_user_remove);

// 数据总览
fuRouter.get('/stats/overview', fuAdminController.fu_stats_overview);

module.exports = fuRouter;
