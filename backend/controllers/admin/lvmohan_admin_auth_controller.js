/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理员登录、注册与资料接口
 */

const bcrypt = require('bcryptjs');
const { lvmohan_pool } = require('../../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../../utils/lvmohan_response');
const { lvmohan_signToken } = require('../../middlewares/lvmohan_auth');

// 管理员登录
async function lvmohan_login(lvmohan_req, lvmohan_res) {
  const lvmohan_body = lvmohan_req.body || {};
  const lvmohan_username = String(lvmohan_body.lvmohan_username || '').trim();
  const lvmohan_password = String(lvmohan_body.lvmohan_password || '');

  if (!lvmohan_username || !lvmohan_password) {
    return lvmohan_fail(lvmohan_res, '用户名和密码不能为空');
  }

  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT * FROM lvmohan_admin WHERE lvmohan_username = ? LIMIT 1',
    [lvmohan_username]
  );
  if (!lvmohan_rows.length) {
    return lvmohan_fail(lvmohan_res, '管理员账号或密码错误');
  }

  const lvmohan_admin = lvmohan_rows[0];
  if (!bcrypt.compareSync(lvmohan_password, lvmohan_admin.lvmohan_password)) {
    return lvmohan_fail(lvmohan_res, '管理员账号或密码错误');
  }
  if (lvmohan_admin.lvmohan_status !== 1) {
    return lvmohan_fail(lvmohan_res, '该管理员账号已被停用');
  }

  await lvmohan_pool.query(
    'UPDATE lvmohan_admin SET lvmohan_last_login_at = NOW() WHERE lvmohan_id = ?',
    [lvmohan_admin.lvmohan_id]
  );

  const lvmohan_token = lvmohan_signToken({
    lvmohan_id: lvmohan_admin.lvmohan_id,
    lvmohan_username: lvmohan_admin.lvmohan_username,
    lvmohan_type: 'admin',
    lvmohan_role: lvmohan_admin.lvmohan_role
  });

  delete lvmohan_admin.lvmohan_password;

  lvmohan_ok(lvmohan_res, '登录成功', {
    lvmohan_token: lvmohan_token,
    lvmohan_admin: lvmohan_admin
  });
}

// 管理员注册
async function lvmohan_register(lvmohan_req, lvmohan_res) {
  const lvmohan_body = lvmohan_req.body || {};
  const lvmohan_username = String(lvmohan_body.lvmohan_username || '').trim();
  const lvmohan_password = String(lvmohan_body.lvmohan_password || '');
  const lvmohan_nickname = String(lvmohan_body.lvmohan_nickname || '').trim() || lvmohan_username;

  if (lvmohan_username.length < 3 || lvmohan_username.length > 20) {
    return lvmohan_fail(lvmohan_res, '管理员账号长度需为 3-20 个字符');
  }
  if (lvmohan_password.length < 6) {
    return lvmohan_fail(lvmohan_res, '密码长度不能少于 6 位');
  }

  const [lvmohan_exists] = await lvmohan_pool.query(
    'SELECT lvmohan_id FROM lvmohan_admin WHERE lvmohan_username = ? LIMIT 1',
    [lvmohan_username]
  );
  if (lvmohan_exists.length) {
    return lvmohan_fail(lvmohan_res, '该管理员账号已存在');
  }

  const [lvmohan_result] = await lvmohan_pool.query(
    'INSERT INTO lvmohan_admin (lvmohan_username, lvmohan_password, lvmohan_nickname, lvmohan_role) VALUES (?, ?, ?, ?)',
    [lvmohan_username, bcrypt.hashSync(lvmohan_password, 10), lvmohan_nickname, 'admin']
  );

  const lvmohan_token = lvmohan_signToken({
    lvmohan_id: lvmohan_result.insertId,
    lvmohan_username: lvmohan_username,
    lvmohan_type: 'admin',
    lvmohan_role: 'admin'
  });

  lvmohan_ok(lvmohan_res, '管理员注册成功', {
    lvmohan_token: lvmohan_token,
    lvmohan_admin: {
      lvmohan_id: lvmohan_result.insertId,
      lvmohan_username: lvmohan_username,
      lvmohan_nickname: lvmohan_nickname,
      lvmohan_role: 'admin'
    }
  });
}

// 当前登录管理员信息
async function lvmohan_profile(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    `SELECT lvmohan_id, lvmohan_username, lvmohan_nickname, lvmohan_role,
            lvmohan_status, lvmohan_last_login_at, lvmohan_created_at
     FROM lvmohan_admin WHERE lvmohan_id = ? LIMIT 1`,
    [lvmohan_req.lvmohan_admin.lvmohan_id]
  );

  if (!lvmohan_rows.length) {
    return lvmohan_fail(lvmohan_res, '管理员不存在');
  }

  lvmohan_ok(lvmohan_res, '获取管理员信息成功', lvmohan_rows[0]);
}

module.exports = {
  lvmohan_login,
  lvmohan_register,
  lvmohan_profile
};
