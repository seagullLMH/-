/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台歌单管理（列表、详情、新增、修改、删除、曲目维护）
 */

const { lvmohan_pool } = require('../../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../../utils/lvmohan_response');
const { lvmohan_createCrud } = require('../../utils/lvmohan_crud');

const lvmohan_playlist_crud = lvmohan_createCrud({
  lvmohan_table: 'lvmohan_playlist',
  lvmohan_fields: [
    'lvmohan_name', 'lvmohan_cover', 'lvmohan_tags', 'lvmohan_desc',
    'lvmohan_user_id', 'lvmohan_play_count', 'lvmohan_is_recommend'
  ],
  lvmohan_search_fields: ['lvmohan_name', 'lvmohan_tags', 'lvmohan_desc'],
  lvmohan_select: `t.*, u.lvmohan_nickname AS lvmohan_user_nickname,
    (SELECT COUNT(*) FROM lvmohan_playlist_song ps WHERE ps.lvmohan_playlist_id = t.lvmohan_id) AS lvmohan_song_count`,
  lvmohan_joins: 'LEFT JOIN lvmohan_user u ON u.lvmohan_id = t.lvmohan_user_id',
  lvmohan_order: 't.lvmohan_id DESC'
});

// 歌单详情（附带歌曲列表）
async function lvmohan_detail(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    `SELECT t.*, u.lvmohan_nickname AS lvmohan_user_nickname
     FROM lvmohan_playlist t
     LEFT JOIN lvmohan_user u ON u.lvmohan_id = t.lvmohan_user_id
     WHERE t.lvmohan_id = ? LIMIT 1`,
    [lvmohan_req.params.lvmohan_id]
  );

  if (!lvmohan_rows.length) {
    return lvmohan_fail(lvmohan_res, '歌单不存在');
  }

  const [lvmohan_songs] = await lvmohan_pool.query(
    `SELECT s.lvmohan_id, s.lvmohan_name, s.lvmohan_category, s.lvmohan_play_count,
            a.lvmohan_name AS lvmohan_artist_name, ps.lvmohan_sort
     FROM lvmohan_playlist_song ps
     JOIN lvmohan_song s ON s.lvmohan_id = ps.lvmohan_song_id
     LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
     WHERE ps.lvmohan_playlist_id = ? ORDER BY ps.lvmohan_sort ASC`,
    [lvmohan_req.params.lvmohan_id]
  );

  const lvmohan_playlist = lvmohan_rows[0];
  lvmohan_playlist.lvmohan_songs = lvmohan_songs;

  lvmohan_ok(lvmohan_res, '查询成功', lvmohan_playlist);
}

// 维护歌单曲目（全量覆盖）
async function lvmohan_setSongs(lvmohan_req, lvmohan_res) {
  const lvmohan_song_ids = (lvmohan_req.body || {}).lvmohan_song_ids;

  if (!Array.isArray(lvmohan_song_ids)) {
    return lvmohan_fail(lvmohan_res, '曲目 ID 列表格式不正确');
  }

  const lvmohan_playlist_id = lvmohan_req.params.lvmohan_id;

  await lvmohan_pool.query('DELETE FROM lvmohan_playlist_song WHERE lvmohan_playlist_id = ?', [lvmohan_playlist_id]);

  let lvmohan_sort = 1;
  for (const lvmohan_song_id of lvmohan_song_ids) {
    await lvmohan_pool.query(
      'INSERT INTO lvmohan_playlist_song (lvmohan_playlist_id, lvmohan_song_id, lvmohan_sort) VALUES (?, ?, ?)',
      [lvmohan_playlist_id, lvmohan_song_id, lvmohan_sort]
    );
    lvmohan_sort++;
  }

  lvmohan_ok(lvmohan_res, '曲目已保存', { lvmohan_count: lvmohan_song_ids.length });
}

module.exports = {
  lvmohan_list: lvmohan_playlist_crud.lvmohan_list,
  lvmohan_detail: lvmohan_detail,
  lvmohan_create: lvmohan_playlist_crud.lvmohan_create,
  lvmohan_update: lvmohan_playlist_crud.lvmohan_update,
  lvmohan_remove: lvmohan_playlist_crud.lvmohan_remove,
  lvmohan_setSongs: lvmohan_setSongs
};
