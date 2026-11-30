/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌曲评论列表与发表评论接口
 */

const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../utils/lvmohan_response');

// 评论列表（按歌曲）
async function lvmohan_list(lvmohan_req, lvmohan_res) {
  const lvmohan_song_id = parseInt(lvmohan_req.query.lvmohan_song_id, 10);
  if (!lvmohan_song_id) {
    return lvmohan_fail(lvmohan_res, '缺少歌曲 ID');
  }

  const [lvmohan_rows] = await lvmohan_pool.query(
    `SELECT c.lvmohan_id, c.lvmohan_song_id, c.lvmohan_user_id, c.lvmohan_content,
            c.lvmohan_like_count, c.lvmohan_parent_id, c.lvmohan_created_at,
            u.lvmohan_nickname, u.lvmohan_avatar
     FROM lvmohan_comment c
     LEFT JOIN lvmohan_user u ON u.lvmohan_id = c.lvmohan_user_id
     WHERE c.lvmohan_song_id = ? AND c.lvmohan_status = 1
     ORDER BY c.lvmohan_created_at DESC`,
    [lvmohan_song_id]
  );

  lvmohan_ok(lvmohan_res, '获取评论列表成功', {
    lvmohan_list: lvmohan_rows,
    lvmohan_total: lvmohan_rows.length
  });
}

// 发表评论（需登录）
async function lvmohan_create(lvmohan_req, lvmohan_res) {
  const lvmohan_body = lvmohan_req.body || {};
  const lvmohan_song_id = parseInt(lvmohan_body.lvmohan_song_id, 10);
  const lvmohan_content = String(lvmohan_body.lvmohan_content || '').trim();
  const lvmohan_parent_id = parseInt(lvmohan_body.lvmohan_parent_id, 10) || 0;

  if (!lvmohan_song_id) {
    return lvmohan_fail(lvmohan_res, '缺少歌曲 ID');
  }
  if (lvmohan_content.length < 1 || lvmohan_content.length > 200) {
    return lvmohan_fail(lvmohan_res, '评论内容需为 1-200 个字符');
  }

  const [lvmohan_result] = await lvmohan_pool.query(
    'INSERT INTO lvmohan_comment (lvmohan_song_id, lvmohan_user_id, lvmohan_content, lvmohan_parent_id) VALUES (?, ?, ?, ?)',
    [lvmohan_song_id, lvmohan_req.lvmohan_user.lvmohan_id, lvmohan_content, lvmohan_parent_id]
  );

  const [lvmohan_rows] = await lvmohan_pool.query(
    `SELECT c.*, u.lvmohan_nickname, u.lvmohan_avatar
     FROM lvmohan_comment c LEFT JOIN lvmohan_user u ON u.lvmohan_id = c.lvmohan_user_id
     WHERE c.lvmohan_id = ?`,
    [lvmohan_result.insertId]
  );

  lvmohan_ok(lvmohan_res, '评论发表成功', lvmohan_rows[0]);
}

module.exports = {
  lvmohan_list,
  lvmohan_create
};
