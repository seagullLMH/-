/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：普通用户注册、登录、资料相关接口
 */

const bcrypt = require('bcryptjs');
const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../utils/lvmohan_response');
const { lvmohan_signToken } = require('../middlewares/lvmohan_auth');

const lvmohan_DEFAULT_AVATAR = '/images/avatars/lvmohan_avatar_01.jpg';

// 注册
async function lvmohan_register(lvmohan_req, lvmohan_res) {
  const lvmohan_body = lvmohan_req.body || {};
  const lvmohan_username = String(lvmohan_body.lvmohan_username || '').trim();
  const lvmohan_password = String(lvmohan_body.lvmohan_password || '');
  const lvmohan_nickname = String(lvmohan_body.lvmohan_nickname || '').trim() || lvmohan_username;

  if (lvmohan_username.length < 3 || lvmohan_username.length > 20) {
    return lvmohan_fail(lvmohan_res, '用户名长度需为 3-20 个字符');
  }
  if (lvmohan_password.length < 6) {
    return lvmohan_fail(lvmohan_res, '密码长度不能少于 6 位');
  }

  const [lvmohan_exists] = await lvmohan_pool.query(
    'SELECT lvmohan_id FROM lvmohan_user WHERE lvmohan_username = ? LIMIT 1',
    [lvmohan_username]
  );
  if (lvmohan_exists.length) {
    return lvmohan_fail(lvmohan_res, '该用户名已被注册');
  }

  const lvmohan_hash = bcrypt.hashSync(lvmohan_password, 10);
  const [lvmohan_result] = await lvmohan_pool.query(
    'INSERT INTO lvmohan_user (lvmohan_username, lvmohan_password, lvmohan_nickname, lvmohan_avatar) VALUES (?, ?, ?, ?)',
    [lvmohan_username, lvmohan_hash, lvmohan_nickname, lvmohan_DEFAULT_AVATAR]
  );

  const lvmohan_token = lvmohan_signToken({
    lvmohan_id: lvmohan_result.insertId,
    lvmohan_username: lvmohan_username,
    lvmohan_type: 'user'
  });

  lvmohan_ok(lvmohan_res, '注册成功', {
    lvmohan_token: lvmohan_token,
    lvmohan_user: {
      lvmohan_id: lvmohan_result.insertId,
      lvmohan_username: lvmohan_username,
      lvmohan_nickname: lvmohan_nickname,
      lvmohan_avatar: lvmohan_DEFAULT_AVATAR
    }
  });
}

// 登录
async function lvmohan_login(lvmohan_req, lvmohan_res) {
  const lvmohan_body = lvmohan_req.body || {};
  const lvmohan_username = String(lvmohan_body.lvmohan_username || '').trim();
  const lvmohan_password = String(lvmohan_body.lvmohan_password || '');

  if (!lvmohan_username || !lvmohan_password) {
    return lvmohan_fail(lvmohan_res, '用户名和密码不能为空');
  }

  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT * FROM lvmohan_user WHERE lvmohan_username = ? LIMIT 1',
    [lvmohan_username]
  );
  if (!lvmohan_rows.length) {
    return lvmohan_fail(lvmohan_res, '用户名或密码错误');
  }

  const lvmohan_user = lvmohan_rows[0];
  if (!bcrypt.compareSync(lvmohan_password, lvmohan_user.lvmohan_password)) {
    return lvmohan_fail(lvmohan_res, '用户名或密码错误');
  }
  if (lvmohan_user.lvmohan_status !== 1) {
    return lvmohan_fail(lvmohan_res, '该账号已被禁用，请联系管理员');
  }

  const lvmohan_token = lvmohan_signToken({
    lvmohan_id: lvmohan_user.lvmohan_id,
    lvmohan_username: lvmohan_user.lvmohan_username,
    lvmohan_type: 'user'
  });

  delete lvmohan_user.lvmohan_password;

  lvmohan_ok(lvmohan_res, '登录成功', {
    lvmohan_token: lvmohan_token,
    lvmohan_user: lvmohan_user
  });
}

// 获取当前登录用户资料
async function lvmohan_profile(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    `SELECT lvmohan_id, lvmohan_username, lvmohan_nickname, lvmohan_avatar,
            lvmohan_signature, lvmohan_gender, lvmohan_created_at
     FROM lvmohan_user WHERE lvmohan_id = ? LIMIT 1`,
    [lvmohan_req.lvmohan_user.lvmohan_id]
  );

  if (!lvmohan_rows.length) {
    return lvmohan_fail(lvmohan_res, '用户不存在');
  }

  const [lvmohan_like_rows] = await lvmohan_pool.query(
    "SELECT COUNT(*) AS lvmohan_count FROM lvmohan_user_action WHERE lvmohan_user_id = ? AND lvmohan_action_type = 'like'",
    [lvmohan_req.lvmohan_user.lvmohan_id]
  );
  const [lvmohan_collect_rows] = await lvmohan_pool.query(
    "SELECT COUNT(*) AS lvmohan_count FROM lvmohan_user_action WHERE lvmohan_user_id = ? AND lvmohan_action_type = 'collect'",
    [lvmohan_req.lvmohan_user.lvmohan_id]
  );

  lvmohan_ok(lvmohan_res, '获取用户资料成功', Object.assign({}, lvmohan_rows[0], {
    lvmohan_like_count: lvmohan_like_rows[0].lvmohan_count,
    lvmohan_collect_count: lvmohan_collect_rows[0].lvmohan_count
  }));
}

// 修改个人资料
async function lvmohan_update_profile(lvmohan_req, lvmohan_res) {
  const lvmohan_body = lvmohan_req.body || {};
  const lvmohan_sets = [];
  const lvmohan_params = [];

  ['lvmohan_nickname', 'lvmohan_avatar', 'lvmohan_signature', 'lvmohan_gender'].forEach(function (lvmohan_key) {
    if (Object.prototype.hasOwnProperty.call(lvmohan_body, lvmohan_key)) {
      lvmohan_sets.push('`' + lvmohan_key + '` = ?');
      lvmohan_params.push(lvmohan_body[lvmohan_key]);
    }
  });

  if (!lvmohan_sets.length) {
    return lvmohan_fail(lvmohan_res, '没有需要修改的内容');
  }

  lvmohan_params.push(lvmohan_req.lvmohan_user.lvmohan_id);
  await lvmohan_pool.query(
    'UPDATE lvmohan_user SET ' + lvmohan_sets.join(', ') + ' WHERE lvmohan_id = ?',
    lvmohan_params
  );

  lvmohan_ok(lvmohan_res, '资料修改成功', null);
}

module.exports = {
  lvmohan_register,
  lvmohan_login,
  lvmohan_profile,
  lvmohan_update_profile
};
