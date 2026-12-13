<!--
姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
-->

# 接口变更记录（fu_interface.md）

> 每次创建或修改接口后追加记录，禁止覆盖已有内容。
> 服务地址：`http://localhost:9929`，所有接口以 `/api/` 为前缀。
> 统一响应：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功。

---

## 2026-11-30 初始化全部接口

### 1. 获取生态分类列表

- 接口路径：`/api/categories`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 2,
    "fu_list": [
      { "fu_id": 1, "fu_name": "森林生态", "fu_code": "fu_forest", "fu_icon": "tree", "fu_description": "以乔木为主体……", "fu_sort": 1, "fu_created_at": "2026-11-30T08:00:00.000Z" },
      { "fu_id": 2, "fu_name": "湿地生态", "fu_code": "fu_wetland", "fu_icon": "water", "fu_description": "常年或季节性积水……", "fu_sort": 2, "fu_created_at": "2026-11-30T08:00:00.000Z" }
    ]
  }
}
```

- 修改时间：2026-11-30

---

### 2. 获取物种列表（分页/筛选/搜索）

- 接口路径：`/api/species`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 8，最大 50 |
| categoryId | number | 否 | 生态分类编号 |
| keyword | string | 否 | 匹配物种名/学名/栖息地 |
| sort | string | 否 | `hot` 按浏览量排序，默认按编号 |

- 请求示例：`/api/species?page=1&pageSize=4&categoryId=1&keyword=熊猫&sort=hot`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 3,
    "fu_page": 1,
    "fu_page_size": 4,
    "fu_list": [
      {
        "fu_id": 1,
        "fu_name": "大熊猫",
        "fu_scientific_name": "Ailuropoda melanoleuca",
        "fu_habitat": "四川、陕西、甘肃海拔 1200-3400 米的竹林",
        "fu_protection_level": "国家一级保护野生动物",
        "fu_intro": "大熊猫是中国的特有物种……",
        "fu_image": "/images/fu_species_panda.jpg",
        "fu_view_count": 1863,
        "fu_created_at": "2026-11-30T08:00:00.000Z",
        "fu_category_id": 1,
        "fu_category_name": "森林生态"
      }
    ]
  }
}
```

- 修改时间：2026-11-30

---

### 3. 获取物种详情

- 接口路径：`/api/species/:id`
- HTTP 方法：`GET`
- 请求参数：路径参数 `id`，示例 `/api/species/1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_id": 1,
    "fu_name": "大熊猫",
    "fu_scientific_name": "Ailuropoda melanoleuca",
    "fu_habitat": "四川、陕西、甘肃海拔 1200-3400 米的竹林",
    "fu_protection_level": "国家一级保护野生动物",
    "fu_intro": "大熊猫是中国的特有物种……",
    "fu_image": "/images/fu_species_panda.jpg",
    "fu_view_count": 1864,
    "fu_created_at": "2026-11-30T08:00:00.000Z",
    "fu_category_id": 1,
    "fu_category_name": "森林生态",
    "fu_category_description": "以乔木为主体……"
  }
}
```

- 失败示例：`{"code": 404, "msg": "未找到该物种", "data": null}`
- 修改时间：2026-11-30

---

### 4. 获取科普文章列表（分页/筛选/搜索）

- 接口路径：`/api/articles`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 8，最大 50 |
| categoryId | number | 否 | 生态分类编号 |
| keyword | string | 否 | 匹配标题或摘要 |
| sort | string | 否 | `hot` 按浏览量排序，默认按发布时间倒序 |

- 请求示例：`/api/articles?page=1&pageSize=3&categoryId=2`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 1,
    "fu_page": 1,
    "fu_page_size": 3,
    "fu_list": [
      {
        "fu_id": 2,
        "fu_title": "湿地观鸟入门：从一副望远镜开始",
        "fu_summary": "选择望远镜、练习对焦、记录物候……",
        "fu_cover": "/images/fu_species_crane.jpg",
        "fu_view_count": 1420,
        "fu_published_at": "2026-04-02T18:10:00.000Z",
        "fu_created_at": "2026-11-30T08:00:00.000Z",
        "fu_author_name": "山野领队",
        "fu_category_id": 2,
        "fu_category_name": "湿地生态"
      }
    ]
  }
}
```

- 修改时间：2026-11-30

---

### 5. 获取文章详情

- 接口路径：`/api/articles/:id`
- HTTP 方法：`GET`
- 请求参数：路径参数 `id`，示例 `/api/articles/1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_id": 1,
    "fu_title": "走进秦岭：大熊猫栖息地的四季",
    "fu_summary": "从春日的低海拔竹笋到冬日的雪地足迹……",
    "fu_content": "秦岭是南北气候的分界线……\n\n春季它们偏爱低海拔的巴山木竹……",
    "fu_cover": "/images/fu_species_panda.jpg",
    "fu_view_count": 1861,
    "fu_published_at": "2026-03-12T09:30:00.000Z",
    "fu_created_at": "2026-11-30T08:00:00.000Z",
    "fu_author_name": "林溪",
    "fu_author_role": "editor",
    "fu_category_id": 1,
    "fu_category_name": "森林生态"
  }
}
```

- 失败示例：`{"code": 404, "msg": "未找到该文章", "data": null}`
- 修改时间：2026-11-30

---

### 6. 获取某篇文章的评论列表

- 接口路径：`/api/articles/:id/comments`
- HTTP 方法：`GET`
- 请求参数：路径参数 `id`，示例 `/api/articles/1/comments`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 2,
    "fu_list": [
      {
        "fu_id": 1,
        "fu_article_id": 1,
        "fu_content": "去年在秦岭也见过被啃过的竹茬，那种痕迹真的很好辨认。",
        "fu_like_count": 12,
        "fu_created_at": "2026-03-13T10:12:00.000Z",
        "fu_user_name": "清风",
        "fu_user_avatar": ""
      }
    ]
  }
}
```

