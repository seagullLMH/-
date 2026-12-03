/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：公共 UI 组件（状态栏时钟、底部 Tab、歌曲行、toast、格式化与工具函数）
 */

(function () {
  /* ===== 工具函数 ===== */
  function lvmohan_qs(lvmohan_name) {
    var lvmohan_params = new URLSearchParams(location.search);
    return lvmohan_params.get(lvmohan_name) || '';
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
    if (lvmohan_n >= 10000) return Math.floor(lvmohan_n / 10000) + '万';
    return String(lvmohan_n);
  }

  function lvmohan_formatDuration(lvmohan_seconds) {
    var lvmohan_s = Math.max(0, Math.round(Number(lvmohan_seconds) || 0));
    var lvmohan_m = Math.floor(lvmohan_s / 60);
    var lvmohan_rest = lvmohan_s % 60;
    return lvmohan_m + ':' + (lvmohan_rest < 10 ? '0' : '') + lvmohan_rest;
  }

  function lvmohan_formatTime(lvmohan_time) {
    var lvmohan_date = lvmohan_time ? new Date(lvmohan_time) : new Date();
    var lvmohan_pad = function (lvmohan_v) {
      return lvmohan_v < 10 ? '0' + lvmohan_v : String(lvmohan_v);
    };
    return lvmohan_pad(lvmohan_date.getHours()) + ':' + lvmohan_pad(lvmohan_date.getMinutes());
  }

  function lvmohan_debounce(lvmohan_fn, lvmohan_delay) {
    var lvmohan_timer = null;
    return function () {
      var lvmohan_args = arguments;
      var lvmohan_self = this;
      clearTimeout(lvmohan_timer);
      lvmohan_timer = setTimeout(function () {
        lvmohan_fn.apply(lvmohan_self, lvmohan_args);
      }, lvmohan_delay || 300);
    };
  }

  /* ===== Toast ===== */
  var lvmohan_toastTimer = null;
  function lvmohan_toast(lvmohan_text) {
    var lvmohan_el = document.querySelector('.lvmohan_toast');
    if (!lvmohan_el) {
      lvmohan_el = document.createElement('div');
      lvmohan_el.className = 'lvmohan_toast';
      document.body.appendChild(lvmohan_el);
    }
    lvmohan_el.textContent = lvmohan_text;
    lvmohan_el.classList.add('lvmohan_toast--show');
    clearTimeout(lvmohan_toastTimer);
    lvmohan_toastTimer = setTimeout(function () {
      lvmohan_el.classList.remove('lvmohan_toast--show');
    }, 1800);
  }

  /* ===== 状态栏时钟 ===== */
  function lvmohan_startClock() {
    var lvmohan_nodes = document.querySelectorAll('[data-lvmohan-clock]');
    if (!lvmohan_nodes.length) return;
    var lvmohan_tick = function () {
      Array.prototype.forEach.call(lvmohan_nodes, function (lvmohan_node) {
        lvmohan_node.textContent = lvmohan_formatTime();
      });
    };
    lvmohan_tick();
    setInterval(lvmohan_tick, 20000);
  }

  /* ===== 底部 Tab ===== */
  var lvmohan_TABS = [
    { key: 'index', href: 'index.html', icon: 'home', text: '发现' },
    { key: 'playlist', href: 'playlist.html', icon: 'playlist', text: '歌单' },
    { key: 'rank', href: 'rank.html', icon: 'rank', text: '排行' },
    { key: 'ai', href: 'ai.html', icon: 'robot', text: 'AI' },
    { key: 'profile', href: 'profile.html', icon: 'mine', text: '我的' }
  ];

  function lvmohan_renderTabbar(lvmohan_active) {
    var lvmohan_node = document.querySelector('[data-lvmohan-tabbar]');
    if (!lvmohan_node) return;
    var lvmohan_html = lvmohan_TABS.map(function (lvmohan_tab) {
      var lvmohan_cls = 'lvmohan_tabbar__item' + (lvmohan_tab.key === lvmohan_active ? ' lvmohan_tabbar__item--active' : '');
      return (
        '<a class="' + lvmohan_cls + '" href="' + lvmohan_tab.href + '">' +
        '<span data-lvmohan-icon="' + lvmohan_tab.icon + '"></span>' +
        '<span>' + lvmohan_tab.text + '</span>' +
        '</a>'
      );
    }).join('');
    lvmohan_node.innerHTML = lvmohan_html;
    node_icons(lvmohan_node);
  }

  function node_icons(lvmohan_root) {
    if (window.lvmohan_renderIcons) {
      window.lvmohan_renderIcons(lvmohan_root);
    }
  }

  /* ===== 歌曲行 ===== */
  function lvmohan_songRowHTML(lvmohan_song, lvmohan_index) {
    var lvmohan_img = lvmohan_song.lvmohan_cover || lvmohan_song.cover || '';
    var lvmohan_name = lvmohan_song.lvmohan_name || lvmohan_song.name || '';
    var lvmohan_artist = lvmohan_song.lvmohan_artist_name || lvmohan_song.artistName || '';
    var lvmohan_id = lvmohan_song.lvmohan_id || lvmohan_song.id || 0;
    return (
      '<a class="lvmohan_songrow" href="song-detail.html?id=' + lvmohan_id + '" data-lvmohan-songrow="' + lvmohan_id + '">' +
      '<span class="lvmohan_songrow__index">' + (lvmohan_index || '') + '</span>' +
      (lvmohan_img ? '<img class="lvmohan_songrow__cover" src="' + lvmohan_img + '" alt="">' : '') +
      '<span class="lvmohan_songrow__main">' +
      '<span class="lvmohan_songrow__name">' + lvmohan_escape(lvmohan_name) + '</span>' +
      '<span class="lvmohan_songrow__meta">' + lvmohan_escape(lvmohan_artist) + '</span>' +
      '</span>' +
      '<span class="lvmohan_songrow__op"><span data-lvmohan-icon="play"></span></span>' +
      '</a>'
    );
  }

  /* ===== 空态 ===== */
  function lvmohan_emptyHTML(lvmohan_text, lvmohan_icon) {
    return (
      '<div class="lvmohan_empty">' +
      '<span data-lvmohan-icon="' + (lvmohan_icon || 'info') + '"></span>' +
      '<span>' + lvmohan_escape(lvmohan_text) + '</span>' +
      '</div>'
    );
  }

  /* ===== 骨架屏 ===== */
  function lvmohan_skeletonHTML(lvmohan_count) {
    var lvmohan_html = '';
    for (var lvmohan_i = 0; lvmohan_i < (lvmohan_count || 6); lvmohan_i++) {
      lvmohan_html +=
        '<div>' +
        '<div class="lvmohan_skeleton lvmohan_skeleton--cover"></div>' +
        '<div class="lvmohan_skeleton lvmohan_skeleton--line"></div>' +
        '<div class="lvmohan_skeleton lvmohan_skeleton--line" style="width:60%"></div>' +
        '</div>';
    }
    return lvmohan_html;
  }

  /* ===== 顶部滚动监听 ===== */
  function lvmohan_watchScroll(lvmohan_main, lvmohan_topbar) {
    if (!lvmohan_main || !lvmohan_topbar) return;
    var lvmohan_onScroll = function () {
      var lvmohan_top = lvmohan_main.scrollTop;
      lvmohan_topbar.classList.toggle('lvmohan_topbar--scrolled', lvmohan_top > 8);
    };
    lvmohan_main.addEventListener('scroll', lvmohan_onScroll);
    lvmohan_onScroll();
  }

  document.addEventListener('DOMContentLoaded', function () {
    lvmohan_startClock();
  });

  window.lvmohan_ui = {
    qs: lvmohan_qs,
    escape: lvmohan_escape,
    formatCount: lvmohan_formatCount,
    formatDuration: lvmohan_formatDuration,
    formatTime: lvmohan_formatTime,
    debounce: lvmohan_debounce,
    toast: lvmohan_toast,
    renderTabbar: lvmohan_renderTabbar,
    renderIcons: node_icons,
    songRowHTML: lvmohan_songRowHTML,
    emptyHTML: lvmohan_emptyHTML,
    skeletonHTML: lvmohan_skeletonHTML,
    watchScroll: lvmohan_watchScroll
  };
})();
