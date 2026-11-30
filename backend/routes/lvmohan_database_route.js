/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库相关路由，挂载前缀为 /api/lvmohan/database
 */

const express = require('express');
const lvmohan_database_controller = require('../controllers/lvmohan_database_controller');

const lvmohan_router = express.Router();

// 数据库默认配置（不含密码）
lvmohan_router.get('/config', lvmohan_database_controller.lvmohan_getDatabaseConfig);

// 数据库连接测试
lvmohan_router.post('/test', lvmohan_database_controller.lvmohan_testDatabase);

module.exports = lvmohan_router;
