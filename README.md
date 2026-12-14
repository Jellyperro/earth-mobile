<!--
姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
-->

# 地球观测站 / TERRA OBSERVATORY

- **学号**：24001010929
- **姓名**：傅若涵
- **项目名称**：地球观测站 / TERRA OBSERVATORY
- **项目类别**：自选（地球观测科普站，中文仿站）
- **技术架构**：路径 A —— 原生 HTML / CSS / JavaScript + Node.js + Express + MySQL

## 项目简介

一个以卫星对地观测为主题的中文科普网站。站点从轨道高度回望地球，围绕地球全景、大气与气候、野火监测、海洋与水体、冰川与极地、火山与地质、城市与人类、极光与夜空八个方向，提供卫星影像浏览、科普文章阅读、收藏与评论等功能，帮助读者理解遥感影像背后的科学信息。

## 技术架构

| 层次 | 技术选型 |
| --- | --- |
| 前端 | 原生 HTML、CSS、JavaScript，不使用任何第三方框架 |
| 后端 | Node.js + Express，RESTful + MVC 风格，端口 9929 |
| 数据库 | MySQL，库名 `fu_terra_observatory`，字符集 `utf8mb4` |
| 静态资源 | 全部本地存放，无任何 CDN 引用 |

## 目录结构

```
.
├── frontend/                        # 前端（原生 HTML / CSS / JS）
│   ├── css/                         # 全站样式
│   ├── js/                          # 页面脚本与公共工具
│   ├── images/                      # 本地图片资源（卫星影像）
│   └── fonts/                       # 图标字体目录（预留）
├── backend/                         # 后端（Express，MVC 风格）
│   ├── app.js                       # 应用入口，端口 9929
│   ├── config/                      # 数据库连接池
│   ├── models/                      # 数据访问层
│   ├── controllers/                 # 控制器
│   ├── routes/                      # 路由
│   ├── utils/                       # 统一响应与参数工具
│   ├── 24001010929-傅若涵-interface.md              # 接口变更记录
│   ├── 24001010929-傅若涵-database.md               # 数据库变更记录（可逐条重建）
│   ├── 24001010929-傅若涵.sql     # 完整可执行的重建 SQL
│   └── .env                         # 数据库凭据（不纳入版本控制）
├── 24001010929-傅若涵-prompt.md               # 开发指令记录
├── AGENTS.md                        # 项目开发规则
└── README.md
```

## 数据表

| 表名 | 说明 |
| --- | --- |
| `fu_users` | 用户（管理员与普通用户） |
| `fu_tokens` | 登录令牌 |
| `fu_categories` | 观测分类（8 类） |
| `fu_images` | 卫星影像（标题、卫星、地点、拍摄日期、描述等） |
| `fu_stories` | 科普文章 |
| `fu_favorites` | 影像收藏 |
| `fu_comments` | 评论（影像 / 文章） |

## 本地运行

1. 在 `backend/` 下安装依赖（优先使用 cnpm，失败或超时改用 npm）：

   ```
   cd backend
   cnpm i
   ```

   如失败或超时：

   ```
   cd backend
   npm i
   ```

2. 在 `backend/.env` 中配置数据库连接：

   ```
   DB_USER=root
   DB_PASSWORD=你的数据库密码
   DB_HOST=127.0.0.1
   DB_NAME=fu_terra_observatory
   ```

3. 按 `backend/24001010929-傅若涵-database.md` 中的 SQL 顺序执行（或直接整体执行 `backend/24001010929-傅若涵.sql`），完成建库、建表与测试数据插入。

4. 启动服务：

   ```
   cd backend
   node app.js
   ```

5. 浏览器访问 `http://localhost:9929`。

## 接口约定

所有接口以 `/api/` 为前缀，统一返回：

```json
{ "code": 0, "msg": "提示信息", "data": {} }
```

`code = 0` 表示成功，非 0 表示失败。详细接口说明见 `backend/24001010929-傅若涵-interface.md`。

健康检查接口 `GET /api/health` 返回：

```json
{ "code": 0, "msg": "ok", "data": { "fu_status": "running" } }
```

## 素材说明

站内图片、字体等素材全部存放于本地 `frontend/` 目录，页面不引用任何 CDN 资源，可在离线环境下完整浏览。

## 参考说明

站点版式与内容组织参考国际地球观测类科普站点的通用做法，所有文案、图片命名与数据库设计均为本项目原创，不涉及任何第三方品牌名称。

## 发布链接

- GitHub 仓库：https://github.com/Jellyperro/earth-mobile
