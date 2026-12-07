-- MySQL dump 10.13  Distrib 9.3.0, for Win64 (x86_64)
--
-- Host: localhost    Database: lvmohan_project
-- ------------------------------------------------------
-- Server version	9.3.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `lvmohan_admin`
--

DROP TABLE IF EXISTS `lvmohan_admin`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_admin` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '管理员ID',
  `lvmohan_username` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '登录用户名',
  `lvmohan_password` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'bcrypt 加密后的密码',
  `lvmohan_nickname` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '管理员昵称',
  `lvmohan_role` varchar(20) COLLATE utf8mb4_general_ci DEFAULT 'admin' COMMENT '角色 admin/super',
  `lvmohan_status` tinyint DEFAULT '1' COMMENT '状态 1正常 0禁用',
  `lvmohan_last_login_at` datetime DEFAULT NULL COMMENT '最后登录时间',
  `lvmohan_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lvmohan_id`),
  UNIQUE KEY `uk_lvmohan_admin_username` (`lvmohan_username`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='后台管理员表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_admin`
--

LOCK TABLES `lvmohan_admin` WRITE;
/*!40000 ALTER TABLE `lvmohan_admin` DISABLE KEYS */;
INSERT INTO `lvmohan_admin` VALUES (1,'lvmohan_admin','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','吕墨涵（超级管理员）','super',1,'2026-12-07 14:50:07','2026-09-01 09:00:00'),(2,'content_zhou','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','周内容运营','admin',1,'2026-11-29 17:40:00','2026-09-10 09:00:00'),(3,'audit_li','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','李内容审核','admin',1,'2026-11-28 11:05:00','2026-09-12 09:00:00'),(4,'ops_wang','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','王运维','admin',1,'2026-11-27 08:30:00','2026-09-18 09:00:00'),(5,'editor_sun','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','孙编辑','admin',1,'2026-11-26 15:22:00','2026-09-25 09:00:00'),(6,'data_qian','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','钱数据分析','admin',1,'2026-11-25 10:18:00','2026-10-06 09:00:00'),(7,'support_zhao','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','赵客服主管','admin',1,'2026-11-24 16:02:00','2026-10-15 09:00:00'),(8,'temp_chen','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','陈实习编辑','admin',0,NULL,'2026-11-01 09:00:00');
/*!40000 ALTER TABLE `lvmohan_admin` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_album`
--

DROP TABLE IF EXISTS `lvmohan_album`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_album` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '专辑ID',
  `lvmohan_name` varchar(80) COLLATE utf8mb4_general_ci NOT NULL COMMENT '专辑名',
  `lvmohan_artist_id` int unsigned NOT NULL COMMENT '歌手ID',
  `lvmohan_cover` varchar(255) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '封面',
  `lvmohan_publish_date` date DEFAULT NULL COMMENT '发行日期',
  `lvmohan_intro` varchar(500) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '专辑简介',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_album_artist` (`lvmohan_artist_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='专辑表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_album`
--

LOCK TABLES `lvmohan_album` WRITE;
/*!40000 ALTER TABLE `lvmohan_album` DISABLE KEYS */;
INSERT INTO `lvmohan_album` VALUES (1,'城市夜航',1,'/images/covers/lvmohan_cover_01.jpg','2023-05-12','写给每一个加班到深夜的人。'),(2,'晚风与你',2,'/images/covers/lvmohan_cover_02.jpg','2022-09-01','一张关于夏天和远方的民谣专辑。'),(3,'山海邮局',3,'/images/covers/lvmohan_cover_03.jpg','2024-03-18','把想念寄往山海之间。'),(4,'第七个夏天',4,'/images/covers/lvmohan_cover_04.jpg','2021-07-07','摇滚与少年感的第一次碰撞。'),(5,'无声告白',5,'/images/covers/lvmohan_cover_05.jpg','2023-11-11','用合成器说一句没有声音的告白。'),(6,'月光渡口',6,'/images/covers/lvmohan_cover_06.jpg','2020-12-24','深夜治愈系专辑，适合睡前单曲循环。'),(7,'霓虹深处',7,'/images/covers/lvmohan_cover_07.jpg','2024-06-01','城市霓虹下的说唱叙事。'),(8,'少年游',8,'/images/covers/lvmohan_cover_08.jpg','2022-04-20','独立流行的清爽之作。');
/*!40000 ALTER TABLE `lvmohan_album` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_artist`
--

DROP TABLE IF EXISTS `lvmohan_artist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_artist` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '歌手ID',
  `lvmohan_name` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '歌手名',
  `lvmohan_avatar` varchar(255) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '头像',
  `lvmohan_region` varchar(20) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '地区',
  `lvmohan_intro` text COLLATE utf8mb4_general_ci COMMENT '简介',
  `lvmohan_fans_count` int DEFAULT '0' COMMENT '粉丝数',
  `lvmohan_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_artist_name` (`lvmohan_name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='歌手表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_artist`
--

LOCK TABLES `lvmohan_artist` WRITE;
/*!40000 ALTER TABLE `lvmohan_artist` DISABLE KEYS */;
INSERT INTO `lvmohan_artist` VALUES (1,'许墨白','/images/avatars/lvmohan_artist_01.jpg','内地','华语流行男声，擅长把城市夜色写进旋律里。',128600,'2026-09-01 09:00:00'),(2,'林晚风','/images/avatars/lvmohan_artist_02.jpg','内地','民谣创作人，代表作《晚风与你》。',96500,'2026-09-01 09:00:00'),(3,'苏念','/images/avatars/lvmohan_artist_03.jpg','港台','温柔女声，擅长治愈系慢歌。',174200,'2026-09-01 09:00:00'),(4,'江迟','/images/avatars/lvmohan_artist_04.jpg','内地','摇滚乐队主唱，热血与少年感兼具。',88300,'2026-09-01 09:00:00'),(5,'鹿鸣','/images/avatars/lvmohan_artist_05.jpg','内地','电子音乐制作人，专注合成器音色。',73100,'2026-09-01 09:00:00'),(6,'叶栖','/images/avatars/lvmohan_artist_06.jpg','日本','治愈系创作女声，作品多为深夜安静系。',142800,'2026-09-01 09:00:00'),(7,'温砚','/images/avatars/lvmohan_artist_07.jpg','内地','说唱歌手，歌词写实，节奏鲜明。',65400,'2026-09-01 09:00:00'),(8,'顾青禾','/images/avatars/lvmohan_artist_08.jpg','欧美','独立流行唱作人，编曲清爽。',51700,'2026-09-01 09:00:00');
/*!40000 ALTER TABLE `lvmohan_artist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_banner`
--

DROP TABLE IF EXISTS `lvmohan_banner`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_banner` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '轮播图ID',
  `lvmohan_title` varchar(80) COLLATE utf8mb4_general_ci NOT NULL COMMENT '标题',
  `lvmohan_image` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT '图片地址',
  `lvmohan_link` varchar(255) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '跳转地址',
  `lvmohan_sort` int DEFAULT '0' COMMENT '排序',
  `lvmohan_status` tinyint DEFAULT '1' COMMENT '状态 1上线 0下线',
  `lvmohan_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lvmohan_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='首页轮播图表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_banner`
--

LOCK TABLES `lvmohan_banner` WRITE;
/*!40000 ALTER TABLE `lvmohan_banner` DISABLE KEYS */;
INSERT INTO `lvmohan_banner` VALUES (1,'深夜治愈歌单 · 今夜好眠','/images/banners/lvmohan_banner_01.jpg','/playlist-detail.html?id=5',1,1,'2026-11-01 09:00:00'),(2,'华语流行热歌榜 · 每周更新','/images/banners/lvmohan_banner_02.jpg','/playlist-detail.html?id=8',2,1,'2026-11-01 09:05:00'),(3,'民谣里的夏天 · 吉他与风','/images/banners/lvmohan_banner_03.jpg','/playlist-detail.html?id=3',3,1,'2026-11-01 09:10:00'),(4,'电子节拍 · 通勤必备','/images/banners/lvmohan_banner_04.jpg','/playlist-detail.html?id=2',4,1,'2026-11-01 09:15:00'),(5,'新歌上架 · 城市夜航','/images/banners/lvmohan_banner_01.jpg','/song-detail.html?id=1',5,1,'2026-11-02 10:00:00'),(6,'独立音乐精选 · 小众好歌','/images/banners/lvmohan_banner_02.jpg','/playlist-detail.html?id=7',6,1,'2026-11-03 10:00:00'),(7,'说唱现场 · 燃起来','/images/banners/lvmohan_banner_03.jpg','/playlist-detail.html?id=6',7,1,'2026-11-04 10:00:00'),(8,'摇滚不死 · 热血不凉','/images/banners/lvmohan_banner_04.jpg','/playlist-detail.html?id=4',8,0,'2026-11-05 10:00:00');
/*!40000 ALTER TABLE `lvmohan_banner` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_comment`
--

DROP TABLE IF EXISTS `lvmohan_comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_comment` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  `lvmohan_song_id` int unsigned NOT NULL COMMENT '歌曲ID（评论对象）',
  `lvmohan_user_id` int unsigned NOT NULL COMMENT '评论用户ID',
  `lvmohan_content` varchar(500) COLLATE utf8mb4_general_ci NOT NULL COMMENT '评论内容',
  `lvmohan_like_count` int DEFAULT '0' COMMENT '点赞数',
  `lvmohan_parent_id` int unsigned DEFAULT '0' COMMENT '父评论ID，0为一级评论',
  `lvmohan_status` tinyint DEFAULT '1' COMMENT '状态 1正常 0屏蔽',
  `lvmohan_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_comment_song` (`lvmohan_song_id`),
  KEY `idx_lvmohan_comment_user` (`lvmohan_user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='评论表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_comment`
--

LOCK TABLES `lvmohan_comment` WRITE;
/*!40000 ALTER TABLE `lvmohan_comment` DISABLE KEYS */;
INSERT INTO `lvmohan_comment` VALUES (1,1,2,'凌晨的末班车配上这首歌，突然就不困了。',128,0,1,'2026-11-01 23:12:00'),(2,1,3,'副歌那句“夜航的船没有归期”太戳了。',86,0,1,'2026-11-02 08:40:00'),(3,1,4,'循环了三十遍，越听越有味道。',54,0,1,'2026-11-03 19:05:00'),(4,1,5,'同感，前奏一出来就安静了。',12,2,1,'2026-11-03 20:15:00'),(5,3,6,'晚风一吹，好像真的回到了那个夏天。',203,0,1,'2026-11-04 21:30:00'),(6,3,1,'吉他编曲太干净了，收藏了。',97,0,1,'2026-11-05 12:08:00'),(7,3,7,'这首歌适合单曲循环一整个下午。',41,0,1,'2026-11-06 16:22:00'),(8,5,8,'山海邮局这个歌名就值一个收藏。',156,0,1,'2026-11-07 10:00:00'),(9,5,2,'编曲层次很丰富，值得戴上耳机细听。',63,0,1,'2026-11-08 11:45:00'),(10,7,3,'现场版更炸，希望以后能听到。',78,0,1,'2026-11-09 22:10:00'),(11,11,4,'睡前必听，闭眼就是月光和水面。',219,0,1,'2026-11-10 23:50:00'),(12,15,5,'少年游的旋律一响，青春就回来了。',132,0,1,'2026-11-12 18:30:00');
/*!40000 ALTER TABLE `lvmohan_comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_play_history`
--

DROP TABLE IF EXISTS `lvmohan_play_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_play_history` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `lvmohan_user_id` int unsigned NOT NULL COMMENT '用户ID',
  `lvmohan_song_id` int unsigned NOT NULL COMMENT '歌曲ID',
  `lvmohan_played_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '播放时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_history_user` (`lvmohan_user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=152 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='播放历史表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_play_history`
--

LOCK TABLES `lvmohan_play_history` WRITE;
/*!40000 ALTER TABLE `lvmohan_play_history` DISABLE KEYS */;
INSERT INTO `lvmohan_play_history` VALUES (1,1,3,'2026-11-28 21:10:00'),(2,1,5,'2026-11-28 21:18:00'),(3,1,11,'2026-11-28 23:02:00'),(4,2,1,'2026-11-28 08:30:00'),(5,2,9,'2026-11-28 08:40:00'),(6,3,7,'2026-11-29 19:20:00'),(7,3,15,'2026-11-29 19:35:00'),(8,4,12,'2026-11-29 22:10:00'),(9,5,6,'2026-11-30 07:50:00'),(10,6,10,'2026-11-30 09:15:00'),(11,7,14,'2026-11-30 12:05:00'),(12,8,16,'2026-11-30 13:40:00'),(13,1,6,'2026-12-03 17:14:04'),(14,1,11,'2026-12-03 17:14:16'),(15,7,7,'2026-12-01 22:41:50'),(16,3,12,'2026-12-01 17:09:29'),(17,1,5,'2026-12-01 09:47:19'),(18,5,12,'2026-12-01 18:27:10'),(19,5,8,'2026-12-01 07:30:35'),(20,1,10,'2026-12-01 07:21:48'),(21,1,8,'2026-12-01 10:54:11'),(22,3,9,'2026-12-01 15:56:01'),(23,4,9,'2026-12-01 22:12:02'),(24,1,8,'2026-12-01 08:10:56'),(25,6,9,'2026-12-01 21:10:00'),(26,6,10,'2026-12-01 13:18:22'),(27,3,2,'2026-12-02 11:49:32'),(28,5,5,'2026-12-02 20:09:47'),(29,6,7,'2026-12-02 19:19:40'),(30,1,5,'2026-12-02 09:26:35'),(31,3,7,'2026-12-02 22:18:28'),(32,7,11,'2026-12-02 17:39:47'),(33,5,2,'2026-12-02 14:59:27'),(34,7,14,'2026-12-02 17:22:11'),(35,5,16,'2026-12-02 22:04:50'),(36,3,10,'2026-12-02 18:15:51'),(37,7,8,'2026-12-02 15:08:39'),(38,3,12,'2026-12-02 21:28:38'),(39,4,1,'2026-12-02 07:58:31'),(40,7,16,'2026-12-02 13:39:17'),(41,6,14,'2026-12-02 12:08:07'),(42,4,5,'2026-12-02 10:56:29'),(43,3,1,'2026-12-02 13:43:54'),(44,1,7,'2026-12-02 21:07:40'),(45,4,10,'2026-12-03 16:05:51'),(46,6,10,'2026-12-03 13:44:54'),(47,6,11,'2026-12-03 17:51:51'),(48,5,15,'2026-12-03 17:54:25'),(49,7,8,'2026-12-03 17:44:39'),(50,1,12,'2026-12-03 19:49:14'),(51,2,8,'2026-12-03 07:45:56'),(52,3,1,'2026-12-03 14:34:49'),(53,6,13,'2026-12-03 15:51:04'),(54,1,2,'2026-12-03 19:09:40'),(55,6,12,'2026-12-03 09:35:19'),(56,4,4,'2026-12-03 16:54:01'),(57,6,2,'2026-12-03 20:25:34'),(58,1,6,'2026-12-03 08:41:56'),(59,7,10,'2026-12-03 21:30:53'),(60,2,8,'2026-12-04 16:58:11'),(61,1,11,'2026-12-04 16:53:29'),(62,6,5,'2026-12-04 08:06:49'),(63,1,1,'2026-12-04 08:10:16'),(64,7,10,'2026-12-04 10:18:11'),(65,4,5,'2026-12-04 21:28:07'),(66,1,3,'2026-12-04 13:23:29'),(67,2,10,'2026-12-04 09:29:37'),(68,3,5,'2026-12-04 16:11:05'),(69,3,3,'2026-12-04 10:04:18'),(70,4,3,'2026-12-04 17:29:52'),(71,3,12,'2026-12-04 14:01:07'),(72,1,10,'2026-12-04 11:07:03'),(73,7,2,'2026-12-04 09:59:07'),(74,5,4,'2026-12-04 19:48:55'),(75,7,11,'2026-12-04 17:40:28'),(76,3,8,'2026-12-04 22:47:45'),(77,1,12,'2026-12-04 19:11:39'),(78,4,7,'2026-12-04 10:49:58'),(79,3,2,'2026-12-04 13:08:34'),(80,7,10,'2026-12-04 19:22:21'),(81,5,2,'2026-12-04 11:27:05'),(82,7,15,'2026-12-05 09:33:53'),(83,1,3,'2026-12-05 13:09:05'),(84,1,12,'2026-12-05 20:03:37'),(85,1,16,'2026-12-05 16:11:55'),(86,5,2,'2026-12-05 08:08:53'),(87,5,14,'2026-12-05 20:11:50'),(88,7,3,'2026-12-05 12:05:09'),(89,6,8,'2026-12-05 07:10:51'),(90,7,13,'2026-12-05 13:03:26'),(91,6,15,'2026-12-05 09:25:09'),(92,6,13,'2026-12-05 14:32:15'),(93,3,13,'2026-12-05 19:45:12'),(94,2,12,'2026-12-05 21:05:47'),(95,2,13,'2026-12-05 16:37:01'),(96,1,7,'2026-12-05 14:29:40'),(97,2,8,'2026-12-05 11:56:59'),(98,5,1,'2026-12-05 11:43:27'),(99,5,9,'2026-12-05 14:03:38'),(100,1,4,'2026-12-05 08:42:05'),(101,5,15,'2026-12-06 09:57:09'),(102,5,16,'2026-12-06 15:28:31'),(103,3,8,'2026-12-06 21:45:15'),(104,7,9,'2026-12-06 12:27:47'),(105,7,4,'2026-12-06 14:41:49'),(106,3,4,'2026-12-06 10:38:43'),(107,7,5,'2026-12-06 16:50:19'),(108,4,12,'2026-12-06 15:14:23'),(109,1,4,'2026-12-06 12:20:05'),(110,6,10,'2026-12-06 15:39:50'),(111,3,14,'2026-12-06 17:17:16'),(112,7,3,'2026-12-06 09:23:10'),(113,5,16,'2026-12-06 08:51:30'),(114,5,10,'2026-12-06 07:33:54'),(115,5,8,'2026-12-06 15:01:33'),(116,2,9,'2026-12-06 12:54:37'),(117,6,15,'2026-12-06 18:45:10'),(118,2,1,'2026-12-06 14:03:13'),(119,1,13,'2026-12-06 15:08:23'),(120,4,13,'2026-12-06 21:21:01'),(121,5,15,'2026-12-06 12:38:03'),(122,1,1,'2026-12-06 14:27:49'),(123,7,6,'2026-12-06 16:54:23'),(124,6,5,'2026-12-06 20:52:59'),(125,6,10,'2026-12-06 10:05:08'),(126,2,2,'2026-12-06 13:04:15'),(127,2,4,'2026-12-06 17:30:17'),(128,6,7,'2026-12-07 13:54:54'),(129,3,15,'2026-12-07 17:58:52'),(130,6,10,'2026-12-07 19:59:45'),(131,3,6,'2026-12-07 20:01:48'),(132,3,16,'2026-12-07 20:12:51'),(133,3,7,'2026-12-07 17:53:50'),(134,3,3,'2026-12-07 10:58:29'),(135,2,16,'2026-12-07 09:36:48'),(136,6,16,'2026-12-07 17:40:33'),(137,2,9,'2026-12-07 17:16:07'),(138,3,7,'2026-12-07 09:01:04'),(139,7,13,'2026-12-07 19:11:01'),(140,7,5,'2026-12-07 08:14:34'),(141,7,11,'2026-12-07 08:25:29'),(142,6,8,'2026-12-07 09:25:59'),(143,7,12,'2026-12-07 22:13:59'),(144,5,14,'2026-12-07 11:25:32'),(145,2,13,'2026-12-07 17:34:55'),(146,3,11,'2026-12-07 15:16:21'),(147,3,11,'2026-12-07 13:14:19'),(148,1,4,'2026-12-07 09:02:20'),(149,6,9,'2026-12-07 22:13:58'),(150,3,15,'2026-12-07 17:22:56'),(151,4,5,'2026-12-07 14:59:26');
/*!40000 ALTER TABLE `lvmohan_play_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_playlist`
--

DROP TABLE IF EXISTS `lvmohan_playlist`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_playlist` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '歌单ID',
  `lvmohan_name` varchar(80) COLLATE utf8mb4_general_ci NOT NULL COMMENT '歌单名',
  `lvmohan_cover` varchar(255) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '封面',
  `lvmohan_tags` varchar(80) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '标签（逗号分隔）',
  `lvmohan_desc` varchar(500) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '简介',
  `lvmohan_user_id` int unsigned DEFAULT NULL COMMENT '创建者用户ID',
  `lvmohan_play_count` int DEFAULT '0' COMMENT '播放量',
  `lvmohan_is_recommend` tinyint DEFAULT '0' COMMENT '0普通 1推荐',
  `lvmohan_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_playlist_name` (`lvmohan_name`),
  KEY `idx_lvmohan_playlist_recommend` (`lvmohan_is_recommend`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='歌单表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_playlist`
--

LOCK TABLES `lvmohan_playlist` WRITE;
/*!40000 ALTER TABLE `lvmohan_playlist` DISABLE KEYS */;
INSERT INTO `lvmohan_playlist` VALUES (1,'深夜独自循环的治愈歌单','/images/covers/lvmohan_pl_01.jpg','治愈,流行','献给每一个睡不着的深夜。',1,286500,1,'2026-10-10 21:00:00'),(2,'通勤路上的电子节拍','/images/covers/lvmohan_pl_02.jpg','电子,提神','地铁与耳机，城市通勤的最佳拍档。',2,198300,1,'2026-10-11 08:30:00'),(3,'民谣里的夏天','/images/covers/lvmohan_pl_03.jpg','民谣,夏天','吉他一响，就是南方的风。',3,342700,1,'2026-10-12 15:20:00'),(4,'摇滚不死，热血不凉','/images/covers/lvmohan_pl_04.jpg','摇滚,热血','把音量开到最大，把青春唱到尽头。',4,156900,0,'2026-10-13 20:10:00'),(5,'晚安，好梦','/images/covers/lvmohan_pl_05.jpg','治愈,助眠','闭上眼睛，让旋律替你关灯。',5,421800,1,'2026-10-14 23:00:00'),(6,'说唱燃起来','/images/covers/lvmohan_pl_06.jpg','说唱,节奏','韵脚落在城市的水泥地上。',6,132400,0,'2026-10-15 18:40:00'),(7,'独立音乐精选集','/images/covers/lvmohan_pl_07.jpg','独立,小众','不跟随潮流，只跟随耳朵。',7,97800,1,'2026-10-16 12:00:00'),(8,'华语流行热歌榜','/images/covers/lvmohan_pl_08.jpg','流行,热歌','每周更新的华语流行热歌合集。',8,567200,1,'2026-10-17 10:00:00');
/*!40000 ALTER TABLE `lvmohan_playlist` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_playlist_song`
--

DROP TABLE IF EXISTS `lvmohan_playlist_song`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_playlist_song` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `lvmohan_playlist_id` int unsigned NOT NULL COMMENT '歌单ID',
  `lvmohan_song_id` int unsigned NOT NULL COMMENT '歌曲ID',
  `lvmohan_sort` int DEFAULT '0' COMMENT '排序',
  `lvmohan_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '添加时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_ps_playlist` (`lvmohan_playlist_id`),
  KEY `idx_lvmohan_ps_song` (`lvmohan_song_id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='歌单歌曲关联表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_playlist_song`
--

LOCK TABLES `lvmohan_playlist_song` WRITE;
/*!40000 ALTER TABLE `lvmohan_playlist_song` DISABLE KEYS */;
INSERT INTO `lvmohan_playlist_song` VALUES (1,1,6,1,'2026-11-30 14:34:26'),(2,1,11,2,'2026-11-30 14:34:26'),(3,1,12,3,'2026-11-30 14:34:26'),(4,2,9,1,'2026-11-30 14:34:26'),(5,2,10,2,'2026-11-30 14:34:26'),(6,2,5,3,'2026-11-30 14:34:26'),(7,3,3,1,'2026-11-30 14:34:26'),(8,3,4,2,'2026-11-30 14:34:26'),(9,3,16,3,'2026-11-30 14:34:26'),(10,4,7,1,'2026-11-30 14:34:26'),(11,4,8,2,'2026-11-30 14:34:26'),(12,4,1,3,'2026-11-30 14:34:26'),(13,5,11,1,'2026-11-30 14:34:26'),(14,5,12,2,'2026-11-30 14:34:26'),(15,5,6,3,'2026-11-30 14:34:26'),(16,6,13,1,'2026-11-30 14:34:26'),(17,6,14,2,'2026-11-30 14:34:26'),(18,6,10,3,'2026-11-30 14:34:26'),(19,7,15,1,'2026-11-30 14:34:26'),(20,7,16,2,'2026-11-30 14:34:26'),(21,7,4,3,'2026-11-30 14:34:26'),(22,8,5,1,'2026-11-30 14:34:26'),(23,8,1,2,'2026-11-30 14:34:26'),(24,8,2,3,'2026-11-30 14:34:26');
/*!40000 ALTER TABLE `lvmohan_playlist_song` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_song`
--

DROP TABLE IF EXISTS `lvmohan_song`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_song` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '歌曲ID',
  `lvmohan_name` varchar(80) COLLATE utf8mb4_general_ci NOT NULL COMMENT '歌曲名',
  `lvmohan_artist_id` int unsigned NOT NULL COMMENT '歌手ID',
  `lvmohan_album_id` int unsigned DEFAULT NULL COMMENT '专辑ID',
  `lvmohan_cover` varchar(255) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '封面',
  `lvmohan_audio_url` varchar(255) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '音频地址',
  `lvmohan_duration` int DEFAULT '0' COMMENT '时长（秒）',
  `lvmohan_lyric` text COLLATE utf8mb4_general_ci COMMENT '歌词',
  `lvmohan_category` varchar(20) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '分类',
  `lvmohan_play_count` int DEFAULT '0' COMMENT '播放量',
  `lvmohan_like_count` int DEFAULT '0' COMMENT '点赞数',
  `lvmohan_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '上架时间',
  PRIMARY KEY (`lvmohan_id`),
  KEY `idx_lvmohan_song_name` (`lvmohan_name`),
  KEY `idx_lvmohan_song_artist` (`lvmohan_artist_id`),
  KEY `idx_lvmohan_song_category` (`lvmohan_category`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='歌曲表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_song`
--

LOCK TABLES `lvmohan_song` WRITE;
/*!40000 ALTER TABLE `lvmohan_song` DISABLE KEYS */;
INSERT INTO `lvmohan_song` VALUES (1,'城市夜航',1,1,'/images/covers/lvmohan_cover_01.jpg','/audio/lvmohan_song_01.wav',245,'城市的灯一盏一盏亮起\n我在末班车上想你的名字\n夜航的船没有归期\n只剩耳机里循环的旋律','流行',1285600,24580,'2026-10-01 09:00:00'),(2,'凌晨四点的地铁',1,1,'/images/covers/lvmohan_cover_02.jpg','/audio/lvmohan_song_02.wav',218,'凌晨四点没有人说话\n地铁穿过城市的骨架\n我把心事写进手机备忘\n等一个不会来的回答','流行',986300,18340,'2026-10-01 09:05:00'),(3,'晚风与你',2,2,'/images/covers/lvmohan_cover_03.jpg','/audio/lvmohan_song_03.wav',262,'晚风穿过南方的巷口\n你说夏天还没有走\n我把吉他调到最温柔\n唱一首只给你听的歌','民谣',1523800,31200,'2026-10-02 09:00:00'),(4,'南方的信',2,2,'/images/covers/lvmohan_cover_04.jpg','/audio/lvmohan_song_04.wav',236,'我写过一封南方的信\n寄给没有地址的青春\n邮差说那里早已拆迁\n只剩下一树槐花还在开','民谣',642100,12580,'2026-10-02 09:05:00'),(5,'山海邮局',3,3,'/images/covers/lvmohan_cover_05.jpg','/audio/lvmohan_song_05.wav',279,'把想念塞进信封\n盖上山海邮局的章\n如果风能替我送达\n就别再让我等太久','流行',1874200,42600,'2026-10-03 09:00:00'),(6,'借我一束光',3,3,'/images/covers/lvmohan_cover_06.jpg','/audio/lvmohan_song_06.wav',251,'借我一束光\n照亮所有没说出口的话\n如果黑夜太漫长\n就让我陪你走一段','治愈',1120501,28900,'2026-10-03 09:05:00'),(7,'第七个夏天',4,4,'/images/covers/lvmohan_cover_07.jpg','/audio/lvmohan_song_07.wav',288,'第七个夏天我们还在唱\n汗水把青春冲洗得发亮\n就算世界把我们都遗忘\n也要把音量开到最响','摇滚',876400,19800,'2026-10-04 09:00:00'),(8,'逆风奔跑',4,4,'/images/covers/lvmohan_cover_08.jpg','/audio/lvmohan_song_08.wav',264,'逆着风一路奔跑\n把质疑全部甩在身后\n我知道终点还很远\n但我不想停在这里','摇滚',1032900,21450,'2026-10-04 09:05:00'),(9,'无声告白',5,5,'/images/covers/lvmohan_cover_09.jpg','/audio/lvmohan_song_05.wav',233,'没有声音的告白\n藏在每一段和弦之外\n如果你听见了节拍\n那就是我在说爱','电子',1365800,26700,'2026-10-05 09:00:00'),(10,'霓虹脉冲',5,5,'/images/covers/lvmohan_cover_10.jpg','/audio/lvmohan_song_06.wav',207,'霓虹在血管里脉冲\n城市跟着鼓点呼吸\n把烦恼都调成静音\n今晚只听自己的心跳','电子',925700,17300,'2026-10-05 09:05:00'),(11,'月光渡口',6,6,'/images/covers/lvmohan_cover_11.jpg','/audio/lvmohan_song_03.wav',296,'月光落在渡口的水面\n小船摇着谁的思念\n睡不着的人别回头看\n星星会替你许愿','治愈',1693401,38100,'2026-10-06 09:00:00'),(12,'樱花与旧信',6,6,'/images/covers/lvmohan_cover_12.jpg','/audio/lvmohan_song_04.wav',241,'樱花落在旧信上\n字迹已经微微泛黄\n那年春天说过的话\n如今只剩一页纸张','治愈',748200,15230,'2026-10-06 09:05:00'),(13,'霓虹深处',7,7,'/images/covers/lvmohan_cover_01.jpg','/audio/lvmohan_song_07.wav',224,'霓虹深处的街口\n有人卖梦有人买酒\n我把故事写成韵脚\n在凌晨两点开口','说唱',1184200,25600,'2026-10-07 09:00:00'),(14,'街角回声',7,7,'/images/covers/lvmohan_cover_02.jpg','/audio/lvmohan_song_08.wav',219,'街角的回声还没散\n脚步声敲打着夜晚\n我曾经许下的愿望\n都变成了歌词的片段','说唱',684900,13900,'2026-10-07 09:05:00'),(15,'少年游',8,8,'/images/covers/lvmohan_cover_03.jpg','/audio/lvmohan_song_01.wav',257,'少年游过山与海\n把喜欢都唱成未来\n不必问归途多远\n风会带我去你在的地方','独立',1492600,33400,'2026-10-08 09:00:00'),(16,'远方来客',8,8,'/images/covers/lvmohan_cover_04.jpg','/audio/lvmohan_song_02.wav',238,'我是远方的来客\n带着一身风尘与月色\n如果你愿意听我唱\n我就把故事留在这里','独立',812300,16700,'2026-10-08 09:05:00');
/*!40000 ALTER TABLE `lvmohan_song` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_user`
--

DROP TABLE IF EXISTS `lvmohan_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_user` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `lvmohan_username` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '登录用户名',
  `lvmohan_password` varchar(255) COLLATE utf8mb4_general_ci NOT NULL COMMENT 'bcrypt 加密后的密码',
  `lvmohan_nickname` varchar(50) COLLATE utf8mb4_general_ci NOT NULL COMMENT '昵称',
  `lvmohan_avatar` varchar(255) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '头像地址',
  `lvmohan_signature` varchar(255) COLLATE utf8mb4_general_ci DEFAULT '' COMMENT '个性签名',
  `lvmohan_gender` tinyint DEFAULT '0' COMMENT '性别 0未知 1男 2女',
  `lvmohan_role` varchar(20) COLLATE utf8mb4_general_ci DEFAULT 'user' COMMENT '角色 user',
  `lvmohan_status` tinyint DEFAULT '1' COMMENT '状态 1正常 0禁用',
  `lvmohan_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (`lvmohan_id`),
  UNIQUE KEY `uk_lvmohan_username` (`lvmohan_username`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_user`
--

LOCK TABLES `lvmohan_user` WRITE;
/*!40000 ALTER TABLE `lvmohan_user` DISABLE KEYS */;
INSERT INTO `lvmohan_user` VALUES (1,'lvmohan','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','吕墨涵','/images/avatars/lvmohan_avatar_01.jpg','用代码写一首关于晚风的歌',1,'user',1,'2026-09-01 10:20:00'),(2,'linxiaoman','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','林小满','/images/avatars/lvmohan_avatar_02.jpg','每天都要听歌',2,'user',1,'2026-09-03 11:05:00'),(3,'chenmo','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','陈默','/images/avatars/lvmohan_avatar_03.jpg','安静听歌，认真生活',1,'user',1,'2026-09-08 09:12:00'),(4,'suxiaonuan','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','苏小暖','/images/avatars/lvmohan_avatar_04.jpg','治愈系歌单收藏家',2,'user',1,'2026-09-15 20:30:00'),(5,'zhouye','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','周野','/images/avatars/lvmohan_avatar_05.jpg','民谣与远方的信',1,'user',1,'2026-09-20 14:48:00'),(6,'yezhiqiu','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','叶知秋','/images/avatars/lvmohan_avatar_06.jpg','电子乐重度患者',2,'user',1,'2026-10-02 08:55:00'),(7,'gunanzhou','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','顾南舟','/images/avatars/lvmohan_avatar_07.jpg','摇滚不死，热血不凉',1,'user',1,'2026-10-11 19:20:00'),(8,'wenyining','$2b$10$lipItuYoNmr7d/SMAEF8.Otea.upt615BfzbFJk45eBe.05BAyFU6','温以宁','/images/avatars/lvmohan_avatar_08.jpg','晚安，好梦',2,'user',0,'2026-10-25 22:10:00');
/*!40000 ALTER TABLE `lvmohan_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lvmohan_user_action`
--

DROP TABLE IF EXISTS `lvmohan_user_action`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lvmohan_user_action` (
  `lvmohan_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '主键',
  `lvmohan_user_id` int unsigned NOT NULL COMMENT '用户ID',
  `lvmohan_target_type` varchar(20) COLLATE utf8mb4_general_ci NOT NULL COMMENT '对象类型 song/playlist',
  `lvmohan_target_id` int unsigned NOT NULL COMMENT '对象ID',
  `lvmohan_action_type` varchar(20) COLLATE utf8mb4_general_ci NOT NULL COMMENT '动作 like/collect',
  `lvmohan_created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '操作时间',
  PRIMARY KEY (`lvmohan_id`),
  UNIQUE KEY `uk_lvmohan_action` (`lvmohan_user_id`,`lvmohan_target_type`,`lvmohan_target_id`,`lvmohan_action_type`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci COMMENT='用户点赞收藏表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lvmohan_user_action`
--

LOCK TABLES `lvmohan_user_action` WRITE;
/*!40000 ALTER TABLE `lvmohan_user_action` DISABLE KEYS */;
INSERT INTO `lvmohan_user_action` VALUES (1,1,'song',3,'like','2026-11-02 21:10:00'),(2,1,'song',5,'like','2026-11-03 21:12:00'),(3,1,'playlist',1,'collect','2026-11-03 21:15:00'),(4,1,'playlist',5,'collect','2026-11-04 22:00:00'),(5,2,'song',1,'like','2026-11-04 09:00:00'),(6,2,'playlist',2,'collect','2026-11-05 08:20:00'),(7,3,'song',11,'like','2026-11-05 23:30:00'),(8,3,'playlist',3,'collect','2026-11-06 19:00:00'),(9,4,'song',7,'like','2026-11-06 20:40:00'),(10,4,'playlist',4,'collect','2026-11-07 21:20:00'),(11,5,'song',15,'like','2026-11-08 18:05:00'),(12,6,'song',9,'like','2026-11-09 12:15:00');
/*!40000 ALTER TABLE `lvmohan_user_action` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'lvmohan_project'
--
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-07 19:55:50