- 修改时间：2026-11-30

---

### 7. 按文章编号查询评论

- 接口路径：`/api/comments`
- HTTP 方法：`GET`
- 请求参数：`articleId`（必填），示例 `/api/comments?articleId=1`
- 响应示例：同接口 6
- 修改时间：2026-11-30

---

### 8. 发表评论

- 接口路径：`/api/comments`
- HTTP 方法：`POST`
- 请求参数（application/json）：

```json
{
  "articleId": 1,
  "userId": 4,
  "content": "写得很清楚，明年春天想去秦岭看看。"
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "评论发表成功",
  "data": {
    "fu_id": 11,
    "fu_article_id": 1,
    "fu_content": "写得很清楚，明年春天想去秦岭看看。",
    "fu_like_count": 0,
    "fu_created_at": "2026-11-30T09:20:00.000Z",
    "fu_user_name": "清风",
    "fu_user_avatar": ""
  }
}
```

- 失败示例：`{"code": 400, "msg": "评论内容不能为空", "data": null}`
- 修改时间：2026-11-30

---

### 9. 获取首页统计数据

- 接口路径：`/api/stats/overview`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_category_count": 8,
    "fu_species_count": 8,
    "fu_article_count": 8,
    "fu_view_count": 11181
  }
}
```

- 修改时间：2026-11-30

---

### 10. 获取用户列表（用于评论身份选择）

- 接口路径：`/api/users`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 8,
    "fu_list": [
      { "fu_id": 1, "fu_nickname": "傅若涵", "fu_role": "admin", "fu_created_at": "2026-11-30T08:00:00.000Z" },
      { "fu_id": 2, "fu_nickname": "林溪", "fu_role": "editor", "fu_created_at": "2026-11-30T08:00:00.000Z" }
    ]
  }
}
```

- 修改时间：2026-11-30

---

## 2026-11-30 新增数据库连接测试接口

### 11. 测试 MySQL 数据库连接

- 接口路径：`/api/database/test`
- HTTP 方法：`POST`
- 请求参数（application/json）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| user | string | 是 | MySQL 用户名 |
| password | string | 否 | MySQL 密码，可为空 |
| host | string | 否 | 主机地址，默认 127.0.0.1 |
| database | string | 否 | 数据库名，指定后返回该库的数据表概况 |

- 请求示例：

```json
{
  "user": "root",
  "password": "你的数据库密码",
  "host": "127.0.0.1",
  "database": "fu_nature_ecology"
}
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "数据库连接成功",
  "data": {
    "fu_host": "127.0.0.1",
    "fu_user": "root",
    "fu_version": "8.0.30",
    "fu_database": "fu_nature_ecology",
    "fu_table_total": 5,
    "fu_tables": [
      { "fu_name": "fu_articles", "fu_rows": 8 },
      { "fu_name": "fu_categories", "fu_rows": 8 },
      { "fu_name": "fu_comments", "fu_rows": 10 },
      { "fu_name": "fu_species", "fu_rows": 8 },
      { "fu_name": "fu_users", "fu_rows": 8 }
    ]
  }
}
```

- 失败响应示例：

```json
{ "code": 1, "msg": "用户名或密码错误，请检查后重试", "data": null }
```

- 常见错误提示：用户名或密码错误、指定数据库不存在、无访问权限、无法连接到 MySQL 服务、连接超时
- 修改时间：2026-11-30

---

## 2026-12-03 重构为「地球观测站 / TERRA OBSERVATORY」：旧接口下线，新增健康检查

> 旧主题（species、article、category、comment、stats、user、database）的接口与路由已全部下线，后续按新主题重新设计。

### 1. 健康检查

- 接口路径：`/api/health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{ "code": 0, "msg": "ok", "data": { "fu_status": "running" } }
```

### 2. 未匹配的 /api 接口

- 接口路径：`/api/*`
- HTTP 方法：任意
- 请求参数：无
- 响应示例（HTTP 404）：

```json
{ "code": 404, "msg": "接口不存在", "data": null }
```

---

## 2026-12-03 完成后端接口层（认证 / 内容 / 收藏评论 / AI 解读 / 管理端）

