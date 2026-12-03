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

---

## 3. 公共内容接口（2026-11-30 15:10）

> 说明：以下接口均为 `GET`，无需登录；分页参数统一为 `lvmohan_page`（默认 1）、`lvmohan_page_size`（默认 10，最大 50）。
> 响应统一为 `{ "code": 0, "msg": "...", "data": {...} }`。

| 接口路径 | 方法 | 请求参数（含示例） | 响应 data 主要内容 |
| --- | --- | --- | --- |
| `/api/lvmohan/banners` | GET | 无 | `lvmohan_list`：轮播图数组（id/标题/图片/跳转/排序） |
| `/api/lvmohan/songs` | GET | `?lvmohan_page=1&lvmohan_page_size=10&lvmohan_category=流行&lvmohan_keyword=夜&lvmohan_sort=hot` | 分页歌曲列表，含歌手名、专辑名、播放量 |
| `/api/lvmohan/songs/hot` | GET | `?lvmohan_limit=6` | 热门歌曲列表 |
| `/api/lvmohan/songs/categories` | GET | 无 | 歌曲分类及数量 |
| `/api/lvmohan/songs/search` | GET | `?lvmohan_keyword=晚风` | 歌曲搜索结果（最多 30 条） |
| `/api/lvmohan/songs/:lvmohan_id` | GET | 路径参数：`/api/lvmohan/songs/3`；可选携带用户 token 以返回点赞状态 | 歌曲详情（歌词、时长、评论数、`lvmohan_is_liked`） |
| `/api/lvmohan/playlists` | GET | `?lvmohan_page=1&lvmohan_page_size=10&lvmohan_tag=治愈&lvmohan_keyword=晚安&lvmohan_recommend=1` | 歌单列表（含曲目数、创建者昵称） |
| `/api/lvmohan/playlists/tags` | GET | 无 | 歌单标签聚合 |
| `/api/lvmohan/playlists/:lvmohan_id` | GET | 路径参数：`/api/lvmohan/playlists/1` | 歌单详情 + `lvmohan_songs` 曲目数组 |
| `/api/lvmohan/artists` | GET | 无 | 歌手列表（按粉丝数排序） |
| `/api/lvmohan/artists/:lvmohan_id` | GET | 路径参数：`/api/lvmohan/artists/1` | 歌手详情 + 热门作品 + 专辑 |
| `/api/lvmohan/search` | GET | `?lvmohan_keyword=夜` | 聚合搜索：`lvmohan_songs` / `lvmohan_playlists` / `lvmohan_artists` |
| `/api/lvmohan/comments` | GET | `?lvmohan_song_id=1` | 指定歌曲的评论列表（含用户昵称头像） |

**请求示例**

```http
GET http://localhost:9119/api/lvmohan/songs?lvmohan_page=1&lvmohan_page_size=3
```

**响应示例（歌曲列表）**

```json
{
  "code": 0,
  "msg": "获取歌曲列表成功",
  "data": {
    "lvmohan_list": [
      {
        "lvmohan_id": 5,
        "lvmohan_name": "山海邮局",
        "lvmohan_artist_name": "苏念",
        "lvmohan_album_name": "山海邮局",
        "lvmohan_cover": "/images/covers/lvmohan_cover_05.jpg",
        "lvmohan_audio_url": "/audio/lvmohan_song_05.wav",
        "lvmohan_duration": 279,
        "lvmohan_category": "流行",
        "lvmohan_play_count": 1874200,
        "lvmohan_like_count": 42600
      }
    ],
    "lvmohan_total": 16,
    "lvmohan_page": 1,
    "lvmohan_page_size": 3,
    "lvmohan_total_page": 6
  }
}
```

- 修改时间：2026-11-30 15:10

---

## 4. 用户鉴权与个人中心接口（2026-11-30 15:10）

