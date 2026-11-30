/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台仪表盘统计数据接口（统计卡片 + 图表数据）
 */

const { lvmohan_pool } = require('../../config/lvmohan_db');
const { lvmohan_ok } = require('../../utils/lvmohan_response');

async function lvmohan_stats(lvmohan_req, lvmohan_res) {
  // 统计卡片
  const [lvmohan_user] = await lvmohan_pool.query('SELECT COUNT(*) AS lvmohan_total FROM lvmohan_user');
  const [lvmohan_song] = await lvmohan_pool.query('SELECT COUNT(*) AS lvmohan_total FROM lvmohan_song');
  const [lvmohan_playlist] = await lvmohan_pool.query('SELECT COUNT(*) AS lvmohan_total FROM lvmohan_playlist');
  const [lvmohan_comment] = await lvmohan_pool.query('SELECT COUNT(*) AS lvmohan_total FROM lvmohan_comment');
  const [lvmohan_play] = await lvmohan_pool.query('SELECT IFNULL(SUM(lvmohan_play_count), 0) AS lvmohan_total FROM lvmohan_song');

  // 近 7 日播放趋势
  const [lvmohan_trend] = await lvmohan_pool.query(
    `SELECT DATE_FORMAT(lvmohan_played_at, '%m-%d') AS lvmohan_date, COUNT(*) AS lvmohan_count
     FROM lvmohan_play_history
     WHERE lvmohan_played_at >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
     GROUP BY lvmohan_date ORDER BY lvmohan_date ASC`
  );

  // 歌曲分类分布（按播放量）
  const [lvmohan_category] = await lvmohan_pool.query(
    `SELECT lvmohan_category AS lvmohan_name, COUNT(*) AS lvmohan_count,
            IFNULL(SUM(lvmohan_play_count), 0) AS lvmohan_play_count
     FROM lvmohan_song GROUP BY lvmohan_category ORDER BY lvmohan_count DESC`
  );

  // 播放量 Top10 歌曲
  const [lvmohan_top_songs] = await lvmohan_pool.query(
    `SELECT s.lvmohan_id, s.lvmohan_name, s.lvmohan_play_count, a.lvmohan_name AS lvmohan_artist_name
     FROM lvmohan_song s LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
     ORDER BY s.lvmohan_play_count DESC LIMIT 10`
  );

  // 最近评论
  const [lvmohan_latest_comments] = await lvmohan_pool.query(
    `SELECT c.lvmohan_id, c.lvmohan_content, c.lvmohan_created_at,
            u.lvmohan_nickname, s.lvmohan_name AS lvmohan_song_name
     FROM lvmohan_comment c
     LEFT JOIN lvmohan_user u ON u.lvmohan_id = c.lvmohan_user_id
     LEFT JOIN lvmohan_song s ON s.lvmohan_id = c.lvmohan_song_id
     ORDER BY c.lvmohan_created_at DESC LIMIT 5`
  );

  lvmohan_ok(lvmohan_res, '获取仪表盘数据成功', {
    lvmohan_summary: {
      lvmohan_user_total: lvmohan_user[0].lvmohan_total,
      lvmohan_song_total: lvmohan_song[0].lvmohan_total,
      lvmohan_playlist_total: lvmohan_playlist[0].lvmohan_total,
      lvmohan_comment_total: lvmohan_comment[0].lvmohan_total,
      lvmohan_play_total: Number(lvmohan_play[0].lvmohan_total)
    },
    lvmohan_trend: lvmohan_trend,
    lvmohan_category: lvmohan_category,
    lvmohan_top_songs: lvmohan_top_songs,
    lvmohan_latest_comments: lvmohan_latest_comments
  });
}

module.exports = {
  lvmohan_stats
};
