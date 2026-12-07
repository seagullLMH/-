/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌单列表与歌单详情接口
 */

const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../utils/lvmohan_response');

// 歌单列表（分页 + 标签 + 关键词）
async function lvmohan_list(lvmohan_req, lvmohan_res) {
  const lvmohan_page = Math.max(1, parseInt(lvmohan_req.query.lvmohan_page, 10) || 1);
  const lvmohan_page_size = Math.min(50, Math.max(1, parseInt(lvmohan_req.query.lvmohan_page_size, 10) || 10));
  const lvmohan_tag = String(lvmohan_req.query.lvmohan_tag || '').trim();
  const lvmohan_keyword = String(lvmohan_req.query.lvmohan_keyword || '').trim();
  const lvmohan_recommend = lvmohan_req.query.lvmohan_recommend;

  const lvmohan_where = [];
  const lvmohan_params = [];

  if (lvmohan_tag) {
    lvmohan_where.push('p.lvmohan_tags LIKE ?');
    lvmohan_params.push('%' + lvmohan_tag + '%');
  }
  if (lvmohan_keyword) {
    lvmohan_where.push('(p.lvmohan_name LIKE ? OR p.lvmohan_desc LIKE ?)');
    lvmohan_params.push('%' + lvmohan_keyword + '%', '%' + lvmohan_keyword + '%');
  }
  if (lvmohan_recommend === '1') {
    lvmohan_where.push('p.lvmohan_is_recommend = 1');
  }

  const lvmohan_where_sql = lvmohan_where.length ? ' WHERE ' + lvmohan_where.join(' AND ') : '';
  const lvmohan_join_sql = `
    FROM lvmohan_playlist p
    LEFT JOIN lvmohan_user u ON u.lvmohan_id = p.lvmohan_user_id
  `;
  const lvmohan_select_sql = `
    p.lvmohan_id, p.lvmohan_name, p.lvmohan_cover, p.lvmohan_tags, p.lvmohan_desc,
    p.lvmohan_user_id, p.lvmohan_play_count, p.lvmohan_is_recommend, p.lvmohan_created_at,
    u.lvmohan_nickname AS lvmohan_user_nickname,
    (SELECT COUNT(*) FROM lvmohan_playlist_song ps WHERE ps.lvmohan_playlist_id = p.lvmohan_id) AS lvmohan_song_count
  `;

  const [lvmohan_count] = await lvmohan_pool.query(
    'SELECT COUNT(*) AS lvmohan_total ' + lvmohan_join_sql + lvmohan_where_sql,
    lvmohan_params
  );

  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT ' + lvmohan_select_sql + lvmohan_join_sql + lvmohan_where_sql +
      ' ORDER BY p.lvmohan_is_recommend DESC, p.lvmohan_play_count DESC LIMIT ? OFFSET ?',
    lvmohan_params.concat([lvmohan_page_size, (lvmohan_page - 1) * lvmohan_page_size])
  );

  lvmohan_ok(lvmohan_res, '获取歌单列表成功', {
    lvmohan_list: lvmohan_rows,
    lvmohan_total: lvmohan_count[0].lvmohan_total,
    lvmohan_page: lvmohan_page,
    lvmohan_page_size: lvmohan_page_size,
    lvmohan_total_page: Math.ceil(lvmohan_count[0].lvmohan_total / lvmohan_page_size)
  });
}

// 歌单详情（按 id 加载，含曲目列表）
async function lvmohan_detail(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    `SELECT p.*, u.lvmohan_nickname AS lvmohan_user_nickname, u.lvmohan_avatar AS lvmohan_user_avatar
     FROM lvmohan_playlist p
     LEFT JOIN lvmohan_user u ON u.lvmohan_id = p.lvmohan_user_id
     WHERE p.lvmohan_id = ? LIMIT 1`,
    [lvmohan_req.params.lvmohan_id]
  );

  if (!lvmohan_rows.length) {
    return lvmohan_fail(lvmohan_res, '歌单不存在', 404);
  }

  const [lvmohan_songs] = await lvmohan_pool.query(
    `SELECT s.lvmohan_id, s.lvmohan_name, s.lvmohan_cover, s.lvmohan_audio_url, s.lvmohan_duration,
            s.lvmohan_category, s.lvmohan_play_count, s.lvmohan_like_count,
            a.lvmohan_name AS lvmohan_artist_name, a.lvmohan_avatar AS lvmohan_artist_avatar,
            ps.lvmohan_sort
     FROM lvmohan_playlist_song ps
     JOIN lvmohan_song s ON s.lvmohan_id = ps.lvmohan_song_id
     LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
     WHERE ps.lvmohan_playlist_id = ?
     ORDER BY ps.lvmohan_sort ASC, ps.lvmohan_id ASC`,
    [lvmohan_req.params.lvmohan_id]
  );

  const lvmohan_playlist = lvmohan_rows[0];
  lvmohan_playlist.lvmohan_song_count = lvmohan_songs.length;
  lvmohan_playlist.lvmohan_songs = lvmohan_songs;
  lvmohan_playlist.lvmohan_is_collected = false;

  if (lvmohan_req.lvmohan_user) {
    const [lvmohan_action] = await lvmohan_pool.query(
      `SELECT lvmohan_id FROM lvmohan_user_action
       WHERE lvmohan_user_id = ? AND lvmohan_target_type = 'playlist' AND lvmohan_target_id = ? AND lvmohan_action_type = 'collect' LIMIT 1`,
      [lvmohan_req.lvmohan_user.lvmohan_id, lvmohan_req.params.lvmohan_id]
    );
    lvmohan_playlist.lvmohan_is_collected = lvmohan_action.length > 0;
  }

  lvmohan_ok(lvmohan_res, '获取歌单详情成功', lvmohan_playlist);
}

// 歌单标签聚合
// 说明：MySQL 默认开启 only_full_group_by，GROUP BY 不能直接引用别名表达式，
//      因此先把标签拆成行（第 1 个 + 第 2 个），再在子查询外层聚合，避免 1055 错误。
async function lvmohan_tags(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    `SELECT lvmohan_name, COUNT(*) AS lvmohan_count
       FROM (
              SELECT TRIM(SUBSTRING_INDEX(lvmohan_tags, ',', 1)) AS lvmohan_name
                FROM lvmohan_playlist
              UNION ALL
              SELECT TRIM(SUBSTRING_INDEX(SUBSTRING_INDEX(lvmohan_tags, ',', 2), ',', -1)) AS lvmohan_name
                FROM lvmohan_playlist
               WHERE lvmohan_tags LIKE '%,%'
            ) AS lvmohan_t
      WHERE lvmohan_name <> ''
      GROUP BY lvmohan_name
      ORDER BY lvmohan_count DESC, lvmohan_name ASC`
  );
  lvmohan_ok(lvmohan_res, '获取标签成功', { lvmohan_list: lvmohan_rows });
}

module.exports = {
  lvmohan_list,
  lvmohan_detail,
  lvmohan_tags
};
