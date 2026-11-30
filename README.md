<!--
姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 户外生态自然科普

- **学号**：24001010929
- **姓名**：傅若涵
- **项目名称**：户外生态自然科普
- **项目类别**：自选（自然生态科普站）
- **技术栈**：原生 HTML / CSS / JavaScript + Node.js + Express + MySQL

## 项目简介

一个面向户外自然观察的科普网站，收录森林、湿地、草原、高山、水生、地质、气候、昆虫八类生态主题下的物种档案与科普文章，并提供分类检索、关键词搜索、详情浏览与文章评论功能。

## 目录结构

```
.
├── frontend/               # 前端（原生 HTML / CSS / JS）
│   ├── index.html          # 首页（含 Canvas 背景动画与页面导航）
│   ├── species.html        # 物种图鉴列表
│   ├── species-detail.html # 物种详情
│   ├── articles.html       # 科普文章列表
│   ├── article-detail.html # 文章详情与评论
│   ├── css/fu_style.css    # 全站样式
│   ├── js/                 # 页面脚本与公共工具
│   ├── images/             # 本地图片资源
│   └── fonts/              # 图标字体目录（预留）
├── backend/                # 后端（Express，MVC 风格）
│   ├── app.js              # 应用入口，端口 9929
│   ├── config/             # 数据库连接
│   ├── models/             # 数据访问层
│   ├── controllers/        # 控制器
│   ├── routes/             # 路由
│   ├── utils/              # 响应与参数工具
│   ├── fu_interface.md     # 接口变更记录
│   ├── fu_database.md      # 数据库变更记录（可重建数据库）
│   └── .env                # 数据库凭据（不纳入版本控制）
├── Furuohan_prompt.md      # 开发指令记录
├── AGENTS.md               # 项目开发规则
└── README.md
```

## 本地运行

1. 在 `backend/` 下安装依赖：

   ```
   cnpm i
   ```

   如失败或超时，改用 `npm i`。

2. 在 `backend/.env` 中配置数据库连接：

   ```
   DB_USER=root
   DB_PASSWORD=你的数据库密码
   DB_HOST=127.0.0.1
   DB_NAME=fu_nature_ecology
   ```

3. 按 `backend/fu_database.md` 中的 SQL 顺序执行，完成建库、建表与测试数据插入。

4. 启动服务：

   ```
   cd backend
   node app.js
   ```

5. 浏览器访问 `http://localhost:9929`。

## 接口约定

所有接口以 `/api/` 为前缀，统一返回：

```json
{ "code": 0, "msg": "请求成功", "data": {} }
```

详细接口说明见 `backend/fu_interface.md`。