> 新增文件：`utils/fu_auth.js`、`utils/fu_validate.js`、`middlewares/fu_auth_middleware.js`、`models/*`、`controllers/*`、`routes/*`，并在 `app.js` 挂载全部路由。
> 统一响应 `{ code, msg, data }`，HTTP 状态固定为 200，业务状态由 code 表达：`0` 成功、`400` 参数错误、`401` 未登录、`403` 无权限、`404` 不存在、`500` 服务器错误。
> 需登录的接口通过请求头 `Authorization: Bearer <fu_token>` 传递令牌，令牌有效期 7 天。
> `.env` 新增空占位：`LLM_BASE_URL=`、`LLM_API_KEY=`、`LLM_MODEL=`。

### 认证模块

#### 1. 用户注册

- 接口路径：`/api/auth/register`
- HTTP 方法：`POST`
- 请求参数（application/json）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 3-20 位字母、数字或下划线，唯一 |
| password | string | 是 | 不少于 6 位 |
| nickname | string | 是 | 1-20 个字符 |
| email | string | 否 | 邮箱，格式需正确 |

- 请求示例：

```json
{ "username": "fu_newuser", "password": "123456", "nickname": "新观测者", "email": "fu_newuser@terra-observatory.cn" }
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "fu_token": "9f1c...64位十六进制",
    "fu_expires_at": "2026-12-10T10:00:00.000Z",
    "fu_user": {
      "fu_id": 9,
      "fu_username": "fu_newuser",
      "fu_nickname": "新观测者",
      "fu_email": "fu_newuser@terra-observatory.cn",
      "fu_role": "user",
      "fu_avatar": "",
      "fu_status": 1,
      "fu_created_at": "2026-12-03 18:00:00"
    }
  }
}
```

- 失败示例：`{"code": 400, "msg": "用户名已被注册", "data": null}`
- 修改时间：2026-12-03

---

#### 2. 用户登录

- 接口路径：`/api/auth/login`
- HTTP 方法：`POST`
- 请求参数（application/json）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 登录账号 |
| password | string | 是 | 登录密码 |

- 请求示例：

```json
{ "username": "fu_admin", "password": "Fu@123456" }
```

- 成功响应示例：同注册接口，`msg` 为「登录成功」，返回 `fu_token`、`fu_expires_at`、`fu_user`（不含密码）。
- 失败示例：`{"code": 400, "msg": "用户名或密码错误", "data": null}`；账号禁用：`{"code": 403, "msg": "账号已被禁用", "data": null}`
- 修改时间：2026-12-03

---

#### 3. 退出登录

- 接口路径：`/api/auth/logout`
- HTTP 方法：`POST`
- 请求参数：无（需登录，请求头携带 Bearer 令牌）
- 响应示例：

```json
{ "code": 0, "msg": "已退出登录", "data": null }
```

- 失败示例：`{"code": 401, "msg": "请先登录后再操作", "data": null}`
- 修改时间：2026-12-03

---

#### 4. 获取个人资料

- 接口路径：`/api/auth/profile`
- HTTP 方法：`GET`
- 请求参数：无（需登录）
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_user": {
      "fu_id": 1,
      "fu_username": "fu_admin",
      "fu_nickname": "傅若涵",
      "fu_email": "fu_admin@terra-observatory.cn",
      "fu_role": "admin",
      "fu_avatar": "",
      "fu_status": 1,
      "fu_created_at": "2026-12-03 09:05:37"
    },
    "fu_favorite_total": 0
  }
}
```

- 修改时间：2026-12-03

---

#### 5. 修改个人资料

- 接口路径：`/api/auth/profile`
- HTTP 方法：`PUT`
- 请求参数（application/json，至少提供一项；同时兼容 `fu_nickname` / `fu_email` 写法）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| nickname | string | 否 | 1-20 个字符 |
| email | string | 否 | 邮箱，可为空字符串 |

- 请求示例：

```json
{ "nickname": "新的昵称", "email": "new@terra-observatory.cn" }
```

- 响应示例：

```json
{ "code": 0, "msg": "资料已更新", "data": { "fu_user": { "fu_id": 2, "fu_nickname": "新的昵称", "fu_email": "new@terra-observatory.cn" } } }
```

- 失败示例：`{"code": 400, "msg": "没有需要修改的内容", "data": null}`
- 修改时间：2026-12-03

---

### 内容模块

#### 6. 获取分类列表

- 接口路径：`/api/categories`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 8,
    "fu_list": [
      {
        "fu_id": 1,
        "fu_name": "地球全景",
        "fu_slug": "earth",
        "fu_description": "从轨道高度俯瞰整颗行星……",
        "fu_sort": 1,
        "fu_created_at": "2026-12-03 09:05:37",
        "fu_image_count": 1
      }
    ]
  }
}
```

- 说明：`fu_image_count` 为该分类下 `fu_status=1` 的影像数量。
- 修改时间：2026-12-03

---

#### 7. 影像列表（分页 / 筛选 / 搜索 / 排序）

- 接口路径：`/api/images`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 8，最大 50 |
| categoryId | number | 否 | 分类编号 |
| keyword | string | 否 | 匹配标题、拍摄地点、卫星名称 |
| sort | string | 否 | `hot` 按浏览量降序；默认按编号倒序 |

