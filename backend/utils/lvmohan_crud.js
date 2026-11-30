/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：通用 CRUD 工厂，供后台管理 4 个实体（歌曲/歌单/用户/评论）复用
 */

const { lvmohan_pool } = require('../config/lvmohan_db');

/**
 * 从请求体中挑出允许写入的字段（防止越权修改其他字段）
 * @param {Object} lvmohan_body 请求体
 * @param {Array} lvmohan_fields 允许的字段名
 * @returns {Object} 过滤后的数据
 */
function lvmohan_pickFields(lvmohan_body, lvmohan_fields) {
  const lvmohan_data = {};
  lvmohan_fields.forEach(function (lvmohan_field) {
    if (Object.prototype.hasOwnProperty.call(lvmohan_body, lvmohan_field)) {
      lvmohan_data[lvmohan_field] = lvmohan_body[lvmohan_field];
    }
  });
  return lvmohan_data;
}

/**
 * 创建一组 CRUD 控制器方法
 * @param {Object} lvmohan_options 配置：表名、可写字段、搜索字段、联表查询、排序
 * @returns {Object} { lvmohan_list, lvmohan_detail, lvmohan_create, lvmohan_update, lvmohan_remove }
 */
function lvmohan_createCrud(lvmohan_options) {
  const lvmohan_table = lvmohan_options.lvmohan_table;
  const lvmohan_fields = lvmohan_options.lvmohan_fields || [];
  const lvmohan_search_fields = lvmohan_options.lvmohan_search_fields || [];
  const lvmohan_select = lvmohan_options.lvmohan_select || 't.*';
  const lvmohan_joins = lvmohan_options.lvmohan_joins || '';
  const lvmohan_order = lvmohan_options.lvmohan_order || 't.lvmohan_id DESC';

  // 列表（分页 + 关键词搜索）
  async function lvmohan_list(lvmohan_req, lvmohan_res) {
    let lvmohan_page = parseInt(lvmohan_req.query.lvmohan_page, 10) || 1;
    let lvmohan_page_size = parseInt(lvmohan_req.query.lvmohan_page_size, 10) || 10;
    if (lvmohan_page < 1) {
      lvmohan_page = 1;
    }
    if (lvmohan_page_size < 1 || lvmohan_page_size > 100) {
      lvmohan_page_size = 10;
    }

    const lvmohan_keyword = String(lvmohan_req.query.lvmohan_keyword || '').trim();
    const lvmohan_where = [];
    const lvmohan_params = [];

    if (lvmohan_keyword && lvmohan_search_fields.length) {
      const lvmohan_likes = lvmohan_search_fields.map(function (lvmohan_field) {
        return 't.`' + lvmohan_field + '` LIKE ?';
      });
      lvmohan_where.push('(' + lvmohan_likes.join(' OR ') + ')');
      lvmohan_search_fields.forEach(function () {
        lvmohan_params.push('%' + lvmohan_keyword + '%');
      });
    }

    const lvmohan_where_sql = lvmohan_where.length ? ' WHERE ' + lvmohan_where.join(' AND ') : '';
    const lvmohan_offset = (lvmohan_page - 1) * lvmohan_page_size;

    const [lvmohan_count_rows] = await lvmohan_pool.query(
      'SELECT COUNT(*) AS lvmohan_total FROM `' + lvmohan_table + '` t ' + lvmohan_joins + lvmohan_where_sql,
      lvmohan_params
    );
    const [lvmohan_rows] = await lvmohan_pool.query(
      'SELECT ' + lvmohan_select + ' FROM `' + lvmohan_table + '` t ' + lvmohan_joins + lvmohan_where_sql +
        ' ORDER BY ' + lvmohan_order + ' LIMIT ? OFFSET ?',
      lvmohan_params.concat([lvmohan_page_size, lvmohan_offset])
    );

    const lvmohan_total = lvmohan_count_rows[0].lvmohan_total;

    lvmohan_res.json({
      code: 0,
      msg: '查询成功',
      data: {
        lvmohan_list: lvmohan_rows,
        lvmohan_total: lvmohan_total,
        lvmohan_page: lvmohan_page,
        lvmohan_page_size: lvmohan_page_size,
        lvmohan_total_page: Math.ceil(lvmohan_total / lvmohan_page_size)
      }
    });
  }

  // 详情
  async function lvmohan_detail(lvmohan_req, lvmohan_res) {
    const [lvmohan_rows] = await lvmohan_pool.query(
      'SELECT ' + lvmohan_select + ' FROM `' + lvmohan_table + '` t ' + lvmohan_joins + ' WHERE t.lvmohan_id = ? LIMIT 1',
      [lvmohan_req.params.lvmohan_id]
    );

    if (!lvmohan_rows.length) {
      return lvmohan_res.json({ code: 1, msg: '记录不存在', data: null });
    }

    lvmohan_res.json({ code: 0, msg: '查询成功', data: lvmohan_rows[0] });
  }

  // 新增
  async function lvmohan_create(lvmohan_req, lvmohan_res) {
    const lvmohan_data = lvmohan_pickFields(lvmohan_req.body || {}, lvmohan_fields);
    const lvmohan_keys = Object.keys(lvmohan_data);

    if (!lvmohan_keys.length) {
      return lvmohan_res.json({ code: 1, msg: '没有可提交的字段', data: null });
    }

    const lvmohan_sql =
      'INSERT INTO `' + lvmohan_table + '` (' +
      lvmohan_keys.map(function (lvmohan_key) { return '`' + lvmohan_key + '`'; }).join(', ') +
      ') VALUES (' + lvmohan_keys.map(function () { return '?'; }).join(', ') + ')';

    const [lvmohan_result] = await lvmohan_pool.query(
      lvmohan_sql,
      lvmohan_keys.map(function (lvmohan_key) { return lvmohan_data[lvmohan_key]; })
    );

    lvmohan_res.json({
      code: 0,
      msg: '新增成功',
      data: { lvmohan_id: lvmohan_result.insertId }
    });
  }

  // 修改
  async function lvmohan_update(lvmohan_req, lvmohan_res) {
    const lvmohan_data = lvmohan_pickFields(lvmohan_req.body || {}, lvmohan_fields);
    const lvmohan_keys = Object.keys(lvmohan_data);

    if (!lvmohan_keys.length) {
      return lvmohan_res.json({ code: 1, msg: '没有可修改的字段', data: null });
    }

    const lvmohan_sql =
      'UPDATE `' + lvmohan_table + '` SET ' +
      lvmohan_keys.map(function (lvmohan_key) { return '`' + lvmohan_key + '` = ?'; }).join(', ') +
      ' WHERE lvmohan_id = ?';

    const [lvmohan_result] = await lvmohan_pool.query(
      lvmohan_sql,
      lvmohan_keys.map(function (lvmohan_key) { return lvmohan_data[lvmohan_key]; }).concat([lvmohan_req.params.lvmohan_id])
    );

    if (!lvmohan_result.affectedRows) {
      return lvmohan_res.json({ code: 1, msg: '记录不存在或未发生变化', data: null });
    }

    lvmohan_res.json({ code: 0, msg: '修改成功', data: { lvmohan_id: Number(lvmohan_req.params.lvmohan_id) } });
  }

  // 删除
  async function lvmohan_remove(lvmohan_req, lvmohan_res) {
    const [lvmohan_result] = await lvmohan_pool.query(
      'DELETE FROM `' + lvmohan_table + '` WHERE lvmohan_id = ?',
      [lvmohan_req.params.lvmohan_id]
    );

    if (!lvmohan_result.affectedRows) {
      return lvmohan_res.json({ code: 1, msg: '记录不存在', data: null });
    }

    lvmohan_res.json({ code: 0, msg: '删除成功', data: null });
  }

  return {
    lvmohan_list,
    lvmohan_detail,
    lvmohan_create,
    lvmohan_update,
    lvmohan_remove
  };
}

module.exports = {
  lvmohan_createCrud,
  lvmohan_pickFields
};
