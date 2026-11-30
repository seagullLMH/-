/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理路由，挂载前缀 /api/lvmohan/admin
 *       除登录、注册外，所有管理接口均需管理员 token
 */

const express = require('express');
const lvmohan_admin_auth_controller = require('../controllers/admin/lvmohan_admin_auth_controller');
const lvmohan_admin_stats_controller = require('../controllers/admin/lvmohan_admin_stats_controller');
const lvmohan_admin_song_controller = require('../controllers/admin/lvmohan_admin_song_controller');
const lvmohan_admin_playlist_controller = require('../controllers/admin/lvmohan_admin_playlist_controller');
const lvmohan_admin_user_controller = require('../controllers/admin/lvmohan_admin_user_controller');
const lvmohan_admin_comment_controller = require('../controllers/admin/lvmohan_admin_comment_controller');
const { lvmohan_adminAuth } = require('../middlewares/lvmohan_auth');
const { lvmohan_async } = require('../utils/lvmohan_async');

const lvmohan_router = express.Router();

// 公开：登录、注册
lvmohan_router.post('/login', lvmohan_async(lvmohan_admin_auth_controller.lvmohan_login));
lvmohan_router.post('/register', lvmohan_async(lvmohan_admin_auth_controller.lvmohan_register));

// 以下全部需要管理员登录
lvmohan_router.use(lvmohan_adminAuth);

lvmohan_router.get('/profile', lvmohan_async(lvmohan_admin_auth_controller.lvmohan_profile));
lvmohan_router.get('/stats', lvmohan_async(lvmohan_admin_stats_controller.lvmohan_stats));

// 歌曲管理
lvmohan_router.get('/songs', lvmohan_async(lvmohan_admin_song_controller.lvmohan_list));
lvmohan_router.get('/songs/:lvmohan_id', lvmohan_async(lvmohan_admin_song_controller.lvmohan_detail));
lvmohan_router.post('/songs', lvmohan_async(lvmohan_admin_song_controller.lvmohan_create));
lvmohan_router.put('/songs/:lvmohan_id', lvmohan_async(lvmohan_admin_song_controller.lvmohan_update));
lvmohan_router.delete('/songs/:lvmohan_id', lvmohan_async(lvmohan_admin_song_controller.lvmohan_remove));

// 歌单管理
lvmohan_router.get('/playlists', lvmohan_async(lvmohan_admin_playlist_controller.lvmohan_list));
lvmohan_router.get('/playlists/:lvmohan_id', lvmohan_async(lvmohan_admin_playlist_controller.lvmohan_detail));
lvmohan_router.post('/playlists', lvmohan_async(lvmohan_admin_playlist_controller.lvmohan_create));
lvmohan_router.put('/playlists/:lvmohan_id', lvmohan_async(lvmohan_admin_playlist_controller.lvmohan_update));
lvmohan_router.delete('/playlists/:lvmohan_id', lvmohan_async(lvmohan_admin_playlist_controller.lvmohan_remove));
lvmohan_router.put('/playlists/:lvmohan_id/songs', lvmohan_async(lvmohan_admin_playlist_controller.lvmohan_setSongs));

// 用户管理
lvmohan_router.get('/users', lvmohan_async(lvmohan_admin_user_controller.lvmohan_list));
lvmohan_router.get('/users/:lvmohan_id', lvmohan_async(lvmohan_admin_user_controller.lvmohan_detail));
lvmohan_router.post('/users', lvmohan_async(lvmohan_admin_user_controller.lvmohan_create));
lvmohan_router.put('/users/:lvmohan_id', lvmohan_async(lvmohan_admin_user_controller.lvmohan_update));
lvmohan_router.delete('/users/:lvmohan_id', lvmohan_async(lvmohan_admin_user_controller.lvmohan_remove));
lvmohan_router.put('/users/:lvmohan_id/password', lvmohan_async(lvmohan_admin_user_controller.lvmohan_resetPassword));
lvmohan_router.put('/users/:lvmohan_id/status', lvmohan_async(lvmohan_admin_user_controller.lvmohan_toggleStatus));

// 评论管理
lvmohan_router.get('/comments', lvmohan_async(lvmohan_admin_comment_controller.lvmohan_list));
lvmohan_router.get('/comments/:lvmohan_id', lvmohan_async(lvmohan_admin_comment_controller.lvmohan_detail));
lvmohan_router.post('/comments', lvmohan_async(lvmohan_admin_comment_controller.lvmohan_create));
lvmohan_router.put('/comments/:lvmohan_id', lvmohan_async(lvmohan_admin_comment_controller.lvmohan_update));
lvmohan_router.delete('/comments/:lvmohan_id', lvmohan_async(lvmohan_admin_comment_controller.lvmohan_remove));

module.exports = lvmohan_router;
