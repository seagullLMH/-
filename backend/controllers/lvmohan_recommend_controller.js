/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：推荐算法接口（每日推荐 / 相似歌曲 / 热度榜），数据全部来自 MySQL 真实行为表
 */

const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../utils/lvmohan_response');
const lvmohan_algo = require('../utils/lvmohan_recommend');

const lvmohan_SONG_SQL = `
  SELECT s.lvmohan_id AS lvmohan_id, s.lvmohan_name AS lvmohan_name,
         s.lvmohan_artist_id AS lvmohan_artist_id, s.lvmohan_album_id AS lvmohan_album_id,
         s.lvmohan_cover AS lvmohan_cover, s.lvmohan_audio_url AS lvmohan_audio_url,
         s.lvmohan_duration AS lvmohan_duration,
         s.lvmohan_category AS lvmohan_category, s.lvmohan_play_count AS lvmohan_play_count,
         s.lvmohan_like_count AS lvmohan_like_count, s.lvmohan_created_at AS lvmohan_created_at,
         a.lvmohan_name AS lvmohan_artist_name, a.lvmohan_avatar AS lvmohan_artist_avatar,
         al.lvmohan_name AS lvmohan_album_name
  FROM lvmohan_song s
  LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
  LEFT JOIN lvmohan_album al ON al.lvmohan_id = s.lvmohan_album_id
`;

/**
 * 把数据库记录转换成算法层的数据结构
 */
function lvmohan_toAlgoSong(lvmohan_row) {
  return {
    id: lvmohan_row.lvmohan_id,
    name: lvmohan_row.lvmohan_name,
    artistId: lvmohan_row.lvmohan_artist_id,
    artistName: lvmohan_row.lvmohan_artist_name,
    albumName: lvmohan_row.lvmohan_album_name,
    cover: lvmohan_row.lvmohan_cover,
    audioUrl: lvmohan_row.lvmohan_audio_url,
    duration: lvmohan_row.lvmohan_duration,
    category: lvmohan_row.lvmohan_category,
    playCount: lvmohan_row.lvmohan_play_count,
    likeCount: lvmohan_row.lvmohan_like_count,
    createdAt: lvmohan_row.lvmohan_created_at
  };
}

/**
 * 汇总全量行为事件：播放（权重 1）+ 点赞/收藏（权重 2）
 */
async function lvmohan_loadEvents() {
  const [lvmohan_plays] = await lvmohan_pool.query(
    'SELECT lvmohan_user_id, lvmohan_song_id, lvmohan_played_at FROM lvmohan_play_history'
  );
  const [lvmohan_actions] = await lvmohan_pool.query(
    "SELECT lvmohan_user_id, lvmohan_target_id, lvmohan_created_at FROM lvmohan_user_action WHERE lvmohan_target_type = 'song'"
  );

  const lvmohan_events = [];
  lvmohan_plays.forEach(function (lvmohan_row) {
    lvmohan_events.push({
      userId: lvmohan_row.lvmohan_user_id,
      songId: Number(lvmohan_row.lvmohan_song_id),
      weight: 1,
      at: lvmohan_row.lvmohan_played_at
    });
  });
  lvmohan_actions.forEach(function (lvmohan_row) {
    lvmohan_events.push({
      userId: lvmohan_row.lvmohan_user_id,
      songId: Number(lvmohan_row.lvmohan_target_id),
      weight: 2,
      at: lvmohan_row.lvmohan_created_at
    });
  });
  return lvmohan_events;
}

/**
 * 每日推荐（混合推荐算法）
 * GET /api/lvmohan/recommend/daily?lvmohan_limit=10
 * 登录后按个人口味推荐，未登录按热度兜底
 */
