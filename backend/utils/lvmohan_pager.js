/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：分页参数解析工具
 */

const lvmohan_DEFAULT_PAGE_SIZE = 10;
const lvmohan_MAX_PAGE_SIZE = 100;

/**
 * 从请求中解析分页参数
 * @param {Object} lvmohan_req express 请求对象
 * @returns {Object} { lvmohan_page, lvmohan_page_size, lvmohan_offset }
 */
function lvmohan_parsePager(lvmohan_req) {
  let lvmohan_page = parseInt(lvmohan_req.query.lvmohan_page, 10);
  let lvmohan_page_size = parseInt(lvmohan_req.query.lvmohan_page_size, 10);

  if (!lvmohan_page || lvmohan_page < 1) {
    lvmohan_page = 1;
  }
  if (!lvmohan_page_size || lvmohan_page_size < 1) {
    lvmohan_page_size = lvmohan_DEFAULT_PAGE_SIZE;
  }
  if (lvmohan_page_size > lvmohan_MAX_PAGE_SIZE) {
    lvmohan_page_size = lvmohan_MAX_PAGE_SIZE;
  }

  return {
    lvmohan_page: lvmohan_page,
    lvmohan_page_size: lvmohan_page_size,
    lvmohan_offset: (lvmohan_page - 1) * lvmohan_page_size
  };
}

module.exports = {
  lvmohan_parsePager
};
