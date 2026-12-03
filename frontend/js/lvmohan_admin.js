/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台公共脚本（管理员登录态、接口封装与 401 拦截、侧边栏渲染、分页、弹窗、轻提示）
 */

(function () {
  var lvmohan_BASE = 'http://localhost:9119/api/lvmohan/admin';
  var lvmohan_TOKEN_KEY = 'lvmohan_admin_token';
  var lvmohan_USER_KEY = 'lvmohan_admin_user';

  var lvmohan_NAV = [
    { lvmohan_key: 'index', lvmohan_href: 'index.html', lvmohan_icon: 'chart', lvmohan_text: '数据看板' },
    { lvmohan_key: 'songs', lvmohan_href: 'songs.html', lvmohan_icon: 'note', lvmohan_text: '歌曲管理' },
    { lvmohan_key: 'playlists', lvmohan_href: 'playlists.html', lvmohan_icon: 'playlist', lvmohan_text: '歌单管理' },
    { lvmohan_key: 'users', lvmohan_href: 'users.html', lvmohan_icon: 'mine', lvmohan_text: '用户管理' },
    { lvmohan_key: 'comments', lvmohan_href: 'comments.html', lvmohan_icon: 'comment', lvmohan_text: '评论管理' }
  ];

  function lvmohan_getToken() {
    return localStorage.getItem(lvmohan_TOKEN_KEY) || '';
  }

  function lvmohan_getUser() {
    try {
      return JSON.parse(localStorage.getItem(lvmohan_USER_KEY) || 'null');
    } catch (lvmohan_err) {
      return null;
    }
  }

  function lvmohan_setLogin(lvmohan_token, lvmohan_admin) {
    localStorage.setItem(lvmohan_TOKEN_KEY, lvmohan_token || '');
    if (lvmohan_admin) localStorage.setItem(lvmohan_USER_KEY, JSON.stringify(lvmohan_admin));
  }

  function lvmohan_logout() {
    localStorage.removeItem(lvmohan_TOKEN_KEY);
    localStorage.removeItem(lvmohan_USER_KEY);
  }

  function lvmohan_toLogin() {
    location.href = 'login.html';
  }

  function lvmohan_requireLogin() {
    if (!lvmohan_getToken()) {
      lvmohan_toLogin();
      return false;
    }
    return true;
  }

  function lvmohan_api(lvmohan_path, lvmohan_options) {
    var lvmohan_opts = lvmohan_options || {};
    var lvmohan_headers = { 'Content-Type': 'application/json' };
    var lvmohan_token = lvmohan_getToken();
    if (lvmohan_token) lvmohan_headers.Authorization = 'Bearer ' + lvmohan_token;

    var lvmohan_config = { method: lvmohan_opts.method || 'GET', headers: lvmohan_headers };
    if (lvmohan_opts.body !== undefined) lvmohan_config.body = JSON.stringify(lvmohan_opts.body);

    return fetch(lvmohan_BASE + lvmohan_path, lvmohan_config)
      .then(function (lvmohan_res) {
        if (lvmohan_res.status === 401) {
          lvmohan_logout();
          lvmohan_toast('管理员登录已过期，请重新登录');
          setTimeout(lvmohan_toLogin, 700);
          throw { code: 401, msg: '未登录' };
        }
        return lvmohan_res.json();
      })
      .then(function (lvmohan_json) {
        console.log('[lvmohan][admin]', lvmohan_path, lvmohan_json);
        if (lvmohan_json.code === 0) return lvmohan_json.data;
        throw lvmohan_json;
      });
  }

  function lvmohan_escape(lvmohan_text) {
    return String(lvmohan_text === undefined || lvmohan_text === null ? '' : lvmohan_text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function lvmohan_formatCount(lvmohan_num) {
    var lvmohan_n = Number(lvmohan_num) || 0;
    if (lvmohan_n >= 100000000) return (lvmohan_n / 100000000).toFixed(1) + '亿';
    if (lvmohan_n >= 10000) return (lvmohan_n / 10000).toFixed(1) + '万';
    return String(lvmohan_n);
  }

  function lvmohan_formatTime(lvmohan_value) {
    if (!lvmohan_value) return '—';
    return String(lvmohan_value).slice(0, 16).replace('T', ' ');
  }

  function lvmohan_icons(lvmohan_root) {
    if (window.lvmohan_renderIcons) window.lvmohan_renderIcons(lvmohan_root || document);
  }

  var lvmohan_toastTimer = null;
  function lvmohan_toast(lvmohan_text) {
    var lvmohan_node = document.querySelector('.lvmohan_admin__toast');
    if (!lvmohan_node) {
      lvmohan_node = document.createElement('div');
      lvmohan_node.className = 'lvmohan_admin__toast';
      document.body.appendChild(lvmohan_node);
    }
    lvmohan_node.textContent = lvmohan_text;
    lvmohan_node.classList.add('lvmohan_admin__toast--show');
    clearTimeout(lvmohan_toastTimer);
    lvmohan_toastTimer = setTimeout(function () {
      lvmohan_node.classList.remove('lvmohan_admin__toast--show');
    }, 1900);
  }

  function lvmohan_renderSide(lvmohan_active) {
    var lvmohan_node = document.querySelector('[data-lvmohan-admin-nav]');
    if (lvmohan_node) {
      lvmohan_node.innerHTML = lvmohan_NAV.map(function (lvmohan_item) {
        return (
          '<a class="lvmohan_admin__nav-item' +
          (lvmohan_item.lvmohan_key === lvmohan_active ? ' lvmohan_admin__nav-item--active' : '') +
          '" href="' + lvmohan_item.lvmohan_href + '">' +
          '<span data-lvmohan-icon="' + lvmohan_item.lvmohan_icon + '"></span>' +
          '<span>' + lvmohan_item.lvmohan_text + '</span></a>'
        );
      }).join('');
      lvmohan_icons(lvmohan_node);
    }

    var lvmohan_user = lvmohan_getUser();
    var lvmohan_userNode = document.querySelector('[data-lvmohan-admin-user]');
    if (lvmohan_userNode && lvmohan_user) {
      lvmohan_userNode.innerHTML =
        '<img src="' + (lvmohan_user.lvmohan_avatar || '../images/avatars/lvmohan_avatar_01.jpg') + '" alt="">' +
        '<span>' + lvmohan_escape(lvmohan_user.lvmohan_nickname || lvmohan_user.lvmohan_username) + '</span>';
    }

    var lvmohan_logoutBtn = document.querySelector('[data-lvmohan-admin-logout]');
    if (lvmohan_logoutBtn) {
      lvmohan_logoutBtn.addEventListener('click', function () {
        lvmohan_logout();
        lvmohan_toLogin();
      });
    }
  }

  /**
   * 渲染分页
   * @param {Element} lvmohan_container 容器
   * @param {Object} lvmohan_pageInfo { page, totalPage, total }
   * @param {Function} lvmohan_onGo 点击页码回调
   */
  function lvmohan_renderPager(lvmohan_container, lvmohan_pageInfo, lvmohan_onGo) {
    var lvmohan_page = lvmohan_pageInfo.page || 1;
    var lvmohan_totalPage = Math.max(1, lvmohan_pageInfo.totalPage || 1);
    var lvmohan_html =
      '<span class="lvmohan_admin__pager-total">共 ' + (lvmohan_pageInfo.total || 0) + ' 条 / ' + lvmohan_totalPage + ' 页</span>' +
      '<button data-lvmohan-go="' + (lvmohan_page - 1) + '"' + (lvmohan_page <= 1 ? ' disabled' : '') + '>上一页</button>';

    var lvmohan_start = Math.max(1, lvmohan_page - 2);
    var lvmohan_end = Math.min(lvmohan_totalPage, lvmohan_start + 4);
    for (var lvmohan_i = lvmohan_start; lvmohan_i <= lvmohan_end; lvmohan_i++) {
      lvmohan_html +=
        '<button data-lvmohan-go="' + lvmohan_i + '"' +
        (lvmohan_i === lvmohan_page ? ' class="lvmohan_admin__pager--active"' : '') + '>' + lvmohan_i + '</button>';
    }

    lvmohan_html +=
      '<button data-lvmohan-go="' + (lvmohan_page + 1) + '"' +
      (lvmohan_page >= lvmohan_totalPage ? ' disabled' : '') + '>下一页</button>';

    lvmohan_container.innerHTML = lvmohan_html;
    lvmohan_container.onclick = function (lvmohan_event) {
      var lvmohan_btn = lvmohan_event.target.closest('[data-lvmohan-go]');
      if (!lvmohan_btn) return;
      var lvmohan_go = Number(lvmohan_btn.getAttribute('data-lvmohan-go'));
      if (lvmohan_go < 1 || lvmohan_go > lvmohan_totalPage || lvmohan_go === lvmohan_page) return;
      lvmohan_onGo(lvmohan_go);
    };
  }

  function lvmohan_openModal(lvmohan_id) {
    var lvmohan_node = document.getElementById(lvmohan_id);
    if (lvmohan_node) lvmohan_node.classList.add('lvmohan_admin__mask--show');
  }

  function lvmohan_closeModal(lvmohan_id) {
    var lvmohan_node = document.getElementById(lvmohan_id);
    if (lvmohan_node) lvmohan_node.classList.remove('lvmohan_admin__mask--show');
  }

  function lvmohan_bindModalMask() {
    Array.prototype.forEach.call(document.querySelectorAll('.lvmohan_admin__mask'), function (lvmohan_mask) {
      lvmohan_mask.addEventListener('click', function (lvmohan_event) {
        if (lvmohan_event.target === lvmohan_mask) lvmohan_mask.classList.remove('lvmohan_admin__mask--show');
        var lvmohan_close = lvmohan_event.target.closest('[data-lvmohan-close]');
        if (lvmohan_close) lvmohan_closeModal(lvmohan_close.getAttribute('data-lvmohan-close'));
      });
    });
  }

  window.lvmohan_admin = {
    api: lvmohan_api,
    getToken: lvmohan_getToken,
    getUser: lvmohan_getUser,
    setLogin: lvmohan_setLogin,
    logout: lvmohan_logout,
    requireLogin: lvmohan_requireLogin,
    escape: lvmohan_escape,
    formatCount: lvmohan_formatCount,
    formatTime: lvmohan_formatTime,
    icons: lvmohan_icons,
    toast: lvmohan_toast,
    renderSide: lvmohan_renderSide,
    renderPager: lvmohan_renderPager,
    openModal: lvmohan_openModal,
    closeModal: lvmohan_closeModal,
    bindModalMask: lvmohan_bindModalMask
  };

  document.addEventListener('DOMContentLoaded', function () {
    lvmohan_bindModalMask();
    lvmohan_icons(document);
  });
})();