| 接口路径 | 方法 | 请求参数（含示例） | 响应 data 主要内容 |
| --- | --- | --- | --- |
| `/api/lvmohan/auth/register` | POST | `{ "lvmohan_username": "lvmohan2", "lvmohan_password": "123456", "lvmohan_nickname": "小吕" }` | `lvmohan_token` + `lvmohan_user` |
| `/api/lvmohan/auth/login` | POST | `{ "lvmohan_username": "lvmohan", "lvmohan_password": "123456" }` | `lvmohan_token` + `lvmohan_user` |
| `/api/lvmohan/auth/profile` | GET | Header：`Authorization: Bearer <token>` | 用户资料 + 点赞数 + 收藏数 |
| `/api/lvmohan/auth/profile` | PUT | Header + `{ "lvmohan_nickname": "吕墨涵", "lvmohan_signature": "听歌写代码" }` | 修改结果 |
| `/api/lvmohan/comments` | POST | Header + `{ "lvmohan_song_id": 1, "lvmohan_content": "这首歌真好听" }` | 新评论对象 |
| `/api/lvmohan/actions/toggle` | POST | Header + `{ "lvmohan_target_type": "song", "lvmohan_target_id": 3, "lvmohan_action_type": "like" }` | `lvmohan_active`（当前是否已点赞/收藏） |
| `/api/lvmohan/actions/my` | GET | Header + `?lvmohan_target_type=song&lvmohan_action_type=like` | 我的点赞歌曲 / 收藏歌单 |
| `/api/lvmohan/actions/history` | POST | Header + `{ "lvmohan_song_id": 5 }` | 记录播放历史并累加播放量 |
| `/api/lvmohan/actions/history` | GET | Header | 我的播放历史（去重，最多 50 条） |
| `/api/lvmohan/actions/history` | DELETE | Header | 清空播放历史 |

**请求示例（登录）**

```json
{ "lvmohan_username": "lvmohan", "lvmohan_password": "123456" }
```

**响应示例（登录成功）**

```json
{
  "code": 0,
  "msg": "登录成功",
  "data": {
    "lvmohan_token": "eyJhbGciOiJIUzI1NiIs...",
    "lvmohan_user": {
      "lvmohan_id": 1,
      "lvmohan_username": "lvmohan",
      "lvmohan_nickname": "吕墨涵",
      "lvmohan_avatar": "/images/avatars/lvmohan_avatar_01.jpg"
    }
  }
}
```

- 修改时间：2026-11-30 15:10

---

## 5. 后台管理接口（2026-11-30 15:10）

> 除 `/login`、`/register` 外，全部需要请求头 `Authorization: Bearer <管理员 token>`；
> 未登录或 token 失效统一返回 HTTP 401：`{ "code": 401, "msg": "管理员未登录或登录已过期", "data": null }`。

