/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌曲相关路由，挂载前缀 /api/lvmohan/songs
 */

const express = require('express');
const lvmohan_song_controller = require('../controllers/lvmohan_song_controller');
const { lvmohan_async } = require('../utils/lvmohan_async');
const { lvmohan_optionalAuth } = require('../middlewares/lvmohan_auth');

const lvmohan_router = express.Router();

lvmohan_router.get('/', lvmohan_async(lvmohan_song_controller.lvmohan_list));
lvmohan_router.get('/hot', lvmohan_async(lvmohan_song_controller.lvmohan_hot));
lvmohan_router.get('/categories', lvmohan_async(lvmohan_song_controller.lvmohan_categories));
lvmohan_router.get('/search', lvmohan_async(lvmohan_song_controller.lvmohan_search));
lvmohan_router.get('/:lvmohan_id', lvmohan_optionalAuth, lvmohan_async(lvmohan_song_controller.lvmohan_detail));

module.exports = lvmohan_router;