- 请求示例：`/api/images?page=1&pageSize=4&categoryId=3&keyword=野火&sort=hot`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 12,
    "fu_page": 1,
    "fu_page_size": 4,
    "fu_list": [
      {
        "fu_id": 1,
        "fu_title": "地球全景：蓝色行星的完整圆盘",
        "fu_image": "/images/fu_img_earth_full.jpg",
        "fu_category_id": 1,
        "fu_category_name": "地球全景",
        "fu_satellite": "Terra / MODIS",
        "fu_location": "近地轨道约 700 公里",
        "fu_captured_at": "2025-06-21",
        "fu_view_count": 4820
      }
    ]
  }
}
```

- 修改时间：2026-12-03

---

#### 8. 影像详情

- 接口路径：`/api/images/:id`
- HTTP 方法：`GET`
- 请求参数：路径参数 `id`，示例 `/api/images/1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_id": 1,
    "fu_title": "地球全景：蓝色行星的完整圆盘",
    "fu_image": "/images/fu_img_earth_full.jpg",
    "fu_category_id": 1,
    "fu_category_name": "地球全景",
    "fu_category_slug": "earth",
    "fu_satellite": "Terra / MODIS",
    "fu_location": "近地轨道约 700 公里",
    "fu_captured_at": "2025-06-21",
    "fu_description": "由极地轨道卫星在约 700 公里高度拍摄……",
    "fu_ai_summary": null,
    "fu_view_count": 4821,
    "fu_created_at": "2026-12-03 09:05:37",
    "fu_likes": 1
  }
}
```

- 说明：每次请求浏览量 +1；`fu_likes` 为收藏数。
- 失败示例：`{"code": 404, "msg": "未找到该影像", "data": null}`
- 修改时间：2026-12-03

---

#### 9. 故事列表（分页 / 筛选 / 搜索）

- 接口路径：`/api/stories`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 8，最大 50 |
| categoryId | number | 否 | 分类编号 |
| keyword | string | 否 | 匹配标题或摘要 |

- 请求示例：`/api/stories?page=1&pageSize=3&categoryId=2`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 8,
    "fu_page": 1,
    "fu_page_size": 3,
    "fu_list": [
      {
        "fu_id": 8,
        "fu_title": "地球全景照是如何拍成的",
        "fu_summary": "一张完整的地球圆盘，并不是一次快门的结果……",
        "fu_cover": "/images/fu_img_earth_full.jpg",
        "fu_category_id": 1,
        "fu_category_name": "地球全景",
        "fu_author_name": "傅若涵",
        "fu_published_at": "2025-06-30 08:00:00",
        "fu_view_count": 2210
      }
    ]
  }
}
```

- 修改时间：2026-12-03

---

#### 10. 故事详情

- 接口路径：`/api/stories/:id`
- HTTP 方法：`GET`
- 请求参数：路径参数 `id`，示例 `/api/stories/1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_id": 1,
    "fu_title": "野火季的卫星视角",
    "fu_summary": "每年旱季，野火都会在卫星影像上留下清晰痕迹……",
    "fu_content": "每年进入旱季，北半球中纬度地区的野火活动便进入高峰期……",
    "fu_cover": "/images/fu_img_wildfire.jpg",
    "fu_category_id": 3,
    "fu_category_name": "野火监测",
    "fu_author_id": 3,
    "fu_author_name": "陈屿",
    "fu_published_at": "2025-08-20 10:20:00",
    "fu_view_count": 1681,
    "fu_created_at": "2026-12-03 09:05:37"
  }
}
```

- 说明：每次请求浏览量 +1。
- 失败示例：`{"code": 404, "msg": "未找到该故事", "data": null}`
- 修改时间：2026-12-03

---

#### 11. 聚合搜索

- 接口路径：`/api/search`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| keyword | string | 否 | 关键词，为空时返回空结果 |
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 8，最大 50（影像与故事各自分页） |

- 请求示例：`/api/search?keyword=冰川&page=1&pageSize=5`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_keyword": "冰川",
    "fu_page": 1,
    "fu_page_size": 5,
    "fu_image_total": 1,
    "fu_story_total": 1,
    "fu_images": [
      { "fu_id": 4, "fu_title": "冰川融水：格陵兰东南缘的蓝色湖泊", "fu_image": "/images/fu_img_glacier.jpg", "fu_category_id": 5, "fu_category_name": "冰川与极地", "fu_satellite": "Landsat 8", "fu_location": "格陵兰冰盖东南缘", "fu_captured_at": "2025-07-30", "fu_view_count": 2140 }
    ],
    "fu_stories": [
      { "fu_id": 2, "fu_title": "冰川退缩的十年记录", "fu_summary": "连续十年的卫星影像……", "fu_cover": "/images/fu_img_glacier.jpg", "fu_category_id": 5, "fu_category_name": "冰川与极地", "fu_author_name": "林深见鹿", "fu_published_at": "2025-09-12 15:40:00", "fu_view_count": 1420 }
    ]
  }
}
```

- 修改时间：2026-12-03

---

### 收藏与评论模块

#### 12. 我的收藏列表

- 接口路径：`/api/favorites`
- HTTP 方法：`GET`
- 请求参数：无（需登录）
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 2,
    "fu_list": [
      {
        "fu_favorite_id": 9,
        "fu_favorited_at": "2026-12-03 18:10:00",
        "fu_id": 5,
        "fu_title": "海洋藻华：南太平洋的青绿丝带",
        "fu_image": "/images/fu_img_ocean.jpg",
        "fu_category_id": 4,
        "fu_category_name": "海洋与水体",
        "fu_satellite": "Aqua / MODIS",
        "fu_location": "南太平洋副热带环流边缘",
        "fu_captured_at": "2025-11-05",
        "fu_view_count": 1260
      }
    ]
  }
}
```

