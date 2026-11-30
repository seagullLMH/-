/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台用户管理（列表、详情、新增、修改、删除、重置密码、启用禁用）
 */

const bcrypt = require('bcryptjs');
const { lvmohan_pool } = require('../../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../../utils/lvmohan_response');
const { lvmohan_createCrud } = require('../../utils/lvmohan_crud');

const lvmohan_user_crud = lvmohan_createCrud({
  lvmohan_table: 'lvmohan_user',
  lvmohan_fields: [
    'lvmohan_username', 'lvmohan_nickname', 'lvmohan_avatar',
    'lvmohan_signature', 'lvmohan_gender', 'lvmohan_status', 'lvmohan_role'
  ],
  lvmohan_search_fields: ['lvmohan_username', 'lvmohan_nickname'],
  lvmohan_select: `t.lvmohan_id, t.lvmohan_username, t.lvmohan_nickname, t.lvmohan_avatar,
    t.lvmohan_signature, t.lvmohan_gender, t.lvmohan_role, t.lvmohan_status, t.lvmohan_created_at`,
  lvmohan_order: 't.lvmohan_id DESC'
});

// 新增用户时密码取默认值 123456（密码不通过通用 CRUD 写入）
async function lvmohan_create(lvmohan_req, lvmohan_res) {
  const lvmohan_body = lvmohan_req.body || {};
  const lvmohan_username = String(lvmohan_body.lvmohan_username || '').trim();
  const lvmohan_nickname = String(lvmohan_body.lvmohan_nickname || '').trim() || lvmohan_username;
  const lvmohan_password = String(lvmohan_body.lvmohan_password || '123456');

  if (!lvmohan_username) {
    return lvmohan_fail(lvmohan_res, '用户名不能为空');
  }

  const [lvmohan_exists] = await lvmohan_pool.query(
    'SELECT lvmohan_id FROM lvmohan_user WHERE lvmohan_username = ? LIMIT 1',
    [lvmohan_username]
  );
  if (lvmohan_exists.length) {
    return lvmohan_fail(lvmohan_res, '该用户名已存在');
  }

  const [lvmohan_result] = await lvmohan_pool.query(
    'INSERT INTO lvmohan_user (lvmohan_username, lvmohan_password, lvmohan_nickname, lvmohan_avatar, lvmohan_gender, lvmohan_status) VALUES (?, ?, ?, ?, ?, ?)',
    [
      lvmohan_username,
      bcrypt.hashSync(lvmohan_password, 10),
      lvmohan_nickname,
      lvmohan_body.lvmohan_avatar || '/images/avatars/lvmohan_avatar_01.jpg',
      lvmohan_body.lvmohan_gender || 0,
      lvmohan_body.lvmohan_status === undefined ? 1 : lvmohan_body.lvmohan_status
    ]
  );

  lvmohan_ok(lvmohan_res, '新增用户成功', { lvmohan_id: lvmohan_result.insertId });
}

// 重置密码
async function lvmohan_resetPassword(lvmohan_req, lvmohan_res) {
  const lvmohan_password = String((lvmohan_req.body || {}).lvmohan_password || '123456');

  if (lvmohan_password.length < 6) {
    return lvmohan_fail(lvmohan_res, '密码长度不能少于 6 位');
  }

  const [lvmohan_result] = await lvmohan_pool.query(
    'UPDATE lvmohan_user SET lvmohan_password = ? WHERE lvmohan_id = ?',
    [bcrypt.hashSync(lvmohan_password, 10), lvmohan_req.params.lvmohan_id]
  );

  if (!lvmohan_result.affectedRows) {
    return lvmohan_fail(lvmohan_res, '用户不存在');
  }

  lvmohan_ok(lvmohan_res, '密码已重置', null);
}

// 启用 / 禁用
async function lvmohan_toggleStatus(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT lvmohan_status FROM lvmohan_user WHERE lvmohan_id = ? LIMIT 1',
    [lvmohan_req.params.lvmohan_id]
  );

  if (!lvmohan_rows.length) {
    return lvmohan_fail(lvmohan_res, '用户不存在');
  }

  const lvmohan_status = lvmohan_rows[0].lvmohan_status === 1 ? 0 : 1;
  await lvmohan_pool.query('UPDATE lvmohan_user SET lvmohan_status = ? WHERE lvmohan_id = ?', [
    lvmohan_status,
    lvmohan_req.params.lvmohan_id
  ]);

  lvmohan_ok(lvmohan_res, lvmohan_status === 1 ? '账号已启用' : '账号已禁用', {
    lvmohan_status: lvmohan_status
  });
}

module.exports = {
  lvmohan_list: lvmohan_user_crud.lvmohan_list,
  lvmohan_detail: lvmohan_user_crud.lvmohan_detail,
  lvmohan_create: lvmohan_create,
  lvmohan_update: lvmohan_user_crud.lvmohan_update,
  lvmohan_remove: lvmohan_user_crud.lvmohan_remove,
  lvmohan_resetPassword: lvmohan_resetPassword,
  lvmohan_toggleStatus: lvmohan_toggleStatus
};