| 接口路径 | 方法 | 请求参数（含示例） | 响应 data 主要内容 |
| --- | --- | --- | --- |
| `/api/lvmohan/admin/login` | POST | `{ "lvmohan_username": "lvmohan_admin", "lvmohan_password": "123456" }` | `lvmohan_token` + `lvmohan_admin` |
| `/api/lvmohan/admin/register` | POST | `{ "lvmohan_username": "admin2", "lvmohan_password": "123456", "lvmohan_nickname": "运营二号" }` | `lvmohan_token` + `lvmohan_admin` |
| `/api/lvmohan/admin/profile` | GET | Header | 当前管理员信息 |
| `/api/lvmohan/admin/stats` | GET | Header | 仪表盘：`lvmohan_summary` 统计卡片、`lvmohan_trend` 近 7 日播放、`lvmohan_category` 分类分布、`lvmohan_top_songs` Top10、`lvmohan_latest_comments` |
| `/api/lvmohan/admin/songs` | GET | Header + `?lvmohan_page=1&lvmohan_page_size=10&lvmohan_keyword=夜` | 歌曲分页列表（含歌手、专辑名） |
| `/api/lvmohan/admin/songs/:lvmohan_id` | GET | Header | 歌曲详情 |
| `/api/lvmohan/admin/songs` | POST | Header + `{ "lvmohan_name": "新歌", "lvmohan_artist_id": 1, "lvmohan_album_id": 1, "lvmohan_cover": "/images/covers/lvmohan_cover_01.jpg", "lvmohan_audio_url": "/audio/lvmohan_song_01.wav", "lvmohan_duration": 200, "lvmohan_lyric": "歌词", "lvmohan_category": "流行" }` | `lvmohan_id` |
| `/api/lvmohan/admin/songs/:lvmohan_id` | PUT | Header + 需要修改的字段 | 修改结果 |
| `/api/lvmohan/admin/songs/:lvmohan_id` | DELETE | Header | 删除结果 |
| `/api/lvmohan/admin/playlists` | GET | Header + `?lvmohan_page=1&lvmohan_keyword=治愈` | 歌单分页列表（含曲目数、创建者） |
| `/api/lvmohan/admin/playlists/:lvmohan_id` | GET | Header | 歌单详情 + 曲目列表 |
| `/api/lvmohan/admin/playlists` | POST | Header + `{ "lvmohan_name": "新歌单", "lvmohan_cover": "/images/covers/lvmohan_pl_01.jpg", "lvmohan_tags": "流行", "lvmohan_desc": "简介", "lvmohan_user_id": 1, "lvmohan_is_recommend": 1 }` | `lvmohan_id` |
| `/api/lvmohan/admin/playlists/:lvmohan_id` | PUT | Header + 需要修改的字段 | 修改结果 |
| `/api/lvmohan/admin/playlists/:lvmohan_id` | DELETE | Header | 删除结果 |
| `/api/lvmohan/admin/playlists/:lvmohan_id/songs` | PUT | Header + `{ "lvmohan_song_ids": [1, 3, 5] }` | 曲目已保存 |
| `/api/lvmohan/admin/users` | GET | Header + `?lvmohan_page=1&lvmohan_keyword=吕` | 用户分页列表（不含密码） |
| `/api/lvmohan/admin/users/:lvmohan_id` | GET | Header | 用户详情 |
| `/api/lvmohan/admin/users` | POST | Header + `{ "lvmohan_username": "user9", "lvmohan_nickname": "新用户", "lvmohan_password": "123456" }` | `lvmohan_id` |
| `/api/lvmohan/admin/users/:lvmohan_id` | PUT | Header + 需要修改的字段 | 修改结果 |
| `/api/lvmohan/admin/users/:lvmohan_id` | DELETE | Header | 删除结果 |
| `/api/lvmohan/admin/users/:lvmohan_id/password` | PUT | Header + `{ "lvmohan_password": "123456" }` | 密码已重置 |
| `/api/lvmohan/admin/users/:lvmohan_id/status` | PUT | Header | 启用/禁用切换结果 |
| `/api/lvmohan/admin/comments` | GET | Header + `?lvmohan_page=1&lvmohan_page_size=10&lvmohan_keyword=好听` | 评论分页列表（含用户昵称、歌曲名） |
| `/api/lvmohan/admin/comments/:lvmohan_id` | GET | Header | 评论详情 |
| `/api/lvmohan/admin/comments` | POST | Header + `{ "lvmohan_song_id": 1, "lvmohan_user_id": 1, "lvmohan_content": "评论内容" }` | `lvmohan_id` |
| `/api/lvmohan/admin/comments/:lvmohan_id` | PUT | Header + `{ "lvmohan_status": 0 }` | 修改结果 |
| `/api/lvmohan/admin/comments/:lvmohan_id` | DELETE | Header | 删除结果 |

**响应示例（仪表盘统计）**

```json
{
  "code": 0,
  "msg": "获取仪表盘数据成功",
  "data": {
    "lvmohan_summary": {
      "lvmohan_user_total": 8,
      "lvmohan_song_total": 16,
      "lvmohan_playlist_total": 8,
      "lvmohan_comment_total": 12,
      "lvmohan_play_total": 18248900
    },
    "lvmohan_trend": [{ "lvmohan_date": "11-28", "lvmohan_count": 5 }],
    "lvmohan_category": [{ "lvmohan_name": "流行", "lvmohan_count": 3, "lvmohan_play_count": 3745100 }],
    "lvmohan_top_songs": [{ "lvmohan_id": 5, "lvmohan_name": "山海邮局", "lvmohan_play_count": 1874200 }],
    "lvmohan_latest_comments": [{ "lvmohan_id": 12, "lvmohan_content": "…", "lvmohan_nickname": "苏小暖" }]
  }
}
```

- 修改时间：2026-11-30 15:10

---

