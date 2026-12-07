# Tasks

* [x] Task 1: 旧主题清理与项目骨架重建（全量替换）
  * [x] 删除旧前台页面：`species.html`、`species-detail.html`、`articles.html`、`article-detail.html`、`database.html` 及旧 `js/fu_*.js`（`index.html` 重写）
  * [x] 删除旧后端业务模块：species/articles/category/comment/stats/user/database 的 model/controller/route
  * [x] 更新 `backend/.env` 的 `DB_NAME=fu_terra_observatory`，保留 9929 端口与 `express.static` 托管
  * [x] 更新 `README.md` 框架（项目名「地球观测站」、技术架构、运行步骤）与 `AGENTS.md` 项目说明
  * [x] 建立品牌文案基线：站点名「地球观测站 / TERRA OBSERVATORY」，全项目不出现参考站点品牌名
  * 验证：`node backend/app.js` 可启动，旧路由 404，新目录结构就绪

* [x] Task 2: 数据库重建与测试数据
  * [x] 创建库 `fu_terra_observatory` 与新表 SQL：`fu_users`、`fu_tokens`、`fu_categories`、`fu_images`、`fu_stories`、`fu_favorites`、`fu_comments`
  * [x] 每表插入 ≥8 条真实业务数据（用户含 1 个管理员 `fu_admin / Fu@123456`）
  * [x] 追加 `backend/fu_database.md`（含旧表 DROP 说明，可按顺序重建）
  * [x] 导出 `backend/fu_terra_observatory.sql`
  * 验证：按文档顺序执行后表结构与数据齐全

* [ ] Task 3: 认证与鉴权模块
  * [ ] `fu_auth_service`：scrypt 加盐哈希、token 生成与校验
  * [ ] 接口：注册、登录、登出、获取资料；鉴权中间件（401）与管理员中间件（403）
  * [ ] 测试场景：重复用户名、错误密码、过期 token
  * 验证：curl 测试四类接口返回符合统一格式

* [ ] Task 4: 前台业务接口
  * [ ] 分类、影像列表/详情、故事列表/详情、聚合搜索接口（分页、筛选、关键词）
  * [ ] 收藏增删查、评论查询与发布
  * [ ] `POST /api/ai/interpret`：服务端 LLM 调用 + 8 秒超时 + 无密钥降级 + 结果缓存
  * [ ] 管理端：影像/故事/分类/用户 CRUD + 搜索 + 分页；`GET /api/admin/stats/overview`
  * 验证：逐个接口 curl 测试，写回 `fu_interface.md`

* [x] Task 5: 本地素材与依赖
  * [x] 生成 12 张本地图片（地球全景、飓风、野火、冰川、海洋、火山、城市夜景、卫星、极光等）保存到 `frontend/images/`，文件名为英文
  * [x] 创建 `frontend/fonts/icons.svg` 本地 SVG symbol 图标集（≥6 个图标）
  * [x] 下载 ECharts 到 `frontend/vendor/echarts.min.js`；下载失败则改用原生 Canvas 图表并在文档记录
  * 验证：`grep` 全站无 `http://`、`https://`、`cdn` 外链

* [x] Task 6: 前台公共层
  * [x] `css/fu_style.css`：深色天文观测风格设计系统（全中文排版、Grid/Flex）
  * [x] `js/fu_common.js`：请求封装、token 读写、401 拦截、页头页脚渲染、格式化工具
  * [x] 统一页头（含登录态）、页脚、返回顶部、滚动吸顶
  * 验证：任意页面结构完整、控制台无报错

* [x] Task 7: 首页
  * [x] 还原国际地球观测站点首页结构：全屏地球主视觉、标题区、推荐轮播
  * [x] 分类 tab、精选影像网格、最新故事、数据统计条
  * [x] canvas 星空粒子背景动画 + 卡片入场动画
  * 验证：轮播自动播放与指示点联动，数据来自接口

* [x] Task 8: 列表、详情与搜索页
  * [x] `images.html`：分类筛选、关键词搜索、分页、卡片悬停过渡
  * [x] `image-detail.html`：URL 传参、完整信息、AI 解读按钮、收藏、评论
  * [x] `stories.html` 与 `story-detail.html`：列表、正文、相关推荐
  * [x] `search.html`：聚合检索影像与故事
  * 验证：`?id=` 传参正确，非法 id 有空态

* [x] Task 9: 登录、注册与我的
  * [x] `login.html` / `register.html`：正则校验、错误提示、登录后跳转
  * [x] `profile.html`：资料卡、我的收藏、修改昵称、退出登录、管理端首页入口（含权限提示）
  * [x] 登录态持久化与未登录拦截
  * 验证：刷新保持登录；非管理员点击管理入口有提示

* [x] Task 10: 后台管理
  * [x] `admin/index.html` 仪表盘：统计卡片 + ECharts 图表（分类分布、近 7 天新增）
  * [x] `admin/images.html`、`admin/stories.html`、`admin/categories.html`、`admin/users.html`
  * [x] 每页：搜索、分页、新增/编辑模态框、删除二次确认
  * [x] 前端路由守卫：无 token 或非 admin 跳转登录
  * 验证：清除 token 后访问后台被拦截；CRUD 后列表实时刷新

* [x] Task 11: 动效与交互补齐
  * [x] 清点并补齐 ≥6 个 JS 效果（轮播、tab、搜索过滤、滚动监听、本地存储、表单校验、分页、模态框）
  * [x] 补齐 ≥3 处动画（canvas、transition、animation）
  * 验证：逐项在页面可触发，控制台无报错

* [x] Task 12: 文档与版本
  * [x] 追加 `Furuohan_prompt.md` 至 ≥10 条
  * [x] 完成 `fu_interface.md`、`fu_database.md`、`fu_terra_observatory.sql`
  * [x] 完成 `README.md`（项目概况、技术架构、本地运行步骤；不出现参考品牌名）
  * [x] Git 提交 ≥3 次（feat/fix/docs 前缀）
  * 验证：`git log` 提交信息规范，文档与代码一致

* [x] Task 13: 全站验收
  * [x] 逐页浏览器检查（10 个前台页 + 5 个后台页）
  * [x] 检查无 CDN、无 node\_modules 入库、无汉字文件名、全文无参考站点品牌名
  * [x] 对照 `checklist.md` 逐项自查并记录问题
  * 验证：全部检查项通过

# Task Dependencies

* Task 2 依赖 Task 1（目录与库名确定）
* Task 3、4 依赖 Task 2（表结构）
* Task 6 依赖 Task 5（素材）与 Task 4（接口）
* Task 7、8、9 依赖 Task 6
* Task 10 依赖 Task 3、4、6
* Task 11 可与 Task 7–10 并行补齐
* Task 12、13 依赖 Task 7–11
