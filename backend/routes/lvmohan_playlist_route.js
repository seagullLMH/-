/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌单相关路由，挂载前缀 /api/lvmohan/playlists
 */

const express = require('express');
const lvmohan_playlist_controller = require('../controllers/lvmohan_playlist_controller');
const { lvmohan_async } = require('../utils/lvmohan_async');
const { lvmohan_optionalAuth } = require('../middlewares/lvmohan_auth');

const lvmohan_router = express.Router();

lvmohan_router.get('/', lvmohan_async(lvmohan_playlist_controller.lvmohan_list));
lvmohan_router.get('/tags', lvmohan_async(lvmohan_playlist_controller.lvmohan_tags));
lvmohan_router.get('/:lvmohan_id', lvmohan_optionalAuth, lvmohan_async(lvmohan_playlist_controller.lvmohan_detail));

module.exports = lvmohan_router;
