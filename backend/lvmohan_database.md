# 数据库记录（lvmohan_database.md）

> 规则：每次建表、改表或插入数据后，按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
> 禁止覆盖已有内容；仅凭本文件即可在新机器上完整重建数据库。
>
> 连接信息：MySQL，用户名/密码见 `backend/.env`（`DB_USER`、`DB_PASSWORD`、`DB_HOST`、`DB_NAME`）。

---

## 1. 创建数据库（2026-11-30 14:19）

```sql
CREATE DATABASE IF NOT EXISTS `lvmohan_project`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
```

---

> 后续建表、改表与测试数据 INSERT 语句将按执行顺序继续追加于本文件末尾。
