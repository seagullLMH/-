/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台歌曲管理（列表、详情、新增、修改、删除）
 */

const { lvmohan_createCrud } = require('../../utils/lvmohan_crud');

const lvmohan_song_crud = lvmohan_createCrud({
  lvmohan_table: 'lvmohan_song',
  lvmohan_fields: [
    'lvmohan_name', 'lvmohan_artist_id', 'lvmohan_album_id', 'lvmohan_cover',
    'lvmohan_audio_url', 'lvmohan_duration', 'lvmohan_lyric', 'lvmohan_category',
    'lvmohan_play_count', 'lvmohan_like_count'
  ],
  lvmohan_search_fields: ['lvmohan_name', 'lvmohan_category'],
  lvmohan_select: `t.*, a.lvmohan_name AS lvmohan_artist_name, al.lvmohan_name AS lvmohan_album_name`,
  lvmohan_joins: `LEFT JOIN lvmohan_artist a ON a.lvmohan_id = t.lvmohan_artist_id
                  LEFT JOIN lvmohan_album al ON al.lvmohan_id = t.lvmohan_album_id`,
  lvmohan_order: 't.lvmohan_id DESC'
});

module.exports = {
  lvmohan_list: lvmohan_song_crud.lvmohan_list,
  lvmohan_detail: lvmohan_song_crud.lvmohan_detail,
  lvmohan_create: lvmohan_song_crud.lvmohan_create,
  lvmohan_update: lvmohan_song_crud.lvmohan_update,
  lvmohan_remove: lvmohan_song_crud.lvmohan_remove
};
