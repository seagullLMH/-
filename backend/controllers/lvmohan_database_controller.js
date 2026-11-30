/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库相关接口控制器（统一返回 { code, msg, data }）
 */

const { lvmohan_dbConfig, lvmohan_testConnection } = require('../config/lvmohan_db');

/**
 * GET /api/lvmohan/database/config
 * 返回数据库默认连接信息（不含密码），用于前端页面预填充
 */
function lvmohan_getDatabaseConfig(req, res) {
  res.json({
    code: 0,
    msg: '获取数据库默认配置成功',
    data: {
      lvmohan_host: lvmohan_dbConfig.host,
      lvmohan_port: lvmohan_dbConfig.port,
      lvmohan_user: lvmohan_dbConfig.user,
      lvmohan_database: lvmohan_dbConfig.database
    }
  });
}

/**
 * POST /api/lvmohan/database/test
 * 使用前端提交的用户名、密码测试数据库连接
 */
async function lvmohan_testDatabase(req, res) {
  const lvmohan_body = req.body || {};
  const lvmohan_user = String(lvmohan_body.lvmohan_user || '').trim();
  const lvmohan_password =
    typeof lvmohan_body.lvmohan_password === 'string' ? lvmohan_body.lvmohan_password : '';
  const lvmohan_host = String(lvmohan_body.lvmohan_host || lvmohan_dbConfig.host).trim();
  const lvmohan_database = String(lvmohan_body.lvmohan_database || lvmohan_dbConfig.database).trim();

  if (!lvmohan_user) {
    return res.json({ code: 1, msg: '用户名不能为空', data: null });
  }

  try {
    const lvmohan_info = await lvmohan_testConnection({
      host: lvmohan_host,
      user: lvmohan_user,
      password: lvmohan_password,
      database: lvmohan_database
    });

    const lvmohan_msg = lvmohan_info.lvmohan_database
      ? `数据库连接成功，当前数据库：${lvmohan_info.lvmohan_database}`
      : '数据库连接成功，但未指定数据库';

    res.json({
      code: 0,
      msg: lvmohan_msg,
      data: {
        lvmohan_host: lvmohan_host,
        lvmohan_user: lvmohan_user,
        lvmohan_database: lvmohan_info.lvmohan_database,
        lvmohan_version: lvmohan_info.lvmohan_version,
        lvmohan_table_count: lvmohan_info.lvmohan_table_count
      }
    });
  } catch (lvmohan_err) {
    console.error('[lvmohan] 数据库连接失败：', lvmohan_err.message);
    res.json({
      code: 1,
      msg: '数据库连接失败：' + lvmohan_err.message,
      data: null
    });
  }
}

module.exports = {
  lvmohan_getDatabaseConfig,
  lvmohan_testDatabase
};
