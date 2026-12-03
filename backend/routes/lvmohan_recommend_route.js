/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：推荐算法路由，挂载前缀 /api/lvmohan/recommend
 */

const express = require('express');
const lvmohan_recommend_controller = require('../controllers/lvmohan_recommend_controller');
const { lvmohan_async } = require('../utils/lvmohan_async');
const { lvmohan_optionalAuth } = require('../middlewares/lvmohan_auth');

const lvmohan_router = express.Router();

// 每日推荐（登录后个性化，未登录热度兜底）
lvmohan_router.get('/daily', lvmohan_optionalAuth, lvmohan_async(lvmohan_recommend_controller.lvmohan_daily));

// 热度榜
lvmohan_router.get('/hot', lvmohan_async(lvmohan_recommend_controller.lvmohan_hot));

// 相似歌曲
lvmohan_router.get('/similar/:lvmohan_id', lvmohan_async(lvmohan_recommend_controller.lvmohan_similarSongs));

module.exports = lvmohan_router;
