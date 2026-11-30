# 接口记录（lvmohan_interface.md）

> 规则：每次创建或修改接口后追加记录，禁止覆盖已有内容。
> 格式：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间
> 统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`（code=0 成功，非 0 失败）

---

## 1. 获取数据库默认配置

- 接口路径：`/api/lvmohan/database/config`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：

```http
GET http://localhost:9119/api/lvmohan/database/config
```

- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "获取数据库默认配置成功",
  "data": {
    "lvmohan_host": "localhost",
    "lvmohan_port": 3306,
    "lvmohan_user": "root",
    "lvmohan_database": "lvmohan_project"
  }
}
```

- 修改时间：2026-11-30 14:20

---

## 2. 数据库连接测试

- 接口路径：`/api/lvmohan/database/test`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| lvmohan_user | string | 是 | 数据库用户名 |
| lvmohan_password | string | 否 | 数据库密码（可为空字符串） |
| lvmohan_host | string | 否 | 主机地址，默认取 .env 中 DB_HOST |
| lvmohan_database | string | 否 | 数据库名，默认取 .env 中 DB_NAME |

- 请求示例：

```json
{
  "lvmohan_user": "root",
  "lvmohan_password": "root",
  "lvmohan_host": "localhost",
  "lvmohan_database": "lvmohan_project"
}
```

- 响应格式（成功，含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "数据库连接成功，当前数据库：lvmohan_project",
  "data": {
    "lvmohan_host": "localhost",
    "lvmohan_user": "root",
    "lvmohan_database": "lvmohan_project",
    "lvmohan_version": "9.3.0",
    "lvmohan_table_count": 0
  }
}
```

- 响应格式（失败，含 JSON 示例）：

```json
{
  "code": 1,
  "msg": "数据库连接失败：Access denied for user 'root'@'localhost' (using password: YES)",
  "data": null
}
```

- 修改时间：2026-11-30 14:20
