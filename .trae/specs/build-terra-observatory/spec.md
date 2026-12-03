# 地球观测站仿站重构 Spec

## Why

《高级网页设计 I》三级项目要求完成 8 个以上前台页面、真实后端 + 真实数据库（路径 A）、登录注册与鉴权、至少 3 个实体的后台 CRUD、仪表盘、LLM 调用与完整文档。当前项目为「户外生态自然科普」，主题不符且缺少登录注册、后台管理、仪表盘、LLM 等评分项，需要按国际知名地球观测科普站点的视觉与信息架构全量重构，并建立自有品牌「地球观测站 / TERRA OBSERVATORY」。

## What Changes

- **BREAKING**：删除现有「户外生态自然科普」全部前台页面（index/species/articles/database 等）、对应后端业务模块与旧数据表，主题全量替换为「地球观测站」中文仿站。
- **品牌约定**：站点名称统一为「地球观测站」，英文标识 `TERRA OBSERVATORY`；项目代码、页面文案、数据库名、文档中一律不出现参考站点的品牌名，参考对象仅以「国际地球观测类科普站点」表述。
- 采用路径 A：Node.js + Express + MySQL（真实数据库），保留 `fu_` 命名前缀与 Express 基础设施，数据库名 `fu_terra_observatory`。
- 前台共 10 个 PC 页面（全中文界面）：首页、影像库列表、影像详情、故事列表、故事详情、搜索结果、登录、注册、我的、关于。
- 我的页面增加「管理端首页」入口链接（`/admin/index.html`），非管理员点击给出权限提示。
- 后台 5 个管理页面：仪表盘、影像管理、故事管理、分类管理、用户管理；4 个实体完整 CRUD + 搜索 + 分页；接口统一 token 鉴权，未登录返回 401。
- 认证：注册、登录、登出、登录态保持（token 存 localStorage + `fu_tokens` 表），密码使用 Node 内置 `crypto.scrypt` 加盐哈希存储。
- 仪表盘使用本地 ECharts（下载到 `frontend/vendor/`），数据来自统计接口；下载失败则用原生 Canvas 绘制，数据仍来自接口。
- 新增 LLM「AI 影像解读」：`POST /api/ai/interpret` 服务端调用 OpenAI 兼容接口，密钥仅存 `backend/.env`；无密钥或调用失败时降级为本地模板解读，保证功能可运行。
- 图片素材全部本地生成，图标使用本地 SVG symbol 图标集（≥6 个，使用 ≥3 处），全站禁止 CDN。
- 文档：追加 `Furuohan_prompt.md`（≥10 条）、`backend/fu_interface.md`、`backend/fu_database.md`，导出 `backend/fu_terra_observatory.sql`；重写 `README.md`；Git 提交 ≥3 次。

## Impact

- Affected specs：网站前台、认证与权限、后台管理、数据接口、仪表盘、LLM 集成、文档与发布。
- Affected code：`frontend/`（全部页面、样式、脚本）、`backend/`（models/controllers/routes/middlewares）、MySQL 数据库（库名 `fu_terra_observatory`）、`README.md`、`AGENTS.md`（补充项目说明）。
- 保持不变：`fu_` 命名前缀、统一响应 `{ code, msg, data }`、端口 9929、`express.static` 托管、`.env` 凭据约定。

## ADDED Requirements

### Requirement: 前台页面与还原度

系统 SHALL 提供 10 个 PC 前台页面，全部中文界面，每页含页头、主体、页脚，`viewport` 正确，引用统一的 `css/fu_style.css`，文件头注释含姓名/学号/时间/大模型。

| 页面文件 | 页面名称 | 层级 | 说明 |
| --- | --- | --- | --- |
| index.html | 首页 | 一级 | 还原国际地球观测站点的首页布局：全屏地球主视觉 + 轮播推荐 + 分类 tab + 精选影像 + 最新故事 |
| images.html | 影像库 | 二级 | 分类筛选、关键词搜索、卡片列表、分页 |
| image-detail.html | 影像详情 | 三级 | URL `?id=` 传参，卫星/拍摄时间/地点/简介/AI 解读/收藏/评论 |
| stories.html | 地球故事 | 二级 | 文章列表 + 分类筛选 + 分页 |
| story-detail.html | 故事详情 | 三级 | URL 传参，正文段落、作者、发布时间、相关推荐 |
| search.html | 搜索结果 | 自选 | 聚合影像与故事搜索结果 |
| login.html | 登录 | 必选 | 表单校验、登录、状态保持 |
| register.html | 注册 | 必选 | 用户名唯一性、密码强度校验 |
| profile.html | 我的 | 必选 | 用户信息、我的收藏、管理端首页入口 |
| about.html | 关于 | 自选 | 站点介绍、数据来源说明 |

