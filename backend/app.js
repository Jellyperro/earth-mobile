/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 应用入口：Express 服务，静态托管 frontend 目录，提供 /api 前缀接口
 */
const fuPath = require('path');
require('dotenv').config({ path: fuPath.join(__dirname, '.env') });

const fuExpress = require('express');
const fuCors = require('cors');

const fuCategoryRoute = require('./routes/fu_category_route');
const fuSpeciesRoute = require('./routes/fu_species_route');
const fuArticleRoute = require('./routes/fu_article_route');
const fuCommentRoute = require('./routes/fu_comment_route');
const fuStatsRoute = require('./routes/fu_stats_route');
const fuUserRoute = require('./routes/fu_user_route');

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

// 业务接口
fuApp.use('/api/categories', fuCategoryRoute);
fuApp.use('/api/species', fuSpeciesRoute);
fuApp.use('/api/articles', fuArticleRoute);
fuApp.use('/api/comments', fuCommentRoute);
fuApp.use('/api/stats', fuStatsRoute);
fuApp.use('/api/users', fuUserRoute);

// 未匹配的接口
fuApp.use('/api', (fuReq, fuRes) => {
  fuRes.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一异常处理
fuApp.use((fuErr, fuReq, fuRes, fuNext) => {
  console.error('[服务异常]', fuErr);
  fuRes.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

fuApp.listen(fuPort, () => {
  console.log(`服务已启动：http://localhost:${fuPort}`);
});
