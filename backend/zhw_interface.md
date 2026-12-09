# 随手记网站 · 接口文档

姓名：【张瀚文】 | 学号：【24002120120】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash

服务地址：`http://localhost:8120`　　所有接口前缀：`/api/`

## 通用约定

| 项目 | 说明 |
| --- | --- |
| 请求格式 | `Content-Type: application/json`（GET 用 query 参数） |
| 鉴权方式 | 请求头 `Authorization: Bearer <token>`，也可用 `?token=` 传递 |
| 统一响应 | `{ "code": 0, "msg": "提示信息", "data": {} }`，`code=0` 成功，非 0 失败 |
| 鉴权错误 | 未登录返回 HTTP 401 + `code=401`；非管理员访问后台返回 HTTP 403 + `code=403` |
| 未登录浏览 | 前台查询类接口支持匿名访问，默认读取演示账号（用户 id=2）的数据 |
| 可访问性 | 已启用 `cors` 全开放，仅用于课程作业 |

成功响应示例：

```json
{ "code": 0, "msg": "获取成功", "data": {} }
```

失败响应示例：

```json
{ "code": 1, "msg": "金额必须大于 0", "data": null }
```

---

## 一、用户模块 /api/user

### 1.1 获取图形验证码

- 接口路径：`/api/user/captcha`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "验证码生成成功",
  "data": {
    "id": "9f2c1b7a4d8e6c05",
    "svg": "<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"100\" height=\"44\">...</svg>"
  }
}
```

- 说明：`svg` 为可直接插入页面的验证码图片字符串；验证码 5 分钟过期、一次性使用。
- 修改时间：2026-12-04

### 1.2 用户注册

- 接口路径：`/api/user/register`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "username": "zhw_testuser",
  "password": "123456",
  "nickname": "测试同学",
  "email": "test@zhw.com",
  "phone": "13800000011"
}
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 4-20 位字母、数字或下划线，唯一 |
| password | string | 是 | 6-16 位 |
| nickname | string | 否 | 昵称，缺省取 username |
| email | string | 否 | 邮箱，需符合格式 |
| phone | string | 否 | 手机号，需符合 1[3-9] 开头的 11 位 |

- 响应示例：

```json
{
  "code": 0,
  "msg": "注册成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 11,
      "username": "zhw_testuser",
      "nickname": "测试同学",
      "email": "test@zhw.com",
      "phone": "13800000011",
      "avatar": "",
      "role": 0,
      "created_at": "2026-12-04T09:12:30.000Z"
    }
  }
}
```

- 修改时间：2026-12-04

### 1.3 用户登录

- 接口路径：`/api/user/login`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "username": "zhw_zhanghanwen",
  "password": "123456",
  "captchaId": "9f2c1b7a4d8e6c05",
  "captchaCode": "A3KD"
}
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 登录账号 |
| password | string | 是 | 明文密码，后端加盐 sha256 后比对 |
| captchaId | string | 是 | 1.1 接口返回的 id |
| captchaCode | string | 是 | 用户输入的 4 位验证码（不区分大小写） |

- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 2,
      "username": "zhw_zhanghanwen",
      "nickname": "张瀚文",
      "email": "zhanghanwen@zhw.com",
      "phone": "13800000002",
      "avatar": "",
      "role": 0,
      "created_at": "2026-08-30T02:10:00.000Z"
    }
  }
}
```

- 失败示例：`{ "code": 1, "msg": "图形验证码错误或已过期", "data": null }`
- 修改时间：2026-12-04

### 1.4 获取当前登录用户信息

