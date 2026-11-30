/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：JWT 鉴权中间件（普通用户与后台管理员）
 */

const path = require('path');
const jwt = require('jsonwebtoken');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const lvmohan_JWT_SECRET = process.env.JWT_SECRET || 'lvmohan_jwt_secret_2026';
const lvmohan_JWT_EXPIRES = '7d';

/**
 * 生成 token
 * @param {Object} lvmohan_payload 载荷（含 lvmohan_id、lvmohan_username、lvmohan_type）
 * @returns {string} token
 */
function lvmohan_signToken(lvmohan_payload) {
  return jwt.sign(lvmohan_payload, lvmohan_JWT_SECRET, { expiresIn: lvmohan_JWT_EXPIRES });
}

/**
 * 从请求中取出 token
 * @param {Object} lvmohan_req express 请求对象
 * @returns {string} token 字符串
 */
function lvmohan_getToken(lvmohan_req) {
  const lvmohan_header = lvmohan_req.headers.authorization || '';
  if (lvmohan_header.indexOf('Bearer ') === 0) {
    return lvmohan_header.slice(7).trim();
  }
  return String(lvmohan_req.headers['x-lvmohan-token'] || lvmohan_req.query.lvmohan_token || '').trim();
}

/**
 * 校验 token 并返回载荷，失败返回 null
 */
function lvmohan_verify(lvmohan_req) {
  const lvmohan_token = lvmohan_getToken(lvmohan_req);
  if (!lvmohan_token) {
    return null;
  }
  try {
    return jwt.verify(lvmohan_token, lvmohan_JWT_SECRET);
  } catch (lvmohan_err) {
    return null;
  }
}

// 普通用户鉴权：未登录直接拦截
function lvmohan_userAuth(lvmohan_req, lvmohan_res, lvmohan_next) {
  const lvmohan_payload = lvmohan_verify(lvmohan_req);
  if (!lvmohan_payload || lvmohan_payload.lvmohan_type !== 'user') {
    return lvmohan_res.status(401).json({ code: 401, msg: '请先登录后再操作', data: null });
  }
  lvmohan_req.lvmohan_user = lvmohan_payload;
  lvmohan_next();
}

// 后台管理员鉴权：未登录访问管理接口一律拦截
function lvmohan_adminAuth(lvmohan_req, lvmohan_res, lvmohan_next) {
  const lvmohan_payload = lvmohan_verify(lvmohan_req);
  if (!lvmohan_payload || lvmohan_payload.lvmohan_type !== 'admin') {
    return lvmohan_res.status(401).json({ code: 401, msg: '管理员未登录或登录已过期', data: null });
  }
  lvmohan_req.lvmohan_admin = lvmohan_payload;
  lvmohan_next();
}

// 可选鉴权：登录则带用户信息，未登录也放行
function lvmohan_optionalAuth(lvmohan_req, lvmohan_res, lvmohan_next) {
  const lvmohan_payload = lvmohan_verify(lvmohan_req);
  lvmohan_req.lvmohan_user = lvmohan_payload && lvmohan_payload.lvmohan_type === 'user' ? lvmohan_payload : null;
  lvmohan_next();
}

module.exports = {
  lvmohan_signToken,
  lvmohan_userAuth,
  lvmohan_adminAuth,
  lvmohan_optionalAuth
};