- 失败示例：`{"code": 401, "msg": "请先登录后再操作", "data": null}`
- 修改时间：2026-12-03

---

#### 13. 收藏影像

- 接口路径：`/api/favorites`
- HTTP 方法：`POST`
- 请求参数（application/json，需登录）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| imageId | number | 是 | 影像编号 |

- 请求示例：`{ "imageId": 5 }`
- 成功响应示例：`{"code": 0, "msg": "收藏成功", "data": { "fu_image_id": 5, "fu_favorited": true }}`
- 重复收藏：`{"code": 0, "msg": "已收藏", "data": { "fu_image_id": 5, "fu_favorited": true }}`
- 失败示例：`{"code": 404, "msg": "未找到该影像", "data": null}`
- 修改时间：2026-12-03

---

#### 14. 取消收藏

- 接口路径：`/api/favorites/:imageId`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `imageId`，示例 `/api/favorites/5`（需登录）
- 成功响应示例：`{"code": 0, "msg": "已取消收藏", "data": { "fu_image_id": 5, "fu_favorited": false }}`
- 失败示例：`{"code": 404, "msg": "尚未收藏该影像", "data": null}`
- 修改时间：2026-12-03

---

#### 15. 评论列表

- 接口路径：`/api/comments`
- HTTP 方法：`GET`
- 请求参数（query）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| targetType | string | 是 | `image` 或 `story` |
| targetId | number | 是 | 影像或故事编号 |

- 请求示例：`/api/comments?targetType=image&targetId=1`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 1,
    "fu_list": [
      {
        "fu_id": 9,
        "fu_target_type": "image",
        "fu_target_id": 1,
        "fu_user_id": 2,
        "fu_content": "接口测试评论：这张地球全景影像很有震撼力。",
        "fu_created_at": "2026-12-03 18:20:00",
        "fu_user_nickname": "星河观测者",
        "fu_user_avatar": ""
      }
    ]
  }
}
```

- 失败示例：`{"code": 400, "msg": "评论对象类型应为 image 或 story", "data": null}`
- 修改时间：2026-12-03

---

#### 16. 发表评论

- 接口路径：`/api/comments`
- HTTP 方法：`POST`
- 请求参数（application/json，需登录）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| targetType | string | 是 | `image` 或 `story` |
| targetId | number | 是 | 影像或故事编号，需存在 |
| content | string | 是 | 1-500 个字符 |

- 请求示例：

```json
{ "targetType": "image", "targetId": 1, "content": "写得很清楚，收藏了。" }
```

- 成功响应示例：返回新评论对象，字段同接口 15，`msg` 为「评论发表成功」
- 失败示例：`{"code": 400, "msg": "评论内容需为 1-500 个字符", "data": null}`
- 修改时间：2026-12-03

---

### AI 解读模块

#### 17. 生成影像 AI 解读

- 接口路径：`/api/ai/interpret`
- HTTP 方法：`POST`
- 请求参数（application/json，需登录）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| imageId | number | 是 | 影像编号 |

- 请求示例：`{ "imageId": 1 }`
- 响应示例（调用大模型成功）：

```json
{
  "code": 0,
  "msg": "解读生成成功",
  "data": {
    "fu_summary": "《地球全景：蓝色行星的完整圆盘》展示……",
    "fu_mode": "llm"
  }
}
```

- 响应示例（未配置密钥 / 超时 / 调用失败，回退本地模板）：

```json
{
  "code": 0,
  "msg": "解读生成成功",
  "data": {
    "fu_summary": "《地球全景：蓝色行星的完整圆盘》由Terra / MODIS拍摄，覆盖近地轨道约 700 公里……",
    "fu_mode": "local"
  }
}
```

- 说明：`.env` 配置 `LLM_API_KEY` 后调用 `${LLM_BASE_URL}/chat/completions`（OpenAI 兼容，8 秒超时）；成功或回退都会写入 `fu_images.fu_ai_summary`。
- 失败示例：`{"code": 404, "msg": "未找到该影像", "data": null}`
- 修改时间：2026-12-03

---

### 管理端模块（均需登录 + `fu_role=admin`）

> 未登录返回 `{"code": 401, "msg": "请先登录后再操作", "data": null}`；非管理员返回 `{"code": 403, "msg": "无权限访问该接口", "data": null}`。

#### 18. 管理端影像列表

- 接口路径：`/api/admin/images`
- HTTP 方法：`GET`
- 请求参数：`page`、`pageSize`、`keyword`、`categoryId`（均可选，含下架数据）
- 请求示例：`/api/admin/images?page=1&pageSize=10&keyword=野火&categoryId=3`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 12,
    "fu_page": 1,
    "fu_page_size": 10,
    "fu_list": [
      {
        "fu_id": 1,
        "fu_title": "地球全景：蓝色行星的完整圆盘",
        "fu_category_id": 1,
        "fu_category_name": "地球全景",
        "fu_satellite": "Terra / MODIS",
        "fu_location": "近地轨道约 700 公里",
        "fu_captured_at": "2025-06-21",
        "fu_description": "由极地轨道卫星……",
        "fu_image": "/images/fu_img_earth_full.jpg",
        "fu_view_count": 4820,
        "fu_ai_summary": null,
        "fu_status": 1,
        "fu_created_at": "2026-12-03 09:05:37",
        "fu_updated_at": "2026-12-03 09:05:37"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

---

#### 19. 新增影像

- 接口路径：`/api/admin/images`
- HTTP 方法：`POST`
- 请求参数（application/json）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| title | string | 是 | 标题，不超过 100 字 |
| categoryId | number | 是 | 已存在的分类编号 |
| image | string | 是 | 图片路径，不超过 255 字 |
| satellite | string | 否 | 卫星名称 |
| location | string | 否 | 拍摄地点 |
| capturedAt | string | 否 | `YYYY-MM-DD` |
| description | string | 否 | 影像描述 |
| aiSummary | string | 否 | AI 摘要 |
| status | number | 否 | 1 上架 / 0 下架，默认 1 |

- 请求示例：

```json
{ "title": "测试影像", "categoryId": 1, "image": "/images/fu_test.jpg", "satellite": "Terra", "location": "测试区域", "capturedAt": "2026-12-01", "description": "测试描述", "status": 1 }
```

- 成功响应示例：返回新增后的完整影像对象（字段同接口 18），`msg` 为「影像新增成功」
- 失败示例：`{"code": 400, "msg": "影像图片路径不能为空", "data": null}`
- 修改时间：2026-12-03

---

#### 20. 修改影像

- 接口路径：`/api/admin/images/:id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `id`；请求体字段同接口 19，均为可选，仅更新传入字段
- 请求示例：`PUT /api/admin/images/13`，`{ "title": "修改后的标题", "status": 0 }`
- 成功响应示例：返回修改后的完整影像对象，`msg` 为「影像修改成功」
- 失败示例：`{"code": 404, "msg": "未找到该影像", "data": null}`
- 修改时间：2026-12-03