#### Scenario: 影像详情 URL 传参
- **WHEN** 用户从列表点击某条影像进入 `image-detail.html?id=3`
- **THEN** 页面从 `location.search` 解析 id 并调用详情接口，展示比列表更完整的字段，非法 id 显示友好空态

#### Scenario: 未登录访问我的页面
- **WHEN** 未登录用户直接打开 `profile.html`
- **THEN** 页面拦截并跳转 `login.html?redirect=profile.html`

### Requirement: 数据模型（路径 A）

系统 SHALL 在 MySQL 库 `fu_terra_observatory` 中建立 7 张表，全部 `fu_` 前缀，每表插入不少于 8 条真实业务测试数据：

- `fu_users`：账号、密码哈希、昵称、邮箱、角色（admin/user）、头像、创建时间
- `fu_tokens`：登录令牌、用户 id、过期时间
- `fu_categories`：分类名、别名、描述、排序
- `fu_images`：标题、分类、卫星、拍摄时间、地点、简介、图片路径、浏览量、AI 解读、状态
- `fu_stories`：标题、分类、摘要、正文、封面、作者、发布时间、浏览量、状态
- `fu_favorites`：用户 id、影像 id、创建时间
- `fu_comments`：目标类型（image/story）、目标 id、用户 id、内容、创建时间

#### Scenario: 数据库可重建
- **WHEN** 在新机器上按 `backend/fu_database.md` 顺序执行 SQL
- **THEN** 可完整重建库、表与测试数据，无需额外手工步骤

### Requirement: 前台数据接口

系统 SHALL 提供不少于 10 个前台接口，RESTful 风格，统一返回 `{ code, msg, data }`，包含列表、详情、搜索：

- `GET /api/categories`
- `GET /api/images?page=&pageSize=&categoryId=&keyword=&sort=`
- `GET /api/images/:id`
- `GET /api/stories?page=&pageSize=&categoryId=`
- `GET /api/stories/:id`
- `GET /api/search?keyword=&page=`
- `POST /api/auth/register`、`POST /api/auth/login`、`POST /api/auth/logout`
- `GET /api/auth/profile`（需 token）
- `GET /api/favorites`、`POST /api/favorites`、`DELETE /api/favorites/:imageId`（需 token）
- `GET /api/comments?targetType=&targetId=`、`POST /api/comments`（发布需 token）
- `POST /api/ai/interpret`（需登录）

#### Scenario: 搜索过滤
- **WHEN** 列表页输入关键词并回车
- **THEN** 调用列表/搜索接口，返回匹配数据并显示分页与总数

### Requirement: 登录注册与鉴权

系统 SHALL 实现登录、注册页面及接口，密码使用 `crypto.scrypt` 加盐哈希，登录成功返回 token 并写入 `fu_tokens`；前端将 token 存 localStorage，请求头携带 `Authorization: Bearer <token>`；受保护接口未登录返回 401，前端统一拦截跳转登录。

#### Scenario: 登录态保持
- **WHEN** 用户登录后刷新页面
- **THEN** 仍保持登录状态，页头显示昵称

#### Scenario: 管理接口拦截
- **WHEN** 清除 token 后请求 `/api/admin/images`
- **THEN** 返回 `{ code: 401, msg: "未登录或登录已过期", data: null }`

### Requirement: 我的页面与管理端入口

系统 SHALL 在 `profile.html` 展示用户资料、收藏影像列表，并提供指向 `admin/index.html` 的「管理端首页」入口；非管理员点击时提示「当前账号无管理权限，请使用管理员账号登录」。

#### Scenario: 管理员进入后台
- **WHEN** admin 角色用户在「我的」页面点击管理端首页
- **THEN** 跳转 `admin/index.html`，仪表盘加载统计数据

### Requirement: 后台管理

系统 SHALL 提供 5 个后台页面（`admin/index.html`、`admin/images.html`、`admin/stories.html`、`admin/categories.html`、`admin/users.html`），对影像、故事、分类、用户 4 个实体实现列表、搜索、分页、新增、编辑、删除；页面加载与接口请求均校验 token 与 admin 角色；删除操作需二次确认。

