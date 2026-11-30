/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌手列表与歌手详情接口
 */

const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../utils/lvmohan_response');

// 歌手列表
async function lvmohan_list(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT * FROM lvmohan_artist ORDER BY lvmohan_fans_count DESC'
  );
  lvmohan_ok(lvmohan_res, '获取歌手列表成功', { lvmohan_list: lvmohan_rows });
}

// 歌手详情（含热门作品与专辑）
async function lvmohan_detail(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT * FROM lvmohan_artist WHERE lvmohan_id = ? LIMIT 1',
    [lvmohan_req.params.lvmohan_id]
  );

  if (!lvmohan_rows.length) {
    return lvmohan_fail(lvmohan_res, '歌手不存在', 404);
  }

  const [lvmohan_songs] = await lvmohan_pool.query(
    `SELECT s.lvmohan_id, s.lvmohan_name, s.lvmohan_cover, s.lvmohan_audio_url, s.lvmohan_duration,
            s.lvmohan_category, s.lvmohan_play_count, s.lvmohan_like_count,
            a.lvmohan_name AS lvmohan_artist_name
     FROM lvmohan_song s
     LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
     WHERE s.lvmohan_artist_id = ?
     ORDER BY s.lvmohan_play_count DESC`,
    [lvmohan_req.params.lvmohan_id]
  );

  const [lvmohan_albums] = await lvmohan_pool.query(
    'SELECT * FROM lvmohan_album WHERE lvmohan_artist_id = ? ORDER BY lvmohan_publish_date DESC',
    [lvmohan_req.params.lvmohan_id]
  );

  lvmohan_ok(lvmohan_res, '获取歌手详情成功', Object.assign({}, lvmohan_rows[0], {
    lvmohan_songs: lvmohan_songs,
    lvmohan_albums: lvmohan_albums
  }));
}

module.exports = {
  lvmohan_list,
  lvmohan_detail
};
