/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：全站搜索接口（歌曲 + 歌单 + 歌手 聚合搜索）
 */

const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok } = require('../utils/lvmohan_response');

async function lvmohan_search(lvmohan_req, lvmohan_res) {
  const lvmohan_keyword = String(lvmohan_req.query.lvmohan_keyword || '').trim();

  if (!lvmohan_keyword) {
    return lvmohan_ok(lvmohan_res, '搜索完成', {
      lvmohan_songs: [],
      lvmohan_playlists: [],
      lvmohan_artists: [],
      lvmohan_total: 0
    });
  }

  const lvmohan_like = '%' + lvmohan_keyword + '%';

  const [lvmohan_songs] = await lvmohan_pool.query(
    `SELECT s.lvmohan_id, s.lvmohan_name, s.lvmohan_cover, s.lvmohan_audio_url, s.lvmohan_duration,
            s.lvmohan_category, s.lvmohan_play_count, a.lvmohan_name AS lvmohan_artist_name
     FROM lvmohan_song s
     LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
     WHERE s.lvmohan_name LIKE ? OR a.lvmohan_name LIKE ? OR s.lvmohan_category LIKE ?
     ORDER BY s.lvmohan_play_count DESC LIMIT 20`,
    [lvmohan_like, lvmohan_like, lvmohan_like]
  );

  const [lvmohan_playlists] = await lvmohan_pool.query(
    `SELECT p.lvmohan_id, p.lvmohan_name, p.lvmohan_cover, p.lvmohan_tags, p.lvmohan_play_count,
            (SELECT COUNT(*) FROM lvmohan_playlist_song ps WHERE ps.lvmohan_playlist_id = p.lvmohan_id) AS lvmohan_song_count
     FROM lvmohan_playlist p
     WHERE p.lvmohan_name LIKE ? OR p.lvmohan_desc LIKE ? OR p.lvmohan_tags LIKE ?
     ORDER BY p.lvmohan_play_count DESC LIMIT 10`,
    [lvmohan_like, lvmohan_like, lvmohan_like]
  );

  const [lvmohan_artists] = await lvmohan_pool.query(
    `SELECT lvmohan_id, lvmohan_name, lvmohan_avatar, lvmohan_region, lvmohan_fans_count
     FROM lvmohan_artist
     WHERE lvmohan_name LIKE ?
     ORDER BY lvmohan_fans_count DESC LIMIT 10`,
    [lvmohan_like]
  );

  lvmohan_ok(lvmohan_res, '搜索完成', {
    lvmohan_keyword: lvmohan_keyword,
    lvmohan_songs: lvmohan_songs,
    lvmohan_playlists: lvmohan_playlists,
    lvmohan_artists: lvmohan_artists,
    lvmohan_total: lvmohan_songs.length + lvmohan_playlists.length + lvmohan_artists.length
  });
}

module.exports = {
  lvmohan_search
};
