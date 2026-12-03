/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 应用入口：Express 服务，静态托管 frontend 目录，提供 /api 前缀接口
 */
const fuPath = require('path');
require('dotenv').config({ path: fuPath.join(__dirname, '.env') });

const fuExpress = require('express');
const fuCors = require('cors');

const fuAuthRoutes = require('./routes/fu_auth_routes');
const fuCategoryRoutes = require('./routes/fu_category_routes');
const fuImageRoutes = require('./routes/fu_image_routes');
const fuStoryRoutes = require('./routes/fu_story_routes');
const fuSearchRoutes = require('./routes/fu_search_routes');
const fuFavoriteRoutes = require('./routes/fu_favorite_routes');
const fuCommentRoutes = require('./routes/fu_comment_routes');
const fuAiRoutes = require('./routes/fu_ai_routes');
const fuAdminRoutes = require('./routes/fu_admin_routes');

const fuApp = fuExpress();
const fuPort = 9929;

// 支持所有跨域访问
fuApp.use(fuCors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
fuApp.use(fuExpress.json());
fuApp.use(fuExpress.urlencoded({ extended: false }));

// 托管前端静态资源
fuApp.use(fuExpress.static(fuPath.join(__dirname, '..', 'frontend')));

// 健康检查
fuApp.get('/api/health', (fuReq, fuRes) => {
  fuRes.json({ code: 0, msg: 'ok', data: { fu_status: 'running' } });
});

// 业务接口
fuApp.use('/api/auth', fuAuthRoutes);
fuApp.use('/api/categories', fuCategoryRoutes);
fuApp.use('/api/images', fuImageRoutes);
fuApp.use('/api/stories', fuStoryRoutes);
fuApp.use('/api/search', fuSearchRoutes);
fuApp.use('/api/favorites', fuFavoriteRoutes);
fuApp.use('/api/comments', fuCommentRoutes);
fuApp.use('/api/ai', fuAiRoutes);
fuApp.use('/api/admin', fuAdminRoutes);

// 未匹配的接口
fuApp.use('/api', (fuReq, fuRes) => {
  fuRes.json({ code: 404, msg: '接口不存在', data: null });
});

// 统一异常处理
fuApp.use((fuErr, fuReq, fuRes, fuNext) => {
  console.error('[服务异常]', fuErr);
  if (fuErr && fuErr.type === 'entity.parse.failed') {
    return fuRes.json({ code: 400, msg: '请求体不是合法的 JSON', data: null });
  }
  fuRes.json({ code: 500, msg: '服务器内部错误', data: null });
});

fuApp.listen(fuPort, () => {
  console.log(`服务已启动：http://localhost:${fuPort}`);
});
