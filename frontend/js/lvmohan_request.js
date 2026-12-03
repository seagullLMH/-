/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：接口请求统一封装（自动携带 token、统一解析 {code,msg,data}、统一 401 拦截）
 */

(function () {
  var lvmohan_BASE = 'http://localhost:9119/api/lvmohan';
  var lvmohan_TOKEN_KEY = 'lvmohan_token';
  var lvmohan_USER_KEY = 'lvmohan_user';

  function lvmohan_getToken() {
    return localStorage.getItem(lvmohan_TOKEN_KEY) || '';
  }

  function lvmohan_setLogin(lvmohan_token, lvmohan_user) {
    localStorage.setItem(lvmohan_TOKEN_KEY, lvmohan_token || '');
    if (lvmohan_user) {
      localStorage.setItem(lvmohan_USER_KEY, JSON.stringify(lvmohan_user));
    }
  }

  function lvmohan_getUser() {
    try {
      return JSON.parse(localStorage.getItem(lvmohan_USER_KEY) || 'null');
    } catch (lvmohan_err) {
      return null;
    }
  }

  function lvmohan_clearLogin() {
    localStorage.removeItem(lvmohan_TOKEN_KEY);
    localStorage.removeItem(lvmohan_USER_KEY);
  }

  function lvmohan_isLogin() {
    return Boolean(lvmohan_getToken());
  }

  /**
   * 发起接口请求
   * @param {String} lvmohan_path 接口路径，如 /songs?lvmohan_page=1
   * @param {Object} lvmohan_options { method, body, auth }
   * @returns {Promise<Object>} data 字段
   */
  function lvmohan_request(lvmohan_path, lvmohan_options) {
    var lvmohan_opts = lvmohan_options || {};
    var lvmohan_method = lvmohan_opts.method || 'GET';
    var lvmohan_headers = { 'Content-Type': 'application/json' };
    var lvmohan_token = lvmohan_getToken();

    if (lvmohan_token) {
      lvmohan_headers.Authorization = 'Bearer ' + lvmohan_token;
    }

    var lvmohan_config = {
      method: lvmohan_method,
      headers: lvmohan_headers
    };
    if (lvmohan_opts.body !== undefined) {
      lvmohan_config.body = JSON.stringify(lvmohan_opts.body);
    }

    var lvmohan_url = lvmohan_BASE + lvmohan_path;
    console.log('[lvmohan][request]', lvmohan_method, lvmohan_url);

    return fetch(lvmohan_url, lvmohan_config)
      .then(function (lvmohan_res) {
        return lvmohan_res.json().catch(function () {
          throw { code: lvmohan_res.status, msg: '接口返回格式异常' };
        });
      })
      .then(function (lvmohan_json) {
        console.log('[lvmohan][response]', lvmohan_path, lvmohan_json);
        if (lvmohan_json.code === 0) {
          return lvmohan_json.data;
        }
        if (lvmohan_json.code === 401) {
          lvmohan_clearLogin();
          if (window.lvmohan_ui && window.lvmohan_ui.toast) {
            window.lvmohan_ui.toast(lvmohan_json.msg || '请先登录');
          }
          var lvmohan_back = encodeURIComponent(location.pathname.split('/').pop() + location.search);
          setTimeout(function () {
            location.href = 'login.html?lvmohan_redirect=' + lvmohan_back;
          }, 800);
        }
        console.error('[lvmohan][error]', lvmohan_path, lvmohan_json);
        throw lvmohan_json;
      })
      .catch(function (lvmohan_err) {
        if (!lvmohan_err || !lvmohan_err.msg) {
          console.error('[lvmohan][network]', lvmohan_path, lvmohan_err);
          throw { code: -1, msg: '网络异常，请确认后端服务（9119 端口）已启动' };
        }
        throw lvmohan_err;
      });
  }

  window.lvmohan_api = {
    base: lvmohan_BASE,
    request: lvmohan_request,
    getToken: lvmohan_getToken,
    setLogin: lvmohan_setLogin,
    getUser: lvmohan_getUser,
    clearLogin: lvmohan_clearLogin,
    isLogin: lvmohan_isLogin
  };
})();