---

#### 21. 删除影像

- 接口路径：`/api/admin/images/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 成功响应示例：`{"code": 0, "msg": "影像删除成功", "data": { "fu_id": 13 }}`
- 失败示例：`{"code": 404, "msg": "未找到该影像", "data": null}`
- 修改时间：2026-12-03

---

#### 22. 管理端故事列表

- 接口路径：`/api/admin/stories`
- HTTP 方法：`GET`
- 请求参数：`page`、`pageSize`、`keyword`、`categoryId`（均可选，含下架数据）
- 请求示例：`/api/admin/stories?page=1&pageSize=10`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 8,
    "fu_page": 1,
    "fu_page_size": 10,
    "fu_list": [
      {
        "fu_id": 1,
        "fu_title": "野火季的卫星视角",
        "fu_category_id": 3,
        "fu_category_name": "野火监测",
        "fu_summary": "每年旱季……",
        "fu_content": "每年进入旱季……",
        "fu_cover": "/images/fu_img_wildfire.jpg",
        "fu_author_id": 3,
        "fu_author_name": "陈屿",
        "fu_published_at": "2025-08-20 10:20:00",
        "fu_view_count": 1680,
        "fu_status": 1,
        "fu_created_at": "2026-12-03 09:05:37",
        "fu_updated_at": "2026-12-03 09:05:37"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

---

#### 23. 新增故事

- 接口路径：`/api/admin/stories`
- HTTP 方法：`POST`
- 请求参数（application/json）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| title | string | 是 | 标题，不超过 100 字 |
| categoryId | number | 是 | 已存在的分类编号 |
| summary | string | 否 | 摘要，不超过 255 字 |
| content | string | 否 | 正文 |
| cover | string | 否 | 封面图地址 |
| authorId | number | 否 | 作者用户编号，默认当前管理员 |
| publishedAt | string | 否 | 发布时间，默认当前时间 |
| status | number | 否 | 1 发布 / 0 下架，默认 1 |

- 请求示例：

```json
{ "title": "测试故事", "categoryId": 2, "summary": "测试摘要", "content": "测试正文", "cover": "/images/fu_test.jpg", "publishedAt": "2026-12-03 10:00:00", "status": 1 }
```

- 成功响应示例：返回新增后的完整故事对象，`msg` 为「故事新增成功」
- 失败示例：`{"code": 400, "msg": "故事标题不能为空", "data": null}`
- 修改时间：2026-12-03

---

#### 24. 修改故事

- 接口路径：`/api/admin/stories/:id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `id`；请求体字段同接口 23，均为可选
- 请求示例：`PUT /api/admin/stories/9`，`{ "title": "修改后的标题", "status": 0 }`
- 成功响应示例：返回修改后的完整故事对象，`msg` 为「故事修改成功」
- 失败示例：`{"code": 404, "msg": "未找到该故事", "data": null}`
- 修改时间：2026-12-03