## 3. 每日推荐（推荐算法）

- 接口路径：`/api/lvmohan/recommend/daily`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| lvmohan_limit | query | number | 否 | 返回条数，默认 10，上限 30 |
| Authorization | header | string | 否 | `Bearer {token}`；未登录则以热度兜底 |

- 请求示例：

```http
GET http://localhost:9119/api/lvmohan/recommend/daily?lvmohan_limit=10
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
```

- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "根据你的听歌口味生成推荐",
  "data": {
    "lvmohan_cold_start": false,
    "lvmohan_algorithm": "混合推荐：内容相似度 0.5 + 物品协同过滤 0.35 + 热度衰减 0.15",
    "lvmohan_taste": { "摇滚": 0.999, "独立": 1, "治愈": 0.189 },
    "lvmohan_total": 1,
    "lvmohan_list": [
      {
        "id": 8,
        "name": "逆风奔跑",
        "artistName": "江迟",
        "cover": "/images/covers/lvmohan_cover_08.jpg",
        "category": "摇滚",
        "lvmohan_score": 0.5833,
        "lvmohan_reason": "你常听「摇滚」，为你推荐同类",
        "lvmohan_detail": { "lvmohan_content": 0.999, "lvmohan_collaborative": 0, "lvmohan_hot": 0.5591 }
      }
    ]
  }
}
```

- 修改时间：2026-12-03 14:05

---

## 附录 A：推荐类接口补充 audioUrl 字段（修改说明）

- 接口路径：`/api/lvmohan/recommend/daily`、`/api/lvmohan/recommend/similar/:lvmohan_id`、`/api/lvmohan/recommend/hot`
- HTTP 方法：`GET`（接口本身未变，仅补充响应字段）
- 请求参数：与原第 3、4、5 条完全一致，无需改动调用方式
- 修改内容：`lvmohan_list` 中每个歌曲对象新增 `audioUrl`（音频地址），前端可直接用于播放器播放
- 响应格式（含 JSON 示例，节选）：

```json
{
  "code": 0,
  "msg": "根据你的听歌口味生成推荐",
  "data": {
    "lvmohan_cold_start": false,
    "lvmohan_algorithm": "混合推荐：内容相似度 0.5 + 物品协同过滤 0.35 + 热度衰减 0.15",
    "lvmohan_taste": { "摇滚": 0.999, "独立": 1 },
    "lvmohan_total": 1,
    "lvmohan_list": [
      {
        "id": 8,
        "name": "逆风奔跑",
        "artistName": "江迟",
        "cover": "/images/covers/lvmohan_cover_08.jpg",
        "audioUrl": "/audio/lvmohan_song_08.wav",
        "duration": 245,
        "category": "摇滚",
        "lvmohan_score": 0.5833,
        "lvmohan_reason": "你常听「摇滚」，为你推荐同类",
        "lvmohan_detail": { "lvmohan_content": 0.999, "lvmohan_collaborative": 0, "lvmohan_hot": 0.5591 }
      }
    ]
  }
}
```

- 修改时间：2026-12-03 17:45

---

## 附录 B：全站搜索接口补充分类匹配（修改说明）

- 接口路径：`/api/lvmohan/search`
- HTTP 方法：`GET`
- 请求参数：不变，`lvmohan_keyword`（必填）
- 修改内容：歌曲匹配条件由「歌曲名 / 歌手名」扩展为「歌曲名 / 歌手名 / 歌曲分类」，
  使「治愈」「摇滚」这类曲风关键词也能检索到歌曲；歌单与歌手匹配规则不变
- 响应格式：不变，仍为 `{ code, msg, data: { lvmohan_keyword, lvmohan_songs, lvmohan_playlists, lvmohan_artists, lvmohan_total } }`
- 示例：`GET /api/lvmohan/search?lvmohan_keyword=治愈` 的 `lvmohan_songs` 返回该分类下按播放量倒序的歌曲

- 修改时间：2026-12-03 17:45

---

## 4. 相似歌曲（Item-CF）

- 接口路径：`/api/lvmohan/recommend/similar/:lvmohan_id`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| lvmohan_id | path | number | 是 | 基准歌曲 id |
| lvmohan_limit | query | number | 否 | 返回条数，默认 6，上限 20 |

- 请求示例：

```http
GET http://localhost:9119/api/lvmohan/recommend/similar/5?lvmohan_limit=6
```

- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "获取相似歌曲成功",
  "data": {
    "lvmohan_algorithm": "Item-CF 共现相似度 0.5 + 同分类 0.3 + 同歌手 0.2",
    "lvmohan_total": 1,
    "lvmohan_list": [
      { "id": 3, "name": "晚风与你", "artistName": "林晚风", "category": "民谣", "lvmohan_score": 0.5, "lvmohan_reason": "听众重合度高" }
    ]
  }
}
```

