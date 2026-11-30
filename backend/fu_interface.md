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