---

#### 25. 删除故事

- 接口路径：`/api/admin/stories/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 成功响应示例：`{"code": 0, "msg": "故事删除成功", "data": { "fu_id": 9 }}`
- 失败示例：`{"code": 404, "msg": "未找到该故事", "data": null}`
- 修改时间：2026-12-03

---

#### 26. 管理端分类列表

- 接口路径：`/api/admin/categories`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：结构同接口 6，`fu_image_count` 统计该分类下全部影像（含下架）
- 修改时间：2026-12-03

---

#### 27. 新增分类

- 接口路径：`/api/admin/categories`
- HTTP 方法：`POST`
- 请求参数（application/json）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| name | string | 是 | 分类名称，不超过 32 字 |
| slug | string | 是 | 英文标识，1-32 位字母/数字/下划线/连字符，唯一 |
| description | string | 否 | 简介，不超过 255 字 |
| sort | number | 否 | 排序值，默认 0 |

- 请求示例：

```json
{ "name": "测试分类", "slug": "fu_test_cat", "description": "临时测试分类", "sort": 99 }
```

- 成功响应示例：

```json
{
  "code": 0,
  "msg": "分类新增成功",
  "data": {
    "fu_id": 9,
    "fu_name": "测试分类",
    "fu_slug": "fu_test_cat",
    "fu_description": "临时测试分类",
    "fu_sort": 99,
    "fu_created_at": "2026-12-03 18:30:00"
  }
}
```

- 失败示例：`{"code": 400, "msg": "该分类标识已存在", "data": null}`
- 修改时间：2026-12-03

---

#### 28. 修改分类

- 接口路径：`/api/admin/categories/:id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `id`；请求体字段同接口 27，均为可选
- 请求示例：`PUT /api/admin/categories/9`，`{ "name": "修改后的分类", "sort": 98 }`
- 成功响应示例：返回修改后的分类对象，`msg` 为「分类修改成功」
- 失败示例：`{"code": 404, "msg": "未找到该分类", "data": null}`
- 修改时间：2026-12-03

---

#### 29. 删除分类

- 接口路径：`/api/admin/categories/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 成功响应示例：`{"code": 0, "msg": "分类删除成功", "data": { "fu_id": 9 }}`
- 失败示例：`{"code": 400, "msg": "该分类下存在影像，无法删除", "data": null}`；分类下有故事时返回「该分类下存在故事，无法删除」
- 修改时间：2026-12-03

---

#### 30. 管理端用户列表

- 接口路径：`/api/admin/users`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| pageSize | number | 否 | 每页数量，默认 8，最大 50 |
| keyword | string | 否 | 匹配用户名、昵称、邮箱 |

- 请求示例：`/api/admin/users?page=1&pageSize=3&keyword=fu_user`
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_total": 8,
    "fu_page": 1,
    "fu_page_size": 3,
    "fu_list": [
      {
        "fu_id": 8,
        "fu_username": "fu_user07",
        "fu_nickname": "夜航船",
        "fu_email": "fu_user07@terra-observatory.cn",
        "fu_role": "user",
        "fu_avatar": "",
        "fu_status": 1,
        "fu_created_at": "2026-12-03 09:05:37"
      }
    ]
  }
}
```

- 修改时间：2026-12-03

---

#### 31. 创建用户

- 接口路径：`/api/admin/users`
- HTTP 方法：`POST`
- 请求参数（application/json）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 3-20 位字母、数字或下划线，唯一 |
| password | string | 是 | 不少于 6 位 |
| nickname | string | 是 | 1-20 个字符 |
| email | string | 否 | 邮箱 |
| role | string | 否 | `admin` 或 `user`，默认 `user` |
| status | number | 否 | 1 正常 / 0 禁用，默认 1 |

- 请求示例：

```json
{ "username": "fu_testapi", "password": "123456", "nickname": "测试用户", "email": "fu_testapi@test.cn", "role": "user", "status": 1 }
```

- 成功响应示例：返回创建后的用户对象（不含密码），`msg` 为「用户创建成功」
- 失败示例：`{"code": 400, "msg": "用户名已被注册", "data": null}`
- 修改时间：2026-12-03

---

#### 32. 修改用户

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`PUT`
- 请求参数：路径参数 `id`；请求体可选字段：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| nickname | string | 否 | 1-20 个字符 |
| email | string | 否 | 邮箱 |
| role | string | 否 | `admin` 或 `user` |
| status | number | 否 | 1 正常 / 0 禁用 |
| password | string | 否 | 不传或传空字符串表示不重置；重置时不少于 6 位 |

- 请求示例：`PUT /api/admin/users/9`，`{ "nickname": "修改后的昵称", "status": 0, "password": "654321" }`
- 成功响应示例：返回修改后的用户对象（不含密码），`msg` 为「用户修改成功」
- 失败示例：`{"code": 404, "msg": "未找到该用户", "data": null}`
- 修改时间：2026-12-03

