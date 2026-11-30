/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接配置（凭据统一从 .env 读取，不硬编码在代码中）
 */

const path = require('path');
const mysql = require('mysql2/promise');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// 基础连接配置
const lvmohan_dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || '',
  charset: 'utf8mb4',
  // MySQL 8/9 的 caching_sha2_password 认证需要允许获取服务端公钥
  allowPublicKeyRetrieval: true
};

/**
 * 创建数据库连接
 * @param {Object} lvmohan_override 需要覆盖的连接参数（如测试页面传入的用户名、密码）
 * @returns {Promise<Object>} mysql2 连接对象
 */
function lvmohan_getConnection(lvmohan_override) {
  const lvmohan_options = Object.assign({}, lvmohan_dbConfig, lvmohan_override || {});

  // 未指定数据库时连接 MySQL 实例本身，避免因库不存在而连接失败
  if (!lvmohan_options.database) {
    delete lvmohan_options.database;
  }

  return mysql.createConnection(lvmohan_options);
}

// 业务查询统一走连接池
const lvmohan_pool = mysql.createPool(
  Object.assign({}, lvmohan_dbConfig, { waitForConnections: true, connectionLimit: 10, queueLimit: 0 })
);

/**
 * 测试数据库连接并返回服务器信息
 * @param {Object} lvmohan_override 需要覆盖的连接参数
 * @returns {Promise<Object>} 数据库信息
 */
async function lvmohan_testConnection(lvmohan_override) {
  const lvmohan_connection = await lvmohan_getConnection(lvmohan_override);

  try {
    const [lvmohan_rows] = await lvmohan_connection.query(
      'SELECT VERSION() AS lvmohan_version, DATABASE() AS lvmohan_database'
    );
    const lvmohan_info = lvmohan_rows[0];

    let lvmohan_table_count = 0;
    if (lvmohan_info.lvmohan_database) {
      const [lvmohan_tables] = await lvmohan_connection.query(
        'SELECT COUNT(*) AS lvmohan_table_count FROM information_schema.tables WHERE table_schema = ?',
        [lvmohan_info.lvmohan_database]
      );
      lvmohan_table_count = Number(lvmohan_tables[0].lvmohan_table_count);
    }

    return {
      lvmohan_version: lvmohan_info.lvmohan_version,
      lvmohan_database: lvmohan_info.lvmohan_database,
      lvmohan_table_count: lvmohan_table_count
    };
  } finally {
    await lvmohan_connection.end();
  }
}

module.exports = {
  lvmohan_dbConfig,
  lvmohan_pool,
  lvmohan_getConnection,
  lvmohan_testConnection
};