async function lvmohan_daily(lvmohan_req, lvmohan_res) {
  const lvmohan_limit = Math.min(30, Math.max(1, parseInt(lvmohan_req.query.lvmohan_limit, 10) || 10));
  const lvmohan_user = lvmohan_req.lvmohan_user;
  const lvmohan_userId = lvmohan_user ? lvmohan_user.lvmohan_id : 0;

  const [lvmohan_rows] = await lvmohan_pool.query(lvmohan_SONG_SQL);
  const lvmohan_events = await lvmohan_loadEvents();

  // 最近 3 天听过的歌不再推荐，避免重复
  let lvmohan_exclude = [];
  if (lvmohan_userId) {
    const [lvmohan_recent] = await lvmohan_pool.query(
      'SELECT DISTINCT lvmohan_song_id FROM lvmohan_play_history WHERE lvmohan_user_id = ? AND lvmohan_played_at >= DATE_SUB(NOW(), INTERVAL 3 DAY)',
      [lvmohan_userId]
    );
    lvmohan_exclude = lvmohan_recent.map(function (lvmohan_r) {
      return Number(lvmohan_r.lvmohan_song_id);
    });
  }

  const lvmohan_output = lvmohan_algo.lvmohan_recommend({
    lvmohan_songs: lvmohan_rows.map(lvmohan_toAlgoSong),
    lvmohan_events: lvmohan_events,
    lvmohan_userId: lvmohan_userId,
    lvmohan_limit: lvmohan_limit,
    lvmohan_exclude: lvmohan_exclude
  });

  lvmohan_ok(lvmohan_res, lvmohan_output.lvmohan_cold_start ? '为你推荐当前热门歌曲' : '根据你的听歌口味生成推荐', {
    lvmohan_cold_start: lvmohan_output.lvmohan_cold_start,
    lvmohan_algorithm: '混合推荐：内容相似度 0.5 + 物品协同过滤 0.35 + 热度衰减 0.15',
    lvmohan_taste: lvmohan_output.lvmohan_taste,
    lvmohan_total: lvmohan_output.lvmohan_list.length,
    lvmohan_list: lvmohan_output.lvmohan_list
  });
}

/**
 * 相似歌曲
 * GET /api/lvmohan/recommend/similar/:lvmohan_id?lvmohan_limit=6
 */
async function lvmohan_similarSongs(lvmohan_req, lvmohan_res) {
  const lvmohan_songId = parseInt(lvmohan_req.params.lvmohan_id, 10);
  if (!lvmohan_songId) {
    return lvmohan_fail(lvmohan_res, '歌曲 id 不合法');
  }

  const lvmohan_limit = Math.min(20, Math.max(1, parseInt(lvmohan_req.query.lvmohan_limit, 10) || 6));
  const [lvmohan_rows] = await lvmohan_pool.query(lvmohan_SONG_SQL);
  const lvmohan_events = await lvmohan_loadEvents();

  const lvmohan_songs = lvmohan_rows.map(lvmohan_toAlgoSong);
  const lvmohan_exist = lvmohan_songs.some(function (lvmohan_s) {
    return Number(lvmohan_s.id) === lvmohan_songId;
  });
  if (!lvmohan_exist) {
    return lvmohan_fail(lvmohan_res, '歌曲不存在');
  }

  const lvmohan_list = lvmohan_algo.lvmohan_similar({
    lvmohan_songs: lvmohan_songs,
    lvmohan_events: lvmohan_events,
    lvmohan_songId: lvmohan_songId,
    lvmohan_limit: lvmohan_limit
  });

  lvmohan_ok(lvmohan_res, '获取相似歌曲成功', {
    lvmohan_algorithm: 'Item-CF 共现相似度 0.5 + 同分类 0.3 + 同歌手 0.2',
    lvmohan_total: lvmohan_list.length,
    lvmohan_list: lvmohan_list
  });
}

/**
 * 热度榜（热度 + 时间衰减）
 * GET /api/lvmohan/recommend/hot?lvmohan_limit=10
 */
async function lvmohan_hot(lvmohan_req, lvmohan_res) {
  const lvmohan_limit = Math.min(50, Math.max(1, parseInt(lvmohan_req.query.lvmohan_limit, 10) || 10));
  const [lvmohan_rows] = await lvmohan_pool.query(lvmohan_SONG_SQL);
  const lvmohan_now = Date.now();

  const lvmohan_list = lvmohan_rows
    .map(function (lvmohan_row) {
      const lvmohan_song = lvmohan_toAlgoSong(lvmohan_row);
      return Object.assign({}, lvmohan_song, {
        lvmohan_hot_score: Number(lvmohan_algo.lvmohan_hotScore(lvmohan_song, lvmohan_now).toFixed(2))
      });
    })
    .sort(function (lvmohan_a, lvmohan_b) {
      return lvmohan_b.lvmohan_hot_score - lvmohan_a.lvmohan_hot_score;
    })
    .slice(0, lvmohan_limit);

  lvmohan_ok(lvmohan_res, '获取热度榜成功', {
    lvmohan_algorithm: '(播放量 + 5×点赞量) × e^(-λt)，半衰期 30 天',
    lvmohan_total: lvmohan_list.length,
    lvmohan_list: lvmohan_list
  });
}

module.exports = {
  lvmohan_daily,
  lvmohan_similarSongs,
  lvmohan_hot
};