- 接口路径：`/api/user/info`
- HTTP 方法：`GET`
- 请求参数：无（需 token）
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "id": 2,
    "username": "zhw_zhanghanwen",
    "nickname": "张瀚文",
    "email": "zhanghanwen@zhw.com",
    "phone": "13800000002",
    "avatar": "",
    "role": 0,
    "created_at": "2026-08-30T02:10:00.000Z"
  }
}
```

- 修改时间：2026-12-04

### 1.5 修改个人资料

- 接口路径：`/api/user/info`
- HTTP 方法：`PUT`
- 请求参数（JSON，需 token）：

```json
{
  "nickname": "瀚文",
  "email": "hanwen@zhw.com",
  "phone": "13800000002",
  "avatar": ""
}
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "资料已更新",
  "data": {
    "id": 2,
    "username": "zhw_zhanghanwen",
    "nickname": "瀚文",
    "email": "hanwen@zhw.com",
    "phone": "13800000002",
    "avatar": "",
    "role": 0,
    "created_at": "2026-08-30T02:10:00.000Z"
  }
}
```

- 修改时间：2026-12-04

### 1.6 退出登录

- 接口路径：`/api/user/logout`
- HTTP 方法：`POST`
- 请求参数：无（需 token；前端同时清除本地 token）
- 响应示例：

```json
{ "code": 0, "msg": "已退出登录", "data": null }
```

- 修改时间：2026-12-04

---

## 二、分类模块 /api/category

### 2.1 分类列表

- 接口路径：`/api/category/list`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/category/list?type=1
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| type | number | 否 | 1 支出分类、2 收入分类；不传返回全部 |

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "list": [
      { "id": 1, "name": "餐饮美食", "icon": "canyin", "color": "#ff7a2f", "type": 1, "sort": 1, "status": 1 },
      { "id": 2, "name": "交通出行", "icon": "jiaotong", "color": "#3d8bfd", "type": 1, "sort": 2, "status": 1 }
    ],
    "total": 16
  }
}
```

- 修改时间：2026-12-04

---

## 三、账目模块 /api/record

### 3.1 账目列表（分页 + 筛选）

- 接口路径：`/api/record/list`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/record/list?page=1&size=10&type=1&categoryId=1&month=2026-12
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page | number | 否 | 页码，默认 1 |
| size | number | 否 | 每页条数，默认 10，最大 50 |
| type | number | 否 | 1 支出、2 收入，不传为全部 |
| categoryId | number | 否 | 分类 id |
| month | string | 否 | 月份，格式 `yyyy-MM` |

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "list": [
      {
        "id": 45,
        "user_id": 2,
        "category_id": 1,
        "type": 1,
        "amount": "9.90",
        "title": "奶茶",
        "remark": "下午茶一杯",
        "account": "微信",
        "tags": "饮品",
        "record_date": "2026-12-04T06:30:00.000Z",
        "created_at": "2026-12-04T06:30:00.000Z",
        "category_name": "餐饮美食",
        "category_icon": "canyin",
        "category_color": "#ff7a2f",
        "user_nickname": "张瀚文"
      }
    ],
    "total": 20,
    "page": 1,
    "size": 10,
    "pages": 2
  }
}
```

- 修改时间：2026-12-04

### 3.2 账目详情

- 接口路径：`/api/record/detail`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/record/detail?id=45
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "record": {
      "id": 45,
      "user_id": 2,
      "category_id": 1,
      "type": 1,
      "amount": "9.90",
      "title": "奶茶",
      "remark": "下午茶一杯",
      "account": "微信",
      "tags": "饮品",
      "record_date": "2026-12-04T06:30:00.000Z",
      "category_name": "餐饮美食",
      "category_icon": "canyin",
      "category_color": "#ff7a2f",
      "user_nickname": "张瀚文"
    },
    "related": [],
    "favorite": false
  }
}
```

- 失败示例：`{ "code": 404, "msg": "账目不存在", "data": null }`
- 修改时间：2026-12-04

### 3.3 账目搜索

- 接口路径：`/api/record/search`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/record/search?kw=餐饮&page=1&size=10
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| kw | string | 是 | 关键词，匹配标题、备注、分类名 |
| page / size | number | 否 | 分页参数，同 3.1 |

