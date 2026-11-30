/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：点赞、收藏、我的收藏、播放历史接口
 */

const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../utils/lvmohan_response');

// 点赞 / 收藏 切换
async function lvmohan_toggle(lvmohan_req, lvmohan_res) {
  const lvmohan_body = lvmohan_req.body || {};
  const lvmohan_target_type = String(lvmohan_body.lvmohan_target_type || '');
  const lvmohan_target_id = parseInt(lvmohan_body.lvmohan_target_id, 10);
  const lvmohan_action_type = String(lvmohan_body.lvmohan_action_type || '');

  if (['song', 'playlist'].indexOf(lvmohan_target_type) === -1) {
    return lvmohan_fail(lvmohan_res, '互动对象类型不合法');
  }
  if (['like', 'collect'].indexOf(lvmohan_action_type) === -1) {
    return lvmohan_fail(lvmohan_res, '互动动作不合法');
  }
  if (!lvmohan_target_id) {
    return lvmohan_fail(lvmohan_res, '缺少互动对象 ID');
  }

  const lvmohan_user_id = lvmohan_req.lvmohan_user.lvmohan_id;
  const [lvmohan_exists] = await lvmohan_pool.query(
    `SELECT lvmohan_id FROM lvmohan_user_action
     WHERE lvmohan_user_id = ? AND lvmohan_target_type = ? AND lvmohan_target_id = ? AND lvmohan_action_type = ? LIMIT 1`,
    [lvmohan_user_id, lvmohan_target_type, lvmohan_target_id, lvmohan_action_type]
  );

  let lvmohan_active;

  if (lvmohan_exists.length) {
    await lvmohan_pool.query('DELETE FROM lvmohan_user_action WHERE lvmohan_id = ?', [lvmohan_exists[0].lvmohan_id]);
    lvmohan_active = false;
  } else {
    await lvmohan_pool.query(
      'INSERT INTO lvmohan_user_action (lvmohan_user_id, lvmohan_target_type, lvmohan_target_id, lvmohan_action_type) VALUES (?, ?, ?, ?)',
      [lvmohan_user_id, lvmohan_target_type, lvmohan_target_id, lvmohan_action_type]
    );
    lvmohan_active = true;
  }

  // 同步歌曲点赞总数
  if (lvmohan_target_type === 'song' && lvmohan_action_type === 'like') {
    await lvmohan_pool.query(
      'UPDATE lvmohan_song SET lvmohan_like_count = GREATEST(lvmohan_like_count + ?, 0) WHERE lvmohan_id = ?',
      [lvmohan_active ? 1 : -1, lvmohan_target_id]
    );
  }

  lvmohan_ok(lvmohan_res, lvmohan_active ? '操作成功' : '已取消', {
    lvmohan_active: lvmohan_active
  });
}

// 我的收藏（歌曲 / 歌单）
async function lvmohan_my_actions(lvmohan_req, lvmohan_res) {
  const lvmohan_target_type = String(lvmohan_req.query.lvmohan_target_type || 'song');
  const lvmohan_action_type = String(lvmohan_req.query.lvmohan_action_type || 'like');
  const lvmohan_user_id = lvmohan_req.lvmohan_user.lvmohan_id;

  let lvmohan_rows;

  if (lvmohan_target_type === 'song') {
    [lvmohan_rows] = await lvmohan_pool.query(
      `SELECT s.lvmohan_id, s.lvmohan_name, s.lvmohan_cover, s.lvmohan_audio_url, s.lvmohan_duration,
              s.lvmohan_category, s.lvmohan_play_count, a.lvmohan_name AS lvmohan_artist_name,
              ua.lvmohan_created_at AS lvmohan_action_time
       FROM lvmohan_user_action ua
       JOIN lvmohan_song s ON s.lvmohan_id = ua.lvmohan_target_id
       LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
       WHERE ua.lvmohan_user_id = ? AND ua.lvmohan_target_type = 'song' AND ua.lvmohan_action_type = ?
       ORDER BY ua.lvmohan_created_at DESC`,
      [lvmohan_user_id, lvmohan_action_type]
    );
  } else {
    [lvmohan_rows] = await lvmohan_pool.query(
      `SELECT p.lvmohan_id, p.lvmohan_name, p.lvmohan_cover, p.lvmohan_tags, p.lvmohan_play_count,
              ua.lvmohan_created_at AS lvmohan_action_time,
              (SELECT COUNT(*) FROM lvmohan_playlist_song ps WHERE ps.lvmohan_playlist_id = p.lvmohan_id) AS lvmohan_song_count
       FROM lvmohan_user_action ua
       JOIN lvmohan_playlist p ON p.lvmohan_id = ua.lvmohan_target_id
       WHERE ua.lvmohan_user_id = ? AND ua.lvmohan_target_type = 'playlist' AND ua.lvmohan_action_type = ?
       ORDER BY ua.lvmohan_created_at DESC`,
      [lvmohan_user_id, lvmohan_action_type]
    );
  }

  lvmohan_ok(lvmohan_res, '获取我的收藏成功', { lvmohan_list: lvmohan_rows });
}

// 记录播放历史
async function lvmohan_add_history(lvmohan_req, lvmohan_res) {
  const lvmohan_song_id = parseInt((lvmohan_req.body || {}).lvmohan_song_id, 10);
  if (!lvmohan_song_id) {
    return lvmohan_fail(lvmohan_res, '缺少歌曲 ID');
  }

  await lvmohan_pool.query(
    'INSERT INTO lvmohan_play_history (lvmohan_user_id, lvmohan_song_id) VALUES (?, ?)',
    [lvmohan_req.lvmohan_user.lvmohan_id, lvmohan_song_id]
  );
  await lvmohan_pool.query(
    'UPDATE lvmohan_song SET lvmohan_play_count = lvmohan_play_count + 1 WHERE lvmohan_id = ?',
    [lvmohan_song_id]
  );

  lvmohan_ok(lvmohan_res, '已记录播放历史', null);
}

// 我的播放历史
async function lvmohan_history(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    `SELECT s.lvmohan_id, s.lvmohan_name, s.lvmohan_cover, s.lvmohan_audio_url, s.lvmohan_duration,
            a.lvmohan_name AS lvmohan_artist_name, MAX(h.lvmohan_played_at) AS lvmohan_played_at
     FROM lvmohan_play_history h
     JOIN lvmohan_song s ON s.lvmohan_id = h.lvmohan_song_id
     LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
     WHERE h.lvmohan_user_id = ?
     GROUP BY s.lvmohan_id
     ORDER BY lvmohan_played_at DESC
     LIMIT 50`,
    [lvmohan_req.lvmohan_user.lvmohan_id]
  );

  lvmohan_ok(lvmohan_res, '获取播放历史成功', { lvmohan_list: lvmohan_rows });
}

// 清空播放历史
async function lvmohan_clear_history(lvmohan_req, lvmohan_res) {
  await lvmohan_pool.query(
    'DELETE FROM lvmohan_play_history WHERE lvmohan_user_id = ?',
    [lvmohan_req.lvmohan_user.lvmohan_id]
  );
  lvmohan_ok(lvmohan_res, '播放历史已清空', null);
}

module.exports = {
  lvmohan_toggle,
  lvmohan_my_actions,
  lvmohan_add_history,
  lvmohan_history,
  lvmohan_clear_history
};
