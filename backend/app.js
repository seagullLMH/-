/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后端服务入口，端口固定 9119，托管 frontend 静态资源，支持全部跨域
 */

const path = require('path');
const express = require('express');
const cors = require('cors');

const lvmohan_database_route = require('./routes/lvmohan_database_route');
const lvmohan_song_route = require('./routes/lvmohan_song_route');
const lvmohan_playlist_route = require('./routes/lvmohan_playlist_route');
const lvmohan_admin_route = require('./routes/lvmohan_admin_route');
const lvmohan_recommend_route = require('./routes/lvmohan_recommend_route');
const lvmohan_ai_route = require('./routes/lvmohan_ai_route');
const {
  lvmohan_artist_router,
  lvmohan_banner_router,
  lvmohan_search_router,
  lvmohan_comment_router,
  lvmohan_action_router,
  lvmohan_auth_router
} = require('./routes/lvmohan_public_route');

const lvmohan_app = express();
const lvmohan_PORT = 9119;

// 支持所有跨域访问
lvmohan_app.use(cors());

// 请求体解析
lvmohan_app.use(express.json());
lvmohan_app.use(express.urlencoded({ extended: true }));

// 简单请求日志
lvmohan_app.use(function (req, res, next) {
  console.log(`[lvmohan] ${req.method} ${req.originalUrl}`);
  next();
});

// 接口路由（统一 /api 前缀）
lvmohan_app.use('/api/lvmohan/database', lvmohan_database_route);
lvmohan_app.use('/api/lvmohan/songs', lvmohan_song_route);
lvmohan_app.use('/api/lvmohan/playlists', lvmohan_playlist_route);
lvmohan_app.use('/api/lvmohan/artists', lvmohan_artist_router);
lvmohan_app.use('/api/lvmohan/banners', lvmohan_banner_router);
lvmohan_app.use('/api/lvmohan/search', lvmohan_search_router);
lvmohan_app.use('/api/lvmohan/comments', lvmohan_comment_router);
lvmohan_app.use('/api/lvmohan/actions', lvmohan_action_router);
lvmohan_app.use('/api/lvmohan/auth', lvmohan_auth_router);
lvmohan_app.use('/api/lvmohan/admin', lvmohan_admin_route);
lvmohan_app.use('/api/lvmohan/recommend', lvmohan_recommend_route);
lvmohan_app.use('/api/lvmohan/ai', lvmohan_ai_route);

// 未匹配的接口
lvmohan_app.use('/api', function (req, res) {
  res.status(404).json({ code: 404, msg: '接口不存在：' + req.originalUrl, data: null });
});

// 托管前端静态资源
lvmohan_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 统一错误处理
lvmohan_app.use(function (lvmohan_err, req, res, next) {
  console.error('[lvmohan] 服务器异常：', lvmohan_err);
  res.status(500).json({ code: 500, msg: '服务器内部错误：' + lvmohan_err.message, data: null });
});

lvmohan_app.listen(lvmohan_PORT, function () {
  console.log(`[lvmohan] 服务已启动：http://localhost:${lvmohan_PORT}`);
});