- 响应示例：结构同 3.1，`msg` 为 `搜索成功`；关键词为空时返回空列表并提示 `请输入关键词`。
- 修改时间：2026-12-04

### 3.4 最近账目

- 接口路径：`/api/record/recent`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/record/recent?limit=6
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "list": [
      {
        "id": 45,
        "amount": "9.90",
        "title": "奶茶",
        "type": 1,
        "record_date": "2026-12-04T06:30:00.000Z",
        "category_name": "餐饮美食",
        "category_color": "#ff7a2f",
        "user_nickname": "张瀚文"
      }
    ]
  }
}
```

- 修改时间：2026-12-04

### 3.5 收藏列表

- 接口路径：`/api/record/favorite/list`
- HTTP 方法：`GET`
- 请求参数：无（需 token）
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "list": [
      {
        "id": 1,
        "record_id": 3,
        "amount": "189.00",
        "title": "运动鞋",
        "category_name": "购物消费",
        "created_at": "2026-12-02T08:00:00.000Z"
      }
    ],
    "total": 1
  }
}
```

- 修改时间：2026-12-04

### 3.6 收藏 / 取消收藏（切换）

- 接口路径：`/api/record/favorite/toggle`
- HTTP 方法：`POST`
- 请求参数（JSON，需 token）：

```json
{ "record_id": 3 }
```

- 响应示例：

```json
{ "code": 0, "msg": "已收藏", "data": { "favorite": true } }
```

- 取消时 `msg` 为 `已取消收藏`，`data.favorite` 为 `false`。
- 修改时间：2026-12-04

### 3.7 新增账目

- 接口路径：`/api/record/add`
- HTTP 方法：`POST`
- 请求参数（JSON，需 token）：

```json
{
  "category_id": 1,
  "amount": 26.5,
  "title": "食堂午餐",
  "remark": "二楼番茄牛腩饭",
  "account": "校园卡",
  "tags": "工作餐",
  "record_date": "2026-12-04 12:10:00"
}
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| category_id | number | 是 | 分类 id，决定账目 type |
| amount | number | 是 | 金额，必须大于 0 |
| title | string | 否 | 账目名称，缺省取分类名 |
| remark | string | 否 | 备注 |
| account | string | 否 | 账户，缺省 `现金` |
| tags | string | 否 | 标签，逗号分隔 |
| record_date | string | 否 | 记账时间，缺省当前时间 |

- 响应示例：

```json
{
  "code": 0,
  "msg": "记账成功",
  "data": {
    "record": {
      "id": 49,
      "user_id": 2,
      "category_id": 1,
      "type": 1,
      "amount": "26.50",
      "title": "食堂午餐",
      "remark": "二楼番茄牛腩饭",
      "account": "校园卡",
      "tags": "工作餐",
      "record_date": "2026-12-04T04:10:00.000Z",
      "category_name": "餐饮美食",
      "category_color": "#ff7a2f"
    }
  }
}
```

- 修改时间：2026-12-04

### 3.8 修改账目

- 接口路径：`/api/record/update/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON，需 token；仅本人或管理员）：

```json
{
  "category_id": 2,
  "amount": 32,
  "title": "打车费",
  "remark": "赶早课",
  "account": "支付宝",
  "tags": "打车",
  "record_date": "2026-12-04 07:40:00"
}
```

- 响应示例：

```json
{ "code": 0, "msg": "修改成功", "data": { "record": { "id": 49, "amount": "32.00", "title": "打车费" } } }
```

- 失败示例：`{ "code": 403, "msg": "无权修改他人账目", "data": null }`
- 修改时间：2026-12-04

### 3.9 删除账目

- 接口路径：`/api/record/remove/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`（需 token；仅本人或管理员）
- 响应示例：

```json
{ "code": 0, "msg": "删除成功", "data": null }
```

- 修改时间：2026-12-04

---

## 四、统计模块 /api/stat

### 4.1 月度概览

