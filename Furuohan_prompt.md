<!--
姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 开发指令记录（Furuohan_prompt.md）

> 每次向 AI 发出开发指令后追加记录，禁止覆盖已有内容。
> 格式：时间 | 提示词全文 | 大模型名称

---

## 2026-11-30 15:40 | DeepSeek-V4.1-Flash

**提示词全文：**

在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接（supabase和eecharts可以用）
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 9929（你的学号后3位），
  并以 express.static 托管 frontend/ 目录
  后端支持所有跨域访问。
- 后端依赖安装：优先 cnpm i 包名；失败或超时则使用 npm i 包名
- 数据库： MySQL （用户名root、密码：bc971003）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、
  DB_HOST、DB_NAME），不得出现在代码或 AGENTS.md 中；
  .env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 fu_ 开头
- 每个文件头部包含注释块：
  姓名：傅若涵 | 学号：24001010929 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- Furuohan_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/fu_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/fu_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败
## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log /
  console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外

---

## 2026-11-30 16:10 | DeepSeek-V4.1-Flash

**提示词全文：**

你看项目结构什么的都实现了吗给我把所有要求都实现

---

## 2026-11-30 16:40 | DeepSeek-V4.1-Flash

**提示词全文：**

快一点实现刚才的然后继续请初始化本项目：
1、git init +.gitignore （排除 node modules、.env) +首次提交
2、按AGENTS.md 规则创建前后端目录骨架、安装依赖、
3、创建前端首页index.html，包括姓名（傅若涵）、学号（24001010929）、项目名称（户外生态自然科普）、项目类别（自选），所有完成的html页面的超链接。有canvas背景动画。主体是页面链接导航。页面美观。
4、创建readme.md，在根目录下，包括学号、姓名。

---

## 2026-11-30 17:05 | DeepSeek-V4.1-Flash

**提示词全文：**

创建运行项目的bat文件，在根目录下，运行后跳转到前端首页，注意字符集

---

## 2026-11-30 17:30 | DeepSeek-V4.1-Flash

**提示词全文：**

创建database.html页面，输入用户名，密码，链接数据库，数据库使用mysql，成功和错误都有提示，默认用户名root，密码bc971003

---

## 2026-12-03 17:44 | DeepSeek-V4.1-Flash

**提示词全文：**

