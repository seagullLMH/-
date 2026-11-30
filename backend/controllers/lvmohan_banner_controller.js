/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页轮播图接口
 */

const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok } = require('../utils/lvmohan_response');

// 获取上线中的轮播图
async function lvmohan_list(lvmohan_req, lvmohan_res) {
  const [lvmohan_rows] = await lvmohan_pool.query(
    'SELECT * FROM lvmohan_banner WHERE lvmohan_status = 1 ORDER BY lvmohan_sort ASC, lvmohan_id ASC'
  );
  lvmohan_ok(lvmohan_res, '获取轮播图成功', { lvmohan_list: lvmohan_rows });
}

module.exports = {
  lvmohan_list
};
