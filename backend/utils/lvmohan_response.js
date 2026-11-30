/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：统一 JSON 响应工具
 */

function lvmohan_ok(res, lvmohan_msg, lvmohan_data) {
  res.json({
    code: 0,
    msg: lvmohan_msg || '操作成功',
    data: lvmohan_data === undefined ? null : lvmohan_data
  });
}

function lvmohan_fail(res, lvmohan_msg, lvmohan_code) {
  res.json({
    code: lvmohan_code || 1,
    msg: lvmohan_msg || '操作失败',
    data: null
  });
}

module.exports = {
  lvmohan_ok,
  lvmohan_fail
};