- 接口路径：`/api/stat/overview`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/stat/overview?month=2026-12
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "month": "2026-12",
    "expense": 1286.4,
    "income": 3600,
    "balance": 2313.6,
    "record_total": 21,
    "budget": 3000,
    "budget_remark": "在校生活月度总预算"
  }
}
```

- 修改时间：2026-12-04

### 4.2 分类占比统计

- 接口路径：`/api/stat/category`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/stat/category?month=2026-12&type=1
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "month": "2026-12",
    "type": 1,
    "total": 1286.4,
    "list": [
      { "id": 1, "name": "餐饮美食", "color": "#ff7a2f", "total": "412.40", "num": 9 },
      { "id": 3, "name": "购物消费", "color": "#a45cf5", "total": "189.00", "num": 1 }
    ]
  }
}
```

- 修改时间：2026-12-04

### 4.3 近 N 天收支趋势

- 接口路径：`/api/stat/trend`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/stat/trend?days=30
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| days | number | 否 | 统计天数，范围 3-30，默认 7 |

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "days": 30,
    "list": [
      { "day": "12-01", "expense": "62.50", "income": "0.00" },
      { "day": "12-02", "expense": "189.00", "income": "0.00" },
      { "day": "12-04", "expense": "127.40", "income": "3200.00" }
    ]
  }
}
```

- 说明：只返回有账目的日期，前端按天补零绘制折线图。
- 修改时间：2026-12-04

### 4.4 预算信息

- 接口路径：`/api/stat/budget`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/stat/budget?month=2026-12
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "month": "2026-12",
    "amount": 3000,
    "used": 1286.4,
    "remain": 1713.6,
    "percent": 42.9,
    "remark": "在校生活月度总预算"
  }
}
```

- 修改时间：2026-12-04

### 4.5 保存预算

- 接口路径：`/api/stat/budget`
- HTTP 方法：`POST`
- 请求参数（JSON，需 token）：

```json
{ "amount": 3000, "remark": "在校生活月度总预算", "month": "2026-12" }
```

- 响应示例：

```json
{ "code": 0, "msg": "预算已保存", "data": { "month": "2026-12", "amount": 3000 } }
```

- 修改时间：2026-12-04

---

## 五、智能助手模块 /api/ai

### 5.1 智能问答

- 接口路径：`/api/ai/chat`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "message": "本月外卖花太多了，怎么省一点？",
  "history": [
    { "role": "user", "content": "你好" },
    { "role": "assistant", "content": "你好，我是小随。" }
  ]
}
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| message | string | 是 | 用户提问 |
| history | array | 否 | 历史对话，最多取最近 6 条 |

- 响应示例（配置了 `LLM_API_KEY`）：

```json
{ "code": 0, "msg": "大模型回复成功", "data": { "reply": "1. 把外卖频次控制到每周 3 次…", "mode": "llm" } }
```

- 响应示例（未配置密钥或调用失败，自动降级本地规则）：

```json
{ "code": 0, "msg": "本地规则模式回复", "data": { "reply": "餐饮是学生党最容易失控的一项…", "mode": "local" } }
```

- 修改时间：2026-12-04

### 5.2 消费建议

- 接口路径：`/api/ai/suggest`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "month": "2026-12",
    "list": [
      "本月支出 ¥1286.40，收入 ¥3600.00。",
      "支出最高的分类是「餐饮美食」，共 ¥412.40，可重点关注。",
      "建议把每月预算拆成「必要支出 + 弹性支出」，弹性部分用完即停。"
    ]
  }
}
```

- 修改时间：2026-12-04

---

## 六、后台管理模块 /api/admin

后台接口（除 6.1 登录外）均需**管理员 token**，否则返回 401/403。

### 6.1 后台登录

- 接口路径：`/api/admin/login`
- HTTP 方法：`POST`
- 请求参数（JSON，无需验证码）：

```json
{ "username": "admin", "password": "admin123" }
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "admin": { "id": 1, "username": "admin", "nickname": "系统管理员" }
  }
}
```

- 失败示例：`{ "code": 1, "msg": "该账号不是管理员账号", "data": null }`
- 修改时间：2026-12-04

### 6.2 账目管理列表

- 接口路径：`/api/admin/records`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/admin/records?page=1&size=10&kw=餐饮&type=1
```

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| page / size | number | 否 | 分页，size 最大 50 |
| kw | string | 否 | 关键词，匹配标题/备注/分类名 |
| type | number | 否 | 1 支出、2 收入 |

