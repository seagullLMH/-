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

## 2. 建表（2026-11-30 14:40）

> 说明：表名与字段名统一以 `lvmohan_` 开头；字符集统一 utf8mb4；不建立外键约束（便于后台增删改），仅建索引。

### 2.1 用户表 lvmohan_user

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_user` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `lvmohan_username` VARCHAR(50) NOT NULL COMMENT '登录用户名',
  `lvmohan_password` VARCHAR(255) NOT NULL COMMENT 'bcrypt 加密后的密码',
  `lvmohan_nickname` VARCHAR(50) NOT NULL COMMENT '昵称',
  `lvmohan_avatar` VARCHAR(255) DEFAULT '' COMMENT '头像地址',
  `lvmohan_signature` VARCHAR(255) DEFAULT '' COMMENT '个性签名',
  `lvmohan_gender` TINYINT DEFAULT 0 COMMENT '性别 0未知 1男 2女',
  `lvmohan_role` VARCHAR(20) DEFAULT 'user' COMMENT '角色 user',
  `lvmohan_status` TINYINT DEFAULT 1 COMMENT '状态 1正常 0禁用',
  `lvmohan_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`lvmohan_id`),
  UNIQUE KEY `uk_lvmohan_username` (`lvmohan_username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';
```

### 2.2 管理员表 lvmohan_admin

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_admin` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '管理员ID',
  `lvmohan_username` VARCHAR(50) NOT NULL COMMENT '登录用户名',
  `lvmohan_password` VARCHAR(255) NOT NULL COMMENT 'bcrypt 加密后的密码',
  `lvmohan_nickname` VARCHAR(50) NOT NULL COMMENT '管理员昵称',
  `lvmohan_role` VARCHAR(20) DEFAULT 'admin' COMMENT '角色 admin/super',
  `lvmohan_status` TINYINT DEFAULT 1 COMMENT '状态 1正常 0禁用',
  `lvmohan_last_login_at` DATETIME DEFAULT NULL COMMENT '最后登录时间',
  `lvmohan_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lvmohan_id`),
  UNIQUE KEY `uk_lvmohan_admin_username` (`lvmohan_username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='后台管理员表';
```

### 2.3 歌手表 lvmohan_artist

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_artist` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '歌手ID',
  `lvmohan_name` VARCHAR(50) NOT NULL COMMENT '歌手名',
  `lvmohan_avatar` VARCHAR(255) DEFAULT '' COMMENT '头像',
  `lvmohan_region` VARCHAR(20) DEFAULT '' COMMENT '地区',
  `lvmohan_intro` TEXT COMMENT '简介',
  `lvmohan_fans_count` INT DEFAULT 0 COMMENT '粉丝数',
  `lvmohan_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_artist_name` (`lvmohan_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='歌手表';
```

### 2.4 专辑表 lvmohan_album

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_album` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '专辑ID',
  `lvmohan_name` VARCHAR(80) NOT NULL COMMENT '专辑名',
  `lvmohan_artist_id` INT UNSIGNED NOT NULL COMMENT '歌手ID',
  `lvmohan_cover` VARCHAR(255) DEFAULT '' COMMENT '封面',
  `lvmohan_publish_date` DATE DEFAULT NULL COMMENT '发行日期',
  `lvmohan_intro` VARCHAR(500) DEFAULT '' COMMENT '专辑简介',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_album_artist` (`lvmohan_artist_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='专辑表';
```

### 2.5 歌曲表 lvmohan_song

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_song` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '歌曲ID',
  `lvmohan_name` VARCHAR(80) NOT NULL COMMENT '歌曲名',
  `lvmohan_artist_id` INT UNSIGNED NOT NULL COMMENT '歌手ID',
  `lvmohan_album_id` INT UNSIGNED DEFAULT NULL COMMENT '专辑ID',
  `lvmohan_cover` VARCHAR(255) DEFAULT '' COMMENT '封面',
  `lvmohan_audio_url` VARCHAR(255) DEFAULT '' COMMENT '音频地址',
  `lvmohan_duration` INT DEFAULT 0 COMMENT '时长（秒）',
  `lvmohan_lyric` TEXT COMMENT '歌词',
  `lvmohan_category` VARCHAR(20) DEFAULT '' COMMENT '分类',
  `lvmohan_play_count` INT DEFAULT 0 COMMENT '播放量',
  `lvmohan_like_count` INT DEFAULT 0 COMMENT '点赞数',
  `lvmohan_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '上架时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_song_name` (`lvmohan_name`),
  KEY `idx_lvmohan_song_artist` (`lvmohan_artist_id`),
  KEY `idx_lvmohan_song_category` (`lvmohan_category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='歌曲表';
```

### 2.6 歌单表 lvmohan_playlist

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_playlist` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '歌单ID',
  `lvmohan_name` VARCHAR(80) NOT NULL COMMENT '歌单名',
  `lvmohan_cover` VARCHAR(255) DEFAULT '' COMMENT '封面',
  `lvmohan_tags` VARCHAR(80) DEFAULT '' COMMENT '标签（逗号分隔）',
  `lvmohan_desc` VARCHAR(500) DEFAULT '' COMMENT '简介',
  `lvmohan_user_id` INT UNSIGNED DEFAULT NULL COMMENT '创建者用户ID',
  `lvmohan_play_count` INT DEFAULT 0 COMMENT '播放量',
  `lvmohan_is_recommend` TINYINT DEFAULT 0 COMMENT '0普通 1推荐',
  `lvmohan_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_playlist_name` (`lvmohan_name`),
  KEY `idx_lvmohan_playlist_recommend` (`lvmohan_is_recommend`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='歌单表';
```

### 2.7 歌单歌曲关联表 lvmohan_playlist_song

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_playlist_song` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `lvmohan_playlist_id` INT UNSIGNED NOT NULL COMMENT '歌单ID',
  `lvmohan_song_id` INT UNSIGNED NOT NULL COMMENT '歌曲ID',
  `lvmohan_sort` INT DEFAULT 0 COMMENT '排序',
  `lvmohan_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '添加时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_ps_playlist` (`lvmohan_playlist_id`),
  KEY `idx_lvmohan_ps_song` (`lvmohan_song_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='歌单歌曲关联表';
```

### 2.8 评论表 lvmohan_comment

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_comment` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  `lvmohan_song_id` INT UNSIGNED NOT NULL COMMENT '歌曲ID（评论对象）',
  `lvmohan_user_id` INT UNSIGNED NOT NULL COMMENT '评论用户ID',
  `lvmohan_content` VARCHAR(500) NOT NULL COMMENT '评论内容',
  `lvmohan_like_count` INT DEFAULT 0 COMMENT '点赞数',
  `lvmohan_parent_id` INT UNSIGNED DEFAULT 0 COMMENT '父评论ID，0为一级评论',
  `lvmohan_status` TINYINT DEFAULT 1 COMMENT '状态 1正常 0屏蔽',
  `lvmohan_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_comment_song` (`lvmohan_song_id`),
  KEY `idx_lvmohan_comment_user` (`lvmohan_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='评论表';
```

### 2.9 用户互动表 lvmohan_user_action

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_user_action` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `lvmohan_user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `lvmohan_target_type` VARCHAR(20) NOT NULL COMMENT '对象类型 song/playlist',
  `lvmohan_target_id` INT UNSIGNED NOT NULL COMMENT '对象ID',
  `lvmohan_action_type` VARCHAR(20) NOT NULL COMMENT '动作 like/collect',
  `lvmohan_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`lvmohan_id`),
  UNIQUE KEY `uk_lvmohan_action` (`lvmohan_user_id`, `lvmohan_target_type`, `lvmohan_target_id`, `lvmohan_action_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户点赞收藏表';
```

### 2.10 轮播图表 lvmohan_banner

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_banner` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '轮播图ID',
  `lvmohan_title` VARCHAR(80) NOT NULL COMMENT '标题',
  `lvmohan_image` VARCHAR(255) NOT NULL COMMENT '图片地址',
  `lvmohan_link` VARCHAR(255) DEFAULT '' COMMENT '跳转地址',
  `lvmohan_sort` INT DEFAULT 0 COMMENT '排序',
  `lvmohan_status` TINYINT DEFAULT 1 COMMENT '状态 1上线 0下线',
  `lvmohan_created_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lvmohan_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='首页轮播图表';
```

### 2.11 播放历史表 lvmohan_play_history

```sql
CREATE TABLE IF NOT EXISTS `lvmohan_play_history` (
  `lvmohan_id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键',
  `lvmohan_user_id` INT UNSIGNED NOT NULL COMMENT '用户ID',
  `lvmohan_song_id` INT UNSIGNED NOT NULL COMMENT '歌曲ID',
  `lvmohan_played_at` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '播放时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_history_user` (`lvmohan_user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='播放历史表';
```

---

## 3. 测试数据（2026-11-30 14:45）

> 说明：所有用户与管理员账号的初始密码均为 `123456`（bcrypt 加密后存储）。

### 3.1 用户数据（8 条）

```sql
INSERT INTO `lvmohan_user` (`lvmohan_username`, `lvmohan_password`, `lvmohan_nickname`, `lvmohan_avatar`, `lvmohan_signature`, `lvmohan_gender`, `lvmohan_role`, `lvmohan_status`, `lvmohan_created_at`) VALUES
('lvmohan', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '吕墨涵', '/images/avatars/lvmohan_avatar_01.jpg', '用代码写一首关于晚风的歌', 1, 'user', 1, '2026-09-01 10:20:00'),
('linxiaoman', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '林小满', '/images/avatars/lvmohan_avatar_02.jpg', '每天都要听歌', 2, 'user', 1, '2026-09-03 11:05:00'),
('chenmo', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '陈默', '/images/avatars/lvmohan_avatar_03.jpg', '安静听歌，认真生活', 1, 'user', 1, '2026-09-08 09:12:00'),
('suxiaonuan', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '苏小暖', '/images/avatars/lvmohan_avatar_04.jpg', '治愈系歌单收藏家', 2, 'user', 1, '2026-09-15 20:30:00'),
('zhouye', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '周野', '/images/avatars/lvmohan_avatar_05.jpg', '民谣与远方的信', 1, 'user', 1, '2026-09-20 14:48:00'),
('yezhiqiu', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '叶知秋', '/images/avatars/lvmohan_avatar_06.jpg', '电子乐重度患者', 2, 'user', 1, '2026-10-02 08:55:00'),
('gunanzhou', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '顾南舟', '/images/avatars/lvmohan_avatar_07.jpg', '摇滚不死，热血不凉', 1, 'user', 1, '2026-10-11 19:20:00'),
('wenyining', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '温以宁', '/images/avatars/lvmohan_avatar_08.jpg', '晚安，好梦', 2, 'user', 0, '2026-10-25 22:10:00');
```

### 3.2 管理员数据（8 条）

```sql
INSERT INTO `lvmohan_admin` (`lvmohan_username`, `lvmohan_password`, `lvmohan_nickname`, `lvmohan_role`, `lvmohan_status`, `lvmohan_last_login_at`, `lvmohan_created_at`) VALUES
('lvmohan_admin', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '吕墨涵（超级管理员）', 'super', 1, '2026-11-30 09:12:00', '2026-09-01 09:00:00'),
('content_zhou', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '周内容运营', 'admin', 1, '2026-11-29 17:40:00', '2026-09-10 09:00:00'),
('audit_li', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '李内容审核', 'admin', 1, '2026-11-28 11:05:00', '2026-09-12 09:00:00'),
('ops_wang', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '王运维', 'admin', 1, '2026-11-27 08:30:00', '2026-09-18 09:00:00'),
('editor_sun', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '孙编辑', 'admin', 1, '2026-11-26 15:22:00', '2026-09-25 09:00:00'),
('data_qian', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '钱数据分析', 'admin', 1, '2026-11-25 10:18:00', '2026-10-06 09:00:00'),
('support_zhao', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '赵客服主管', 'admin', 1, '2026-11-24 16:02:00', '2026-10-15 09:00:00'),
('temp_chen', '$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6', '陈实习编辑', 'admin', 0, NULL, '2026-11-01 09:00:00');
```

### 3.3 歌手数据（8 条）

```sql
INSERT INTO `lvmohan_artist` (`lvmohan_name`, `lvmohan_avatar`, `lvmohan_region`, `lvmohan_intro`, `lvmohan_fans_count`, `lvmohan_created_at`) VALUES
('许墨白', '/images/avatars/lvmohan_artist_01.jpg', '内地', '华语流行男声，擅长把城市夜色写进旋律里。', 128600, '2026-09-01 09:00:00'),
('林晚风', '/images/avatars/lvmohan_artist_02.jpg', '内地', '民谣创作人，代表作《晚风与你》。', 96500, '2026-09-01 09:00:00'),
('苏念', '/images/avatars/lvmohan_artist_03.jpg', '港台', '温柔女声，擅长治愈系慢歌。', 174200, '2026-09-01 09:00:00'),
('江迟', '/images/avatars/lvmohan_artist_04.jpg', '内地', '摇滚乐队主唱，热血与少年感兼具。', 88300, '2026-09-01 09:00:00'),
('鹿鸣', '/images/avatars/lvmohan_artist_05.jpg', '内地', '电子音乐制作人，专注合成器音色。', 73100, '2026-09-01 09:00:00'),
('叶栖', '/images/avatars/lvmohan_artist_06.jpg', '日本', '治愈系创作女声，作品多为深夜安静系。', 142800, '2026-09-01 09:00:00'),
('温砚', '/images/avatars/lvmohan_artist_07.jpg', '内地', '说唱歌手，歌词写实，节奏鲜明。', 65400, '2026-09-01 09:00:00'),
('顾青禾', '/images/avatars/lvmohan_artist_08.jpg', '欧美', '独立流行唱作人，编曲清爽。', 51700, '2026-09-01 09:00:00');
```

### 3.4 专辑数据（8 条）

```sql
INSERT INTO `lvmohan_album` (`lvmohan_name`, `lvmohan_artist_id`, `lvmohan_cover`, `lvmohan_publish_date`, `lvmohan_intro`) VALUES
('城市夜航', 1, '/images/covers/lvmohan_cover_01.jpg', '2023-05-12', '写给每一个加班到深夜的人。'),
('晚风与你', 2, '/images/covers/lvmohan_cover_02.jpg', '2022-09-01', '一张关于夏天和远方的民谣专辑。'),
('山海邮局', 3, '/images/covers/lvmohan_cover_03.jpg', '2024-03-18', '把想念寄往山海之间。'),
('第七个夏天', 4, '/images/covers/lvmohan_cover_04.jpg', '2021-07-07', '摇滚与少年感的第一次碰撞。'),
('无声告白', 5, '/images/covers/lvmohan_cover_05.jpg', '2023-11-11', '用合成器说一句没有声音的告白。'),
('月光渡口', 6, '/images/covers/lvmohan_cover_06.jpg', '2020-12-24', '深夜治愈系专辑，适合睡前单曲循环。'),
('霓虹深处', 7, '/images/covers/lvmohan_cover_07.jpg', '2024-06-01', '城市霓虹下的说唱叙事。'),
('少年游', 8, '/images/covers/lvmohan_cover_08.jpg', '2022-04-20', '独立流行的清爽之作。');
```

### 3.5 歌曲数据（16 条）

```sql
INSERT INTO `lvmohan_song` (`lvmohan_name`, `lvmohan_artist_id`, `lvmohan_album_id`, `lvmohan_cover`, `lvmohan_audio_url`, `lvmohan_duration`, `lvmohan_lyric`, `lvmohan_category`, `lvmohan_play_count`, `lvmohan_like_count`, `lvmohan_created_at`) VALUES
('城市夜航', 1, 1, '/images/covers/lvmohan_cover_01.jpg', '/audio/lvmohan_song_01.wav', 245, '城市的灯一盏一盏亮起\n我在末班车上想你的名字\n夜航的船没有归期\n只剩耳机里循环的旋律', '流行', 1285600, 24580, '2026-10-01 09:00:00'),
('凌晨四点的地铁', 1, 1, '/images/covers/lvmohan_cover_02.jpg', '/audio/lvmohan_song_02.wav', 218, '凌晨四点没有人说话\n地铁穿过城市的骨架\n我把心事写进手机备忘\n等一个不会来的回答', '流行', 986300, 18340, '2026-10-01 09:05:00'),
('晚风与你', 2, 2, '/images/covers/lvmohan_cover_03.jpg', '/audio/lvmohan_song_03.wav', 262, '晚风穿过南方的巷口\n你说夏天还没有走\n我把吉他调到最温柔\n唱一首只给你听的歌', '民谣', 1523800, 31200, '2026-10-02 09:00:00'),
('南方的信', 2, 2, '/images/covers/lvmohan_cover_04.jpg', '/audio/lvmohan_song_04.wav', 236, '我写过一封南方的信\n寄给没有地址的青春\n邮差说那里早已拆迁\n只剩下一树槐花还在开', '民谣', 642100, 12580, '2026-10-02 09:05:00'),
('山海邮局', 3, 3, '/images/covers/lvmohan_cover_05.jpg', '/audio/lvmohan_song_05.wav', 279, '把想念塞进信封\n盖上山海邮局的章\n如果风能替我送达\n就别再让我等太久', '流行', 1874200, 42600, '2026-10-03 09:00:00'),
('借我一束光', 3, 3, '/images/covers/lvmohan_cover_06.jpg', '/audio/lvmohan_song_06.wav', 251, '借我一束光\n照亮所有没说出口的话\n如果黑夜太漫长\n就让我陪你走一段', '治愈', 1120500, 28900, '2026-10-03 09:05:00'),
('第七个夏天', 4, 4, '/images/covers/lvmohan_cover_07.jpg', '/audio/lvmohan_song_07.wav', 288, '第七个夏天我们还在唱\n汗水把青春冲洗得发亮\n就算世界把我们都遗忘\n也要把音量开到最响', '摇滚', 876400, 19800, '2026-10-04 09:00:00'),
('逆风奔跑', 4, 4, '/images/covers/lvmohan_cover_08.jpg', '/audio/lvmohan_song_08.wav', 264, '逆着风一路奔跑\n把质疑全部甩在身后\n我知道终点还很远\n但我不想停在这里', '摇滚', 1032900, 21450, '2026-10-04 09:05:00'),
('无声告白', 5, 5, '/images/covers/lvmohan_cover_09.jpg', '/audio/lvmohan_song_05.wav', 233, '没有声音的告白\n藏在每一段和弦之外\n如果你听见了节拍\n那就是我在说爱', '电子', 1365800, 26700, '2026-10-05 09:00:00'),
('霓虹脉冲', 5, 5, '/images/covers/lvmohan_cover_10.jpg', '/audio/lvmohan_song_06.wav', 207, '霓虹在血管里脉冲\n城市跟着鼓点呼吸\n把烦恼都调成静音\n今晚只听自己的心跳', '电子', 925700, 17300, '2026-10-05 09:05:00'),
('月光渡口', 6, 6, '/images/covers/lvmohan_cover_11.jpg', '/audio/lvmohan_song_03.wav', 296, '月光落在渡口的水面\n小船摇着谁的思念\n睡不着的人别回头看\n星星会替你许愿', '治愈', 1693400, 38100, '2026-10-06 09:00:00'),
('樱花与旧信', 6, 6, '/images/covers/lvmohan_cover_12.jpg', '/audio/lvmohan_song_04.wav', 241, '樱花落在旧信上\n字迹已经微微泛黄\n那年春天说过的话\n如今只剩一页纸张', '治愈', 748200, 15230, '2026-10-06 09:05:00'),
('霓虹深处', 7, 7, '/images/covers/lvmohan_cover_01.jpg', '/audio/lvmohan_song_07.wav', 224, '霓虹深处的街口\n有人卖梦有人买酒\n我把故事写成韵脚\n在凌晨两点开口', '说唱', 1184200, 25600, '2026-10-07 09:00:00'),
('街角回声', 7, 7, '/images/covers/lvmohan_cover_02.jpg', '/audio/lvmohan_song_08.wav', 219, '街角的回声还没散\n脚步声敲打着夜晚\n我曾经许下的愿望\n都变成了歌词的片段', '说唱', 684900, 13900, '2026-10-07 09:05:00'),
('少年游', 8, 8, '/images/covers/lvmohan_cover_03.jpg', '/audio/lvmohan_song_01.wav', 257, '少年游过山与海\n把喜欢都唱成未来\n不必问归途多远\n风会带我去你在的地方', '独立', 1492600, 33400, '2026-10-08 09:00:00'),
('远方来客', 8, 8, '/images/covers/lvmohan_cover_04.jpg', '/audio/lvmohan_song_02.wav', 238, '我是远方的来客\n带着一身风尘与月色\n如果你愿意听我唱\n我就把故事留在这里', '独立', 812300, 16700, '2026-10-08 09:05:00');
```

### 3.6 歌单数据（8 条）

```sql
INSERT INTO `lvmohan_playlist` (`lvmohan_name`, `lvmohan_cover`, `lvmohan_tags`, `lvmohan_desc`, `lvmohan_user_id`, `lvmohan_play_count`, `lvmohan_is_recommend`, `lvmohan_created_at`) VALUES
('深夜独自循环的治愈歌单', '/images/covers/lvmohan_pl_01.jpg', '治愈,流行', '献给每一个睡不着的深夜。', 1, 286500, 1, '2026-10-10 21:00:00'),
('通勤路上的电子节拍', '/images/covers/lvmohan_pl_02.jpg', '电子,提神', '地铁与耳机，城市通勤的最佳拍档。', 2, 198300, 1, '2026-10-11 08:30:00'),
('民谣里的夏天', '/images/covers/lvmohan_pl_03.jpg', '民谣,夏天', '吉他一响，就是南方的风。', 3, 342700, 1, '2026-10-12 15:20:00'),
('摇滚不死，热血不凉', '/images/covers/lvmohan_pl_04.jpg', '摇滚,热血', '把音量开到最大，把青春唱到尽头。', 4, 156900, 0, '2026-10-13 20:10:00'),
('晚安，好梦', '/images/covers/lvmohan_pl_05.jpg', '治愈,助眠', '闭上眼睛，让旋律替你关灯。', 5, 421800, 1, '2026-10-14 23:00:00'),
('说唱燃起来', '/images/covers/lvmohan_pl_06.jpg', '说唱,节奏', '韵脚落在城市的水泥地上。', 6, 132400, 0, '2026-10-15 18:40:00'),
('独立音乐精选集', '/images/covers/lvmohan_pl_07.jpg', '独立,小众', '不跟随潮流，只跟随耳朵。', 7, 97800, 1, '2026-10-16 12:00:00'),
('华语流行热歌榜', '/images/covers/lvmohan_pl_08.jpg', '流行,热歌', '每周更新的华语流行热歌合集。', 8, 567200, 1, '2026-10-17 10:00:00');
```

### 3.7 歌单歌曲关联数据（24 条）

```sql
INSERT INTO `lvmohan_playlist_song` (`lvmohan_playlist_id`, `lvmohan_song_id`, `lvmohan_sort`) VALUES
(1, 6, 1), (1, 11, 2), (1, 12, 3),
(2, 9, 1), (2, 10, 2), (2, 5, 3),
(3, 3, 1), (3, 4, 2), (3, 16, 3),
(4, 7, 1), (4, 8, 2), (4, 1, 3),
(5, 11, 1), (5, 12, 2), (5, 6, 3),
(6, 13, 1), (6, 14, 2), (6, 10, 3),
(7, 15, 1), (7, 16, 2), (7, 4, 3),
(8, 5, 1), (8, 1, 2), (8, 2, 3);
```

### 3.8 评论数据（12 条）

```sql
INSERT INTO `lvmohan_comment` (`lvmohan_song_id`, `lvmohan_user_id`, `lvmohan_content`, `lvmohan_like_count`, `lvmohan_parent_id`, `lvmohan_status`, `lvmohan_created_at`) VALUES
(1, 2, '凌晨的末班车配上这首歌，突然就不困了。', 128, 0, 1, '2026-11-01 23:12:00'),
(1, 3, '副歌那句“夜航的船没有归期”太戳了。', 86, 0, 1, '2026-11-02 08:40:00'),
(1, 4, '循环了三十遍，越听越有味道。', 54, 0, 1, '2026-11-03 19:05:00'),
(1, 5, '同感，前奏一出来就安静了。', 12, 2, 1, '2026-11-03 20:15:00'),
(3, 6, '晚风一吹，好像真的回到了那个夏天。', 203, 0, 1, '2026-11-04 21:30:00'),
(3, 1, '吉他编曲太干净了，收藏了。', 97, 0, 1, '2026-11-05 12:08:00'),
(3, 7, '这首歌适合单曲循环一整个下午。', 41, 0, 1, '2026-11-06 16:22:00'),
(5, 8, '山海邮局这个歌名就值一个收藏。', 156, 0, 1, '2026-11-07 10:00:00'),
(5, 2, '编曲层次很丰富，值得戴上耳机细听。', 63, 0, 1, '2026-11-08 11:45:00'),
(7, 3, '现场版更炸，希望以后能听到。', 78, 0, 1, '2026-11-09 22:10:00'),
(11, 4, '睡前必听，闭眼就是月光和水面。', 219, 0, 1, '2026-11-10 23:50:00'),
(15, 5, '少年游的旋律一响，青春就回来了。', 132, 0, 1, '2026-11-12 18:30:00');
```

### 3.9 用户点赞收藏数据（12 条）

```sql
INSERT INTO `lvmohan_user_action` (`lvmohan_user_id`, `lvmohan_target_type`, `lvmohan_target_id`, `lvmohan_action_type`, `lvmohan_created_at`) VALUES
(1, 'song', 3, 'like', '2026-11-02 21:10:00'),
(1, 'song', 5, 'like', '2026-11-03 21:12:00'),
(1, 'playlist', 1, 'collect', '2026-11-03 21:15:00'),
(1, 'playlist', 5, 'collect', '2026-11-04 22:00:00'),
(2, 'song', 1, 'like', '2026-11-04 09:00:00'),
(2, 'playlist', 2, 'collect', '2026-11-05 08:20:00'),
(3, 'song', 11, 'like', '2026-11-05 23:30:00'),
(3, 'playlist', 3, 'collect', '2026-11-06 19:00:00'),
(4, 'song', 7, 'like', '2026-11-06 20:40:00'),
(4, 'playlist', 4, 'collect', '2026-11-07 21:20:00'),
(5, 'song', 15, 'like', '2026-11-08 18:05:00'),
(6, 'song', 9, 'like', '2026-11-09 12:15:00');
```

### 3.10 轮播图数据（8 条）

```sql
INSERT INTO `lvmohan_banner` (`lvmohan_title`, `lvmohan_image`, `lvmohan_link`, `lvmohan_sort`, `lvmohan_status`, `lvmohan_created_at`) VALUES
('深夜治愈歌单 · 今夜好眠', '/images/banners/lvmohan_banner_01.jpg', '/playlist-detail.html?id=5', 1, 1, '2026-11-01 09:00:00'),
('华语流行热歌榜 · 每周更新', '/images/banners/lvmohan_banner_02.jpg', '/playlist-detail.html?id=8', 2, 1, '2026-11-01 09:05:00'),
('民谣里的夏天 · 吉他与风', '/images/banners/lvmohan_banner_03.jpg', '/playlist-detail.html?id=3', 3, 1, '2026-11-01 09:10:00'),
('电子节拍 · 通勤必备', '/images/banners/lvmohan_banner_04.jpg', '/playlist-detail.html?id=2', 4, 1, '2026-11-01 09:15:00'),
('新歌上架 · 城市夜航', '/images/banners/lvmohan_banner_01.jpg', '/song-detail.html?id=1', 5, 1, '2026-11-02 10:00:00'),
('独立音乐精选 · 小众好歌', '/images/banners/lvmohan_banner_02.jpg', '/playlist-detail.html?id=7', 6, 1, '2026-11-03 10:00:00'),
('说唱现场 · 燃起来', '/images/banners/lvmohan_banner_03.jpg', '/playlist-detail.html?id=6', 7, 1, '2026-11-04 10:00:00'),
('摇滚不死 · 热血不凉', '/images/banners/lvmohan_banner_04.jpg', '/playlist-detail.html?id=4', 8, 0, '2026-11-05 10:00:00');
```

### 3.11 播放历史数据（12 条）

```sql
INSERT INTO `lvmohan_play_history` (`lvmohan_user_id`, `lvmohan_song_id`, `lvmohan_played_at`) VALUES
(1, 3, '2026-11-28 21:10:00'),
(1, 5, '2026-11-28 21:18:00'),
(1, 11, '2026-11-28 23:02:00'),
(2, 1, '2026-11-28 08:30:00'),
(2, 9, '2026-11-28 08:40:00'),
(3, 7, '2026-11-29 19:20:00'),
(3, 15, '2026-11-29 19:35:00'),
(4, 12, '2026-11-29 22:10:00'),
(5, 6, '2026-11-30 07:50:00'),
(6, 10, '2026-11-30 09:15:00'),
(7, 14, '2026-11-30 12:05:00'),
(8, 16, '2026-11-30 13:40:00');
```

---

> 后续建表、改表与测试数据 INSERT 语句将按执行顺序继续追加于本文件末尾。
