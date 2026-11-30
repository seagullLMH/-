/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：异步控制器统一异常捕获包装
 */

function lvmohan_async(lvmohan_handler) {
  return function (lvmohan_req, lvmohan_res, lvmohan_next) {
    Promise.resolve(lvmohan_handler(lvmohan_req, lvmohan_res, lvmohan_next)).catch(lvmohan_next);
  };
}

module.exports = {
  lvmohan_async
};