---

#### 33. 删除用户

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 成功响应示例：`{"code": 0, "msg": "用户删除成功", "data": { "fu_id": 9 }}`
- 失败示例：`{"code": 400, "msg": "不能删除当前登录的用户", "data": null}`；用户存在关联故事时返回「该用户存在关联故事，无法删除」
- 修改时间：2026-12-03

---

#### 34. 管理端数据总览

- 接口路径：`/api/admin/stats/overview`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "请求成功",
  "data": {
    "fu_image_total": 12,
    "fu_story_total": 8,
    "fu_user_total": 8,
    "fu_favorite_total": 8,
    "fu_image_view_total": 27911,
    "fu_category_distribution": [
      { "fu_name": "地球全景", "fu_value": 1 },
      { "fu_name": "大气与气候", "fu_value": 2 }
    ],
    "fu_recent_days": [
      { "fu_date": "11-27", "fu_count": 0 },
      { "fu_date": "11-28", "fu_count": 0 },
      { "fu_date": "11-29", "fu_count": 0 },
      { "fu_date": "11-30", "fu_count": 0 },
      { "fu_date": "12-01", "fu_count": 0 },
      { "fu_date": "12-02", "fu_count": 0 },
      { "fu_date": "12-03", "fu_count": 12 }
    ]
  }
}
```

- 说明：`fu_recent_days` 固定返回最近 7 天（含当天），无数据补 0，`fu_date` 格式为 `MM-DD`。
- 修改时间：2026-12-03

---

## 2026-12-12 新增 AI 问答接口（对话式）

> 新增 `controllers/fu_ai_controller.js` 中的 `fu_ai_chat`，并在 `routes/fu_ai_routes.js` 注册 `POST /chat`。
> 该接口公开访问，无需登录令牌；与 `/api/ai/interpret` 共用同一个 `/api/ai` 路由前缀。

#### 35. 对话式 AI 问答

- 接口路径：`/api/ai/chat`
- HTTP 方法：`POST`
- 是否登录：否（公开访问，无需 `Authorization` 请求头）
- 请求参数（application/json）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| messages | array | 是 | 对话消息数组，1-20 条 |
| messages[].role | string | 是 | 仅允许 `user` 或 `assistant` |
| messages[].content | string | 是 | 单条 1-1000 字（首尾空白会被去除） |
| — | — | — | 全部消息内容总长度不超过 6000 字 |

- 请求示例：

```json
{ "messages": [{ "role": "user", "content": "什么是藻华？" }] }
```

- 多轮请求示例：

```json
{
  "messages": [
    { "role": "user", "content": "什么是藻华？" },
    { "role": "assistant", "content": "藻华是水体中浮游藻类大量繁殖的现象……" },
    { "role": "user", "content": "它在卫星影像上是什么颜色？" }
  ]
}
```

- 成功响应示例（调用大模型成功）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "fu_answer": "藻华是水体中浮游藻类短时间大量繁殖形成的现象，在卫星影像上常表现为成片、边界模糊的绿色或蓝绿色条带……",
    "fu_mode": "llm"
  }
}
```

- 成功响应示例（未配置密钥 / 超时 / 调用失败，回退本地知识库）：

```json
{
  "code": 0,
  "msg": "ok",
  "data": {
    "fu_answer": "藻华是水体中浮游藻类在短时间内大量繁殖的现象。卫星影像上常表现为海面或湖面成片、边界较模糊的绿色、蓝绿色甚至褐红色条带……",
    "fu_mode": "local"
  }
}
```

- 失败示例（参数不合法）：

```json
{ "code": 400, "msg": "messages 必须是数组", "data": null }
```

```json
{ "code": 400, "msg": "messages 需包含 1-20 条对话消息", "data": null }
```

```json
{ "code": 400, "msg": "第 2 条消息的 role 只能是 user 或 assistant", "data": null }
```

```json
{ "code": 400, "msg": "第 1 条消息内容需为 1-1000 字", "data": null }
```

```json
{ "code": 400, "msg": "对话总长度不能超过 6000 字", "data": null }
```

- 失败示例（限流）：

```json
{ "code": 429, "msg": "提问过于频繁，请稍后再试：同一 IP 每分钟最多 15 次", "data": null }
```

- 说明：
  - 服务端追加 system 提示：助手为「地球观测站」中文科普助手，只回答与地球观测、卫星影像、自然地理、本站内容相关的问题，回答控制在 300 字以内，不得编造站外数据。
  - 大模型调用使用 `.env` 中的 `LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL`，请求 `${LLM_BASE_URL}/chat/completions`，`AbortController` 超时 15 秒。
  - 本地兜底按关键词匹配预设回答，覆盖藻华、冰川、野火、火山、飓风、极光、卫星、收藏、后台等主题；全部未命中时统一提示「当前为本地知识库模式，可先浏览影像库与地球故事」。
  - 限流基于内存 Map，同一 IP 每分钟最多 15 次，超限返回 `code=429`；服务重启后计数清空。
  - 密钥只从环境变量读取，错误仅写入服务端 `console.error`，响应体中不包含任何密钥信息。
- 修改时间：2026-12-12
