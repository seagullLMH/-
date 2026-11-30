/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌手、轮播图、搜索、评论、互动、用户鉴权相关路由
 */

const express = require('express');
const lvmohan_artist_controller = require('../controllers/lvmohan_artist_controller');
const lvmohan_banner_controller = require('../controllers/lvmohan_banner_controller');
const lvmohan_search_controller = require('../controllers/lvmohan_search_controller');
const lvmohan_comment_controller = require('../controllers/lvmohan_comment_controller');
const lvmohan_action_controller = require('../controllers/lvmohan_action_controller');
const lvmohan_auth_controller = require('../controllers/lvmohan_auth_controller');
const { lvmohan_async } = require('../utils/lvmohan_async');
const { lvmohan_userAuth } = require('../middlewares/lvmohan_auth');

// 歌手
const lvmohan_artist_router = express.Router();
lvmohan_artist_router.get('/', lvmohan_async(lvmohan_artist_controller.lvmohan_list));
lvmohan_artist_router.get('/:lvmohan_id', lvmohan_async(lvmohan_artist_controller.lvmohan_detail));

// 轮播图
const lvmohan_banner_router = express.Router();
lvmohan_banner_router.get('/', lvmohan_async(lvmohan_banner_controller.lvmohan_list));

// 全站搜索
const lvmohan_search_router = express.Router();
lvmohan_search_router.get('/', lvmohan_async(lvmohan_search_controller.lvmohan_search));

// 评论
const lvmohan_comment_router = express.Router();
lvmohan_comment_router.get('/', lvmohan_async(lvmohan_comment_controller.lvmohan_list));
lvmohan_comment_router.post('/', lvmohan_userAuth, lvmohan_async(lvmohan_comment_controller.lvmohan_create));

// 点赞 / 收藏 / 播放历史
const lvmohan_action_router = express.Router();
lvmohan_action_router.post('/toggle', lvmohan_userAuth, lvmohan_async(lvmohan_action_controller.lvmohan_toggle));
lvmohan_action_router.get('/my', lvmohan_userAuth, lvmohan_async(lvmohan_action_controller.lvmohan_my_actions));
lvmohan_action_router.post('/history', lvmohan_userAuth, lvmohan_async(lvmohan_action_controller.lvmohan_add_history));
lvmohan_action_router.get('/history', lvmohan_userAuth, lvmohan_async(lvmohan_action_controller.lvmohan_history));
lvmohan_action_router.delete('/history', lvmohan_userAuth, lvmohan_async(lvmohan_action_controller.lvmohan_clear_history));

// 用户注册登录
const lvmohan_auth_router = express.Router();
lvmohan_auth_router.post('/register', lvmohan_async(lvmohan_auth_controller.lvmohan_register));
lvmohan_auth_router.post('/login', lvmohan_async(lvmohan_auth_controller.lvmohan_login));
lvmohan_auth_router.get('/profile', lvmohan_userAuth, lvmohan_async(lvmohan_auth_controller.lvmohan_profile));
lvmohan_auth_router.put('/profile', lvmohan_userAuth, lvmohan_async(lvmohan_auth_controller.lvmohan_update_profile));

module.exports = {
  lvmohan_artist_router,
  lvmohan_banner_router,
  lvmohan_search_router,
  lvmohan_comment_router,
  lvmohan_action_router,
  lvmohan_auth_router
};
