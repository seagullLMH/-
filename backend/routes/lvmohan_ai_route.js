/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：大模型能力路由，挂载前缀 /api/lvmohan/ai
 */

const express = require('express');
const lvmohan_ai_controller = require('../controllers/lvmohan_ai_controller');
const { lvmohan_async } = require('../utils/lvmohan_async');
const { lvmohan_optionalAuth } = require('../middlewares/lvmohan_auth');

const lvmohan_router = express.Router();

// 服务状态（前端据此决定是否展示 AI 入口）
lvmohan_router.get('/status', lvmohan_ai_controller.lvmohan_status);

// AI 乐评
lvmohan_router.post('/review', lvmohan_async(lvmohan_ai_controller.lvmohan_review));

// AI 找歌（搜索意图识别）
lvmohan_router.post('/search', lvmohan_async(lvmohan_ai_controller.lvmohan_search));

module.exports = lvmohan_router;
