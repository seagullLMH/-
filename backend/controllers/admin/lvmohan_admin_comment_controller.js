/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台评论管理（列表、详情、新增、修改、删除）
 */

const { lvmohan_createCrud } = require('../../utils/lvmohan_crud');

const lvmohan_comment_crud = lvmohan_createCrud({
  lvmohan_table: 'lvmohan_comment',
  lvmohan_fields: ['lvmohan_song_id', 'lvmohan_user_id', 'lvmohan_content', 'lvmohan_like_count', 'lvmohan_status'],
  lvmohan_search_fields: ['lvmohan_content'],
  lvmohan_select: `t.*, u.lvmohan_nickname, s.lvmohan_name AS lvmohan_song_name`,
  lvmohan_joins: `LEFT JOIN lvmohan_user u ON u.lvmohan_id = t.lvmohan_user_id
                  LEFT JOIN lvmohan_song s ON s.lvmohan_id = t.lvmohan_song_id`,
  lvmohan_order: 't.lvmohan_id DESC'
});

module.exports = {
  lvmohan_list: lvmohan_comment_crud.lvmohan_list,
  lvmohan_detail: lvmohan_comment_crud.lvmohan_detail,
  lvmohan_create: lvmohan_comment_crud.lvmohan_create,
  lvmohan_update: lvmohan_comment_crud.lvmohan_update,
  lvmohan_remove: lvmohan_comment_crud.lvmohan_remove
};