- 修改时间：2026-12-03 14:05

---

## 5. 热度榜（热度 + 时间衰减）

- 接口路径：`/api/lvmohan/recommend/hot`
- HTTP 方法：`GET`
- 请求参数：

| 参数 | 位置 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- | --- |
| lvmohan_limit | query | number | 否 | 返回条数，默认 10，上限 50 |

- 请求示例：

```http
GET http://localhost:9119/api/lvmohan/recommend/hot?lvmohan_limit=10
```

- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "获取热度榜成功",
  "data": {
    "lvmohan_algorithm": "(播放量 + 5×点赞量) × e^(-λt)，半衰期 30 天",
    "lvmohan_total": 1,
    "lvmohan_list": [
      { "id": 5, "name": "山海邮局", "artistName": "苏念", "playCount": 1874200, "lvmohan_hot_score": 507432.37 }
    ]
  }
}
```

- 修改时间：2026-12-03 14:05

---

## 6. AI 服务状态

- 接口路径：`/api/lvmohan/ai/status`
- HTTP 方法：`GET`
- 请求参数：无
- 请求示例：

```http
GET http://localhost:9119/api/lvmohan/ai/status
```

- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "获取 AI 服务状态成功",
  "data": {
    "lvmohan_configured": true,
    "lvmohan_model": "deepseek-chat",
    "lvmohan_features": ["ai_review", "ai_search"]
  }
}
```

- 修改时间：2026-12-03 14:05

---

## 7. AI 乐评（LLM）

- 接口路径：`/api/lvmohan/ai/review`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| lvmohan_song_id | number | 是 | 歌曲 id |

- 请求示例：

```json
{ "lvmohan_song_id": 5 }
```

- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "AI 乐评生成成功",
  "data": {
    "lvmohan_song_id": 5,
    "lvmohan_song_name": "山海邮局",
    "lvmohan_source": "llm",
    "lvmohan_model": "deepseek-chat",
    "lvmohan_review": "《山海邮局》的前奏像一封没寄出的信……"
  }
}
```

> `lvmohan_source` 为 `llm` 表示真实调用大模型；为 `local` 表示未配置 `LLM_API_KEY`，已自动降级为本地模板文案（接口始终可用）。

- 修改时间：2026-12-03 14:05

---

## 8. AI 找歌（搜索意图识别）

- 接口路径：`/api/lvmohan/ai/search`
- HTTP 方法：`POST`
- 请求参数（JSON Body）：

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| lvmohan_keyword | string | 是 | 用户自然语言输入，如「下雨天适合听的安静的歌」 |

- 请求示例：

```json
{ "lvmohan_keyword": "下雨天适合听的安静的歌" }
```

- 响应格式（含 JSON 示例）：

```json
{
  "code": 0,
  "msg": "已理解你的需求",
  "data": {
    "lvmohan_keyword": "下雨天适合听的安静的歌",
    "lvmohan_source": "llm",
    "lvmohan_model": "deepseek-chat",
    "lvmohan_intent": {
      "lvmohan_category": "治愈",
      "lvmohan_keywords": ["雨天", "安静"],
      "lvmohan_mood": "平静略带忧郁",
      "lvmohan_reason": "用户想要舒缓安静的歌曲"
    },
    "lvmohan_total": 3,
    "lvmohan_list": [
      { "lvmohan_id": 11, "lvmohan_name": "月光渡口", "lvmohan_artist_name": "叶栖", "lvmohan_category": "治愈" }
    ]
  }
}
```

- 修改时间：2026-12-03 14:05