你在 Windows 项目 `c:\24001010929-傅若涵` 工作。项目是《高级网页设计I》三级项目「地球观测站 / TERRA OBSERVATORY」PC 端中文仿站（全项目不得出现参考站点品牌名）。前台首页、影像库、详情、故事、搜索、关于已完成，后端接口已实测通过。你只负责 **登录页、注册页、我的页面**，不要动后台页面（admin/*）与其它既有页面。

【必读】
- `AGENTS.md`、`README.md`、`backend/fu_interface.md` 中认证与收藏接口章节、`frontend/js/fu_common.js`（请求封装、token 读写、页头页脚注入、Toast/评论组件等）、`frontend/css/fu_style.css`（已有表单、按钮、卡片、状态提示、后台布局等通用类）、`frontend/index.html`（页面结构与引用方式）。
- 统一风格：深色天文观测站气质，复用已有 CSS 变量与组件类，不要另起炉灶。

【规范】
- 原生 HTML/CSS/JS，禁止第三方库与 CDN；页面引用 `css/fu_style.css` 与 `js/fu_common.js`。
- 文件头注释：HTML 用 `<!-- 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash -->`，JS 用对应注释块。
- 类名/变量/函数 `fu_` 前缀；HTML 文件名英文；viewport 正确；页头页脚复用 `fu_common.js` 注入（与其它页一致）。
- 控制台输出接口数据与错误。
- 如确有样式缺口，可在 `frontend/css/fu_style.css` **末尾追加**一段带分组注释的样式，不要修改已有规则。

【页面与功能】
1. `frontend/login.html` + `frontend/js/fu_login.js`
   - 居中卡片式登录表单：用户名、密码（显示/隐藏切换）、登录按钮、去注册链接、返回首页链接。
   - 校验：用户名 3–20 位字母/数字/下划线，密码 ≥6 位；错误就地提示。
   - 调 `POST /api/auth/login`；成功后把 `fu_token` 与 `fu_user` 写入 localStorage（键与 `fu_common.js` 保持一致），支持 `?redirect=xxx` 回跳（只允许站内相对地址，默认 `index.html`）。
   - 失败时展示后端 msg（如「用户名或密码错误」），按钮恢复可用。
2. `frontend/register.html` + `frontend/js/fu_register.js`
   - 字段：用户名、昵称、邮箱（选填但填了要校验格式）、密码、确认密码、同意条款复选框。
   - 校验：用户名规则同上、昵称 1–20 字、密码 ≥6 位且两次一致、必须勾选条款；逐项错误提示。
   - 调 `POST /api/auth/register`；若返回 fu_token 则直接写入登录态并跳 `index.html`，否则跳 `login.html`。
3. `frontend/profile.html` + `frontend/js/fu_profile.js`
   - 未登录（无 `fu_token`）立即跳 `login.html?redirect=profile.html`。
   - 调 `GET /api/auth/profile` 展示：头像（昵称首字圆形）、昵称、用户名、角色（管理员/普通用户）、邮箱、注册时间、收藏总数。
   - 资料编辑：昵称、邮箱可修改，调 `PUT /api/auth/profile`，成功后更新页面与 localStorage 中的 `fu_user`。
   - 「我的收藏」区域：调 `GET /api/favorites` 展示收藏影像卡片（图片、标题、分类、地点），支持「取消收藏」（`DELETE /api/favorites/:imageId`），空态友好。
   - **管理端首页入口**：显著位置的按钮/链接，`href="admin/index.html"`。当 `fu_user.fu_role === 'admin'` 时正常跳转；否则阻止跳转并提示「当前账号无管理权限，请使用管理员账号登录」（用页面提示或 Toast，不要用 alert）。
   - 「退出登录」：调 `POST /api/auth/logout`（失败也清除本地），清除 token 与用户信息，跳 `index.html`。

【测试（必须）】
- 在 `backend` 启动 `node app.js`（若端口被占用先结束占用进程）。
- 用 curl 验证：`/login.html`、`/register.html`、`/profile.html` 均 200；`POST /api/auth/login` 用 `fu_admin / Fu@123456` 成功、错误密码失败；带 token `GET /api/auth/profile`、`GET /api/favorites` 成功；`PUT /api/auth/profile` 改昵称后再改回原值。
- 检查三个页面无 http/https 外链，图标使用 `fonts/icons.svg#fu-icon-*`。
- 测试后停止服务。

【报告】中文：文件清单、三个页面区块说明、表单校验规则、管理端入口权限逻辑、curl 测试结果、遗留问题。

---

## 2026-12-03 17:53 | DeepSeek-V4.1-Flash

**提示词全文：**

你在 Windows 项目 `c:\24001010929-傅若涵` 工作。项目是《高级网页设计I》三级项目「地球观测站 / TERRA OBSERVATORY」（全项目不得出现参考机构品牌名）。前台 10 页与后端接口已完成，你只负责 **后台管理 5 个页面**（`frontend/admin/`），不要修改前台页面与后端代码。

【必读】
- `AGENTS.md`、`backend/fu_interface.md` 的管理端接口章节（务必逐个核对必填字段与返回结构）、`backend/controllers/fu_admin_controller.js`、`backend/models/` 相关模型。
- `frontend/js/fu_common.js`（fu_request、token、页头、Toast、分页/表格辅助）、`frontend/css/fu_style.css`（已有后台布局、统计卡片、表格、模态框、表单、按钮、分页、标签等通用类）。
- 管理员账号 `fu_admin / Fu@123456`（测试用，不要写进页面）。

【规范】
- 原生 HTML/CSS/JS，禁止 CDN；ECharts 使用本地 `frontend/vendor/echarts.min.js`（相对路径 `../vendor/echarts.min.js`）。
- 资源引用：`../css/fu_style.css`、`../js/fu_common.js`、`../fonts/icons.svg#fu-icon-*`、`../images/*.jpg`。
- 文件头注释：HTML `<!-- 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash -->`；JS 用对应注释块。
- 类名/变量/函数 `fu_` 前缀；HTML 文件名英文小写；viewport 正确；控制台输出接口数据与错误。
- 样式不足时只能在 `frontend/css/fu_style.css` 末尾追加带分组注释的规则，不得修改已有规则。

【统一后台框架】
- 每个后台页都要有：左侧固定侧边栏（站点名「地球观测站 · 管理端」+ 菜单：仪表盘、影像管理、故事管理、分类管理、用户管理、返回前台、退出登录）、顶部栏（当前页标题、管理员昵称、退出）。
- 权限守卫（每个页面加载即执行）：读取本地 token，调用 `GET /api/auth/profile` 校验；无 token 或失败跳 `../login.html?redirect=admin/xxx.html`；`fu_role !== 'admin'` 跳前台首页并提示（可用 sessionStorage 传提示，或直接显示拒绝页）。
- 通用工具：`js/fu_admin.js` 提供侧边栏渲染、守卫、Toast、确认弹窗、分页渲染、表格行操作绑定等；各页面脚本复用。

【页面与功能】
1. `admin/index.html` + `js/fu_admin_dashboard.js`
   - 数据来自 `GET /api/admin/stats/overview`：影像总数、故事总数、用户总数、收藏总数、总浏览量（fu_image_view_total）。
   - 图表 1：各分类影像数量（柱状图或饼图，数据 `fu_category_distribution`）。
   - 图表 2：近 7 天每日新增影像（折线/柱状，`fu_recent_days`）。
   - 另加「最新影像」简表（可调 `/api/admin/images?page=1&pageSize=5`）与快捷入口卡片。
   - 图表必须由接口数据驱动，禁止写死；ECharts 初始化失败时显示错误提示。
2. `admin/images.html` + `js/fu_admin_images.js`
   - 表格列：缩略图、标题、分类、卫星、地点、拍摄日期、浏览量、状态（上架/下架）、操作（编辑/删除）。
   - 顶部：关键词搜索（标题/地点）、分类筛选、新增按钮；分页。
   - 新增/编辑使用模态框：标题、分类下拉（`GET /api/categories`）、卫星、地点、拍摄日期（date）、图片路径（下拉可选 `../images` 下 13 个文件名，或文本输入）、简介（textarea）、状态。
   - 删除必须二次确认，成功后刷新列表并 Toast 提示。
3. `admin/stories.html` + `js/fu_admin_stories.js`
   - 表格列：标题、分类、作者、发布时间、浏览量、状态、操作；搜索 + 分类筛选 + 分页。
   - 新增/编辑模态框：标题、分类、摘要、正文（textarea ≥10 行）、封面（下拉选择本地图片）、发布时间、状态。
4. `admin/categories.html` + `js/fu_admin_categories.js`
   - 表格：ID、名称、slug、描述、排序、影像数、操作；搜索 + 分页。
   - 新增/编辑：名称、slug、描述、排序；删除二次确认，若后端返回「分类下存在影像」类错误需原文提示。
5. `admin/users.html` + `js/fu_admin_users.js`
   - 表格：ID、用户名、昵称、邮箱、角色、状态、注册时间、操作；搜索 + 分页。
   - 新增用户：用户名、密码、昵称、邮箱、角色；编辑：昵称、邮箱、角色、状态、可选重置密码；删除二次确认，禁止删除自己（后端会拦，仅做提示）。

【测试（必须）】
- 若 9929 有旧进程先结束，再在 `backend` 启动 `node app.js`。
- curl 验证 5 个后台页面与脚本均 200；用 admin token 调用 `GET /api/admin/stats/overview`、`/api/admin/images?page=1&pageSize=5`、`/api/admin/stories`、`/api/admin/categories`、`/api/admin/users`，确认 code=0 且字段与页面渲染逻辑匹配。
- 无 token 调管理接口应为 code 401（前端守卫依赖此）。
- 检查所有后台页面无 http/https 外链，ECharts 为本地路径。
- 测试完成后停止服务，测试数据恢复原状。

【报告】中文：文件清单、每页功能、守卫逻辑、图表数据来源、curl 测试结果、发现的问题与处理。

---

## 2026-12-07 15:55 | DeepSeek-V4.1-Flash

**提示词全文：**

把这个上面做到一模一样可以吗（附两张导航栏截图：当前站点头部与参考站点双行导航，要求按参考图还原头部布局）

---

## 2026-12-07 16:40 | DeepSeek-V4.1-Flash

**提示词全文：**

能否把前端和管理员端的区别增多并且告诉我区别在哪里

---

## 2026-12-07 16:55 | DeepSeek-V4.1-Flash

**提示词全文：**

网页打不开咋办

---

## 2026-12-07 17:20 | DeepSeek-V4.1-Flash

**提示词全文：**

检查一下指导书内的所有要求都实现了吗

---

## 2026-12-10 15:05 | DeepSeek-V4.1-Flash

**提示词全文：**

帮我打开这个网页

---

## 2026-12-10 15:20 | DeepSeek-V4.1-Flash

**提示词全文：**

根据项目内容填写项目报告，使用已有格式，不确定的地方标红，截图自己截

---

## 2026-12-12 10:30 | DeepSeek-V4.1-Flash

**提示词全文（密钥已脱敏）：**

我的项目题目：指定地球观测类科普站点的模仿和制作；git 仓库：https://github.com/Jellyperro/earth-mobile ；硅基流动 api-key（已写入 backend/.env，不在记录中保存）。附：①AI LLM 应用「卫星影像智能解读助手」设计方案（后端代理、中文科普解读、降级兜底）；②基于 Canvas 均值哈希 aHash 的影像相似度检索方案；③与评分项对应建议。要求核对以上内容是否都已实现，并把 LLM 实际调用用上面的 API 实现。

---

## 2026-12-12 11:40 | DeepSeek-V4.1-Flash

**提示词全文：**

我需要一个ai问答的界面在我的这个网站里请帮我检查是否实现了

---

## 2026-12-12 20:10 | DeepSeek-V4.1-Flash

**提示词全文：**

把我的word报告同步修改好了吗

---

## 2026-12-13 19:40 | DeepSeek-V4.1-Flash

**提示词全文：**

https://github.com/Jellyperro/earth-mobile 把内容分三次上传到这个仓库里

---

## 2026-12-13 20:36 | DeepSeek-V4.1-Flash

**提示词全文：**

需要（把报告中 Git 提交次数与推送状态更新为最新，并重新导出 PDF）

---

## 2026-12-13 20:58 | DeepSeek-V4.1-Flash

**提示词全文：**

c:/24001010929-傅若涵/font 根据这个文件夹里的图标要求我的主页有用到这些图标的模块，帮我放入并告诉我放在了哪些模块里

---

## 2026-12-13 21:13 | DeepSeek-V4.1-Flash

**提示词全文：**

好的，提交推送并更新报告截图