- 响应示例：结构同 3.1（全站数据，不限用户），含 `list/total/page/size/pages`。
- 修改时间：2026-12-04

### 6.3 新增账目（后台）

- 接口路径：`/api/admin/records`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "user_id": 2,
  "category_id": 1,
  "amount": 45.8,
  "title": "后台补录午餐",
  "remark": "线下现金支付补录",
  "account": "现金",
  "tags": "补录",
  "record_date": "2026-12-04 12:30:00"
}
```

- 响应示例：

```json
{ "code": 0, "msg": "新增成功", "data": { "record": { "id": 49, "amount": "45.80", "title": "后台补录午餐" } } }
```

- 修改时间：2026-12-04

### 6.4 修改账目（后台）

- 接口路径：`/api/admin/records/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON，字段同 6.3，均可选）：

```json
{ "amount": 46.8, "remark": "金额更正" }
```

- 响应示例：

```json
{ "code": 0, "msg": "修改成功", "data": { "record": { "id": 49, "amount": "46.80", "remark": "金额更正" } } }
```

- 修改时间：2026-12-04

### 6.5 删除账目（后台）

- 接口路径：`/api/admin/records/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 响应示例：

```json
{ "code": 0, "msg": "删除成功", "data": null }
```

- 修改时间：2026-12-04

### 6.6 分类管理列表

- 接口路径：`/api/admin/categories`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/admin/categories?page=1&size=10&kw=餐饮&type=1
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "list": [
      { "id": 1, "name": "餐饮美食", "icon": "canyin", "color": "#ff7a2f", "type": 1, "sort": 1, "status": 1 }
    ],
    "total": 16,
    "page": 1,
    "size": 10,
    "pages": 2
  }
}
```

- 修改时间：2026-12-04

### 6.7 新增分类

- 接口路径：`/api/admin/categories`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{ "name": "宠物开销", "icon": "chongwu", "color": "#f97316", "type": 1, "sort": 17, "status": 1 }
```

- 响应示例：

```json
{ "code": 0, "msg": "新增成功", "data": { "category": { "id": 17, "name": "宠物开销", "type": 1 } } }
```

- 修改时间：2026-12-04

### 6.8 修改分类

- 接口路径：`/api/admin/categories/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON，字段同 6.7，均可选）：

```json
{ "name": "宠物用品", "status": 0 }
```

- 响应示例：

```json
{ "code": 0, "msg": "修改成功", "data": { "category": { "id": 17, "name": "宠物用品", "status": 0 } } }
```

- 修改时间：2026-12-04

### 6.9 删除分类

- 接口路径：`/api/admin/categories/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`
- 响应示例：

```json
{ "code": 0, "msg": "删除成功", "data": null }
```

- 修改时间：2026-12-04

### 6.10 用户管理列表

- 接口路径：`/api/admin/users`
- HTTP 方法：`GET`
- 请求参数（query）：

```
GET /api/admin/users?page=1&size=10&kw=张瀚文
```

- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "list": [
      {
        "id": 2,
        "username": "zhw_zhanghanwen",
        "nickname": "张瀚文",
        "email": "zhanghanwen@zhw.com",
        "phone": "13800000002",
        "role": 0,
        "status": 1,
        "created_at": "2026-08-30T02:10:00.000Z"
      }
    ],
    "total": 10,
    "page": 1,
    "size": 10,
    "pages": 1
  }
}
```

- 修改时间：2026-12-04

### 6.11 新增用户

- 接口路径：`/api/admin/users`
- HTTP 方法：`POST`
- 请求参数（JSON）：

```json
{
  "username": "zhw_newuser",
  "password": "123456",
  "nickname": "新用户",
  "email": "new@zhw.com",
  "phone": "13800000012",
  "role": 0,
  "status": 1
}
```

- 响应示例：

```json
{ "code": 0, "msg": "新增成功", "data": { "user": { "id": 11, "username": "zhw_newuser", "nickname": "新用户", "role": 0, "status": 1 } } }
```

- 修改时间：2026-12-04

### 6.12 修改用户

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`PUT`
- 请求参数（JSON，字段均可选）：

```json
{ "nickname": "新用户改名", "role": 0, "status": 0 }
```

- 响应示例：

```json
{ "code": 0, "msg": "修改成功", "data": { "user": { "id": 11, "nickname": "新用户改名", "status": 0 } } }
```

- 修改时间：2026-12-04

### 6.13 删除用户

- 接口路径：`/api/admin/users/:id`
- HTTP 方法：`DELETE`
- 请求参数：路径参数 `id`（管理员账号不可删除）
- 响应示例：

```json
{ "code": 0, "msg": "删除成功", "data": null }
```

- 失败示例：`{ "code": 1, "msg": "管理员账号不允许删除", "data": null }`
- 修改时间：2026-12-04

### 6.14 后台仪表盘概览

- 接口路径：`/api/admin/stat/overview`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "record_total": 48,
    "expense": 12863.4,
    "income": 27120.3,
    "amount_total": 39983.7,
    "user_total": 10,
    "category_total": 16,
    "today_total": 4
  }
}
```

- 修改时间：2026-12-04

### 6.15 后台分类占比

- 接口路径：`/api/admin/stat/category`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "list": [
      { "name": "餐饮美食", "color": "#ff7a2f", "num": 12, "total": "412.40" },
      { "name": "购物消费", "color": "#a45cf5", "num": 4, "total": "1316.00" }
    ]
  }
}
```

- 修改时间：2026-12-04

### 6.16 后台近 7 天趋势

- 接口路径：`/api/admin/stat/trend`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "list": [
      { "day": "11-29", "num": 5, "total": "1288.30" },
      { "day": "12-04", "num": 4, "total": "127.40" }
    ]
  }
}
```

- 修改时间：2026-12-04

---

## 七、错误码汇总

| code | HTTP 状态 | 含义 |
| --- | --- | --- |
| 0 | 200 | 成功 |
| 1 | 200 | 业务校验失败（参数不合法、账号密码错误等） |
| 401 | 401 | 未登录或 token 过期 |
| 403 | 403 | 无权限（非管理员 / 操作他人数据） |
| 404 | 404 | 资源不存在 / 接口不存在 |
| 500 | 500 | 服务器内部错误 |

---

## 八、接口变更记录（追加）

### 2026-12-04 · /api/stat/overview 增加本年汇总字段

- 接口路径：`/api/stat/overview`
- HTTP 方法：`GET`
- 请求参数：不变（`?month=2026-12`，可省略）
- 变更内容：`data` 中新增 `year`、`year_expense`、`year_income` 三个字段，用于账本首页「本年」汇总行
- 响应示例：

```json
{
  "code": 0,
  "msg": "获取成功",
  "data": {
    "month": "2026-12",
    "expense": 492.4,
    "income": 3600,
    "balance": 3107.6,
    "record_total": 10,
    "year": 2026,
    "year_expense": 676.2,
    "year_income": 3600,
    "budget": 3000,
    "budget_remark": "在校生活月度总预算"
  }
}
```

- 涉及文件：`backend/models/zhw_record_model.js`（新增 `zhwYearSummary`）、`backend/controllers/zhw_stat_controller.js`
- 修改时间：2026-12-04