#### Scenario: 影像新增
- **WHEN** 管理员在影像管理页填写表单并提交
- **THEN** 调用 `POST /api/admin/images` 创建成功，列表刷新可见新记录

#### Scenario: 分页与搜索
- **WHEN** 管理员在故事管理页输入关键词并翻页
- **THEN** 列表按关键词过滤且分页正确显示总数

### Requirement: 仪表盘图表

系统 SHALL 提供 `/api/admin/stats/overview` 统计接口，返回影像总数、故事总数、用户总数、收藏总数、各分类影像数量、近 7 天新增数量；仪表盘用 ECharts（本地文件）绘制至少 1 张图表，数据不得写死。

#### Scenario: 图表真实数据
- **WHEN** 打开后台首页
- **THEN** 图表数据来自统计接口，Network 面板可见该请求

### Requirement: 动效与交互

系统 SHALL 实现不少于 6 个 JavaScript 效果（轮播图、tab 选项卡、搜索过滤、滚动监听/吸顶、本地存储、表单校验、分页、模态框等）与不少于 3 处动画（canvas 粒子背景、transition、animation，至少覆盖 2 种）。

#### Scenario: 首页轮播
- **WHEN** 首页加载后停留 5 秒或点击指示点
- **THEN** 推荐位平滑切换，指示点状态同步

### Requirement: LLM 影像解读

系统 SHALL 在影像详情页提供「AI 解读」按钮，调用 `POST /api/ai/interpret`；服务端使用 `.env` 中的 OpenAI 兼容配置（`LLM_BASE_URL`、`LLM_API_KEY`、`LLM_MODEL`）生成 120–200 字中文解读并缓存到 `fu_images.fu_ai_summary`；无密钥或调用超时（8 秒）时返回本地模板解读，接口仍返回成功。

#### Scenario: 无密钥降级
- **WHEN** `.env` 未配置 LLM_API_KEY
- **THEN** 接口返回模板解读，页面正常展示并提示「当前为本地解读模式」

### Requirement: 静态资源本地化

系统 SHALL 保证所有图片、图标、字体、脚本、样式均在本地，无任何 CDN 引用；自定义 SVG 图标不少于 6 个、页面使用不少于 3 处；图片由本地生成并保存到 `frontend/images/`，禁止带文字的截图充当页面图片。

#### Scenario: 无外链检查
- **WHEN** 全站搜索 `http://`、`https://`、`cdn`
- **THEN** 除注释与文档示例外无外部资源引用

### Requirement: 文档与版本管理

系统 SHALL 追加记录：`Furuohan_prompt.md`（≥10 条，含时间/提示词全文/模型）、`backend/fu_interface.md`（接口路径、方法、参数、响应示例、修改时间）、`backend/fu_database.md`（建表与测试数据 SQL，可重建）；导出 `backend/fu_terra_observatory.sql`；重写 `README.md`（项目概况、技术架构、运行步骤、参考站点说明但不出现参考品牌名）；Git 提交不少于 3 次且信息规范。

#### Scenario: 文档与代码一致
- **WHEN** 按接口文档逐个测试接口
- **THEN** 请求参数与响应结构与文档一致

## MODIFIED Requirements

### Requirement: 统一响应格式

所有接口统一返回 `{ "code": 0, "msg": "提示信息", "data": {} }`，成功 `code=0`，未登录 `code=401`，业务错误非 0；不再使用旧主题的 `/api/species`、`/api/articles` 接口。

### Requirement: 项目命名与注释

所有 CSS 类名、JS 变量/函数、数据库表与字段继续以 `fu_` 开头；每个文件头部保留「姓名：傅若涵 | 学号：24001010929 | 时间 | 大模型」注释块；HTML 文件名全部英文，项目内不出现参考站点品牌名。

## REMOVED Requirements

### Requirement: 户外生态自然科普主题

**Reason**：课题变更为地球观测站仿站，旧页面、旧接口、旧数据表与本项目无关，保留会按评分项「项目中有无关文件」扣分。

**Migration**：删除 `frontend/species*.html`、`articles*.html`、`database.html` 及相关脚本与图片；删除后端 species/articles/category/comment/stats/user/database 模块；在 `fu_database.md` 追加 `DROP TABLE` 与新建表 SQL；数据库切换到 `fu_terra_observatory`。
