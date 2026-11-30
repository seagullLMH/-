/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌曲列表、详情、热门、歌曲搜索接口
 */

const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../utils/lvmohan_response');

const lvmohan_JOIN_SQL = `
  FROM lvmohan_song s
  LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
  LEFT JOIN lvmohan_album al ON al.lvmohan_id = s.lvmohan_album_id
`;

const lvmohan_SELECT_SQL = `
  s.lvmohan_id, s.lvmohan_name, s.lvmohan_artist_id, s.lvmohan_album_id, s.lvmohan_cover,
  s.lvmohan_audio_url, s.lvmohan_duration, s.lvmohan_category, s.lvmohan_play_count,
  s.lvmohan_like_count, s.lvmohan_created_at,
  a.lvmohan_name AS lvmohan_artist_name, a.lvmohan_avatar AS lvmohan_artist_avatar,
  al.lvmohan_name AS lvmohan_album_name
`;

// 歌曲列表（分页 + 分类 + 关键词 + 排序）
async function lvmohan_list(lvmohan_req, lvmohan_res) {
  const lvmohan_page = Math.max(1, parseInt(lvmohan_req.query.lvmohan_page, 10) || 1);
  const lvmohan_page_size = Math.min(50, Math.max(1, parseInt(lvmohan_req.query.lvmohan_page_size, 10) || 10));
  const lvmohan_category = String(lvmohan_req.query.lvmohan_category || '').trim();
  const lvmohan_keyword = String(lvmohan_req.query.lvmohan_keyword || '').trim();
  const lvmohan_sort = String(lvmohan_req.query.lvmohan_sort || 'hot');

  const lvmohan_where = [];
  const lvmohan_params = [];

  if (lvmohan_category) {
    lvmohan_where.push('s.lvmohan_category = ?');
    lvmohan_params.push(lvmohan_category);
  }
  if (lvmohan_keyword) {
    lvmohan_where.push('(s.lvmohan_name LIKE ? OR a.lvmohan_name LIKE ?)');
    lvmohan_params.push('%' + lvmohan_keyword + '%', '%' + lvmohan_keyword + '%');
  }

  const lvmohan_where_sql = lvmohan_where.length ? ' WHERE ' + lvmohan_where.join(' AND ') : '';
  const lvmohan_order_sql =
    lvmohan_sort === 'new' ? 's.lvmohan_created_at DESC' :
    lvmohan_sort === 'like' ? 's.lvmohan_like_count DESC' :
    's.lvmohan_play_count DESC';

  const [lvmohan_count] = await lvmohan_pool.query(
    'SELECT COUNT(*) AS lvmohan_total ' + lvmohan_JOIN_SQL + lvmohan_where_sql,
    lvmohan_params
  );

  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT ' + lvmohan_SELECT_SQL + lvmohan_JOIN_SQL + lvmohan_where_sql +
      ' ORDER BY ' + lvmohan_order_sql + ' LIMIT ? OFFSET ?',
    lvmohan_params.concat([lvmohan_page_size, (lvmohan_page - 1) * lvmohan_page_size])
  );

  lvmohan_ok(lvmohan_res, '获取歌曲列表成功', {
    lvmohan_list: lvmohan_rows,
    lvmohan_total: lvmohan_count[0].lvmohan_total,
    lvmohan_page: lvmohan_page,
    lvmohan_page_size: lvmohan_page_size,
    lvmohan_total_page: Math.ceil(lvmohan_count[0].lvmohan_total / lvmohan_page_size)
  });
}

// 歌曲详情（按 id 加载）
async function lvmohan_detail(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT ' + lvmohan_SELECT_SQL + ', s.lvmohan_lyric ' + lvmohan_JOIN_SQL + ' WHERE s.lvmohan_id = ? LIMIT 1',
    [lvmohan_req.params.lvmohan_id]
  );

  if (!lvmohan_rows.length) {
    return lvmohan_fail(lvmohan_res, '歌曲不存在', 404);
  }

  const lvmohan_song = lvmohan_rows[0];

  const [lvmohan_comment_count] = await lvmohan_pool.query(
    'SELECT COUNT(*) AS lvmohan_count FROM lvmohan_comment WHERE lvmohan_song_id = ? AND lvmohan_status = 1',
    [lvmohan_req.params.lvmohan_id]
  );
  lvmohan_song.lvmohan_comment_count = lvmohan_comment_count[0].lvmohan_count;

  // 已登录时返回点赞状态与是否已收藏
  lvmohan_song.lvmohan_is_liked = false;
  if (lvmohan_req.lvmohan_user) {
    const [lvmohan_action] = await lvmohan_pool.query(
      `SELECT lvmohan_id FROM lvmohan_user_action
       WHERE lvmohan_user_id = ? AND lvmohan_target_type = 'song' AND lvmohan_target_id = ? AND lvmohan_action_type = 'like' LIMIT 1`,
      [lvmohan_req.lvmohan_user.lvmohan_id, lvmohan_req.params.lvmohan_id]
    );
    lvmohan_song.lvmohan_is_liked = lvmohan_action.length > 0;
  }

  lvmohan_ok(lvmohan_res, '获取歌曲详情成功', lvmohan_song);
}

// 热门歌曲
async function lvmohan_hot(lvmohan_req, lvmohan_res) {
  const lvmohan_limit = Math.min(20, Math.max(1, parseInt(lvmohan_req.query.lvmohan_limit, 10) || 6));
  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT ' + lvmohan_SELECT_SQL + lvmohan_JOIN_SQL + ' ORDER BY s.lvmohan_play_count DESC LIMIT ?',
    [lvmohan_limit]
  );
  lvmohan_ok(lvmohan_res, '获取热门歌曲成功', { lvmohan_list: lvmohan_rows });
}

// 歌曲搜索
async function lvmohan_search(lvmohan_req, lvmohan_res) {
  const lvmohan_keyword = String(lvmohan_req.query.lvmohan_keyword || '').trim();
  if (!lvmohan_keyword) {
    return lvmohan_ok(lvmohan_res, '搜索完成', { lvmohan_list: [] });
  }

  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT ' + lvmohan_SELECT_SQL + lvmohan_JOIN_SQL +
      ' WHERE s.lvmohan_name LIKE ? OR a.lvmohan_name LIKE ? OR s.lvmohan_category LIKE ?' +
      ' ORDER BY s.lvmohan_play_count DESC LIMIT 30',
    ['%' + lvmohan_keyword + '%', '%' + lvmohan_keyword + '%', '%' + lvmohan_keyword + '%']
  );

  lvmohan_ok(lvmohan_res, '搜索完成', { lvmohan_list: lvmohan_rows });
}

// 歌曲分类聚合（供列表页筛选）
async function lvmohan_categories(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT lvmohan_category AS lvmohan_name, COUNT(*) AS lvmohan_count FROM lvmohan_song GROUP BY lvmohan_category ORDER BY lvmohan_count DESC'
  );
  lvmohan_ok(lvmohan_res, '获取分类成功', { lvmohan_list: lvmohan_rows });
}

module.exports = {
  lvmohan_list,
  lvmohan_detail,
  lvmohan_hot,
  lvmohan_search,
  lvmohan_categories
};
