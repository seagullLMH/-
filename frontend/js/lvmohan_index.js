/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页脚本：轮播图、推荐歌单、热歌榜、Canvas 声波动画、滚动监听
 */

(function () {
  var lvmohan_ui = window.lvmohan_ui;
  var lvmohan_api = window.lvmohan_api;
  var lvmohan_player = window.lvmohan_player;

  var lvmohan_bannerList = [];
  var lvmohan_bannerIndex = 0;
  var lvmohan_bannerTimer = null;
  var lvmohan_hotSongs = [];

  /* ===== 轮播图 ===== */
  function lvmohan_renderBanner() {
    var lvmohan_track = document.getElementById('lvmohan_banner_track');
    var lvmohan_dots = document.getElementById('lvmohan_banner_dots');
    if (!lvmohan_track) return;

    lvmohan_track.innerHTML = lvmohan_bannerList
      .map(function (lvmohan_item) {
        return (
          '<div class="lvmohan_banner__item" data-lvmohan-link="' + lvmohan_ui.escape(lvmohan_item.lvmohan_link) + '">' +
          '<img src="' + lvmohan_ui.escape(lvmohan_item.lvmohan_image) + '" alt="">' +
          '<div class="lvmohan_banner__caption">' + lvmohan_ui.escape(lvmohan_item.lvmohan_title) + '</div>' +
          '</div>'
        );
      })
      .join('');

    lvmohan_dots.innerHTML = lvmohan_bannerList
      .map(function (lvmohan_item, lvmohan_i) {
        return '<span class="lvmohan_banner__dot' + (lvmohan_i === 0 ? ' lvmohan_banner__dot--active' : '') + '" data-lvmohan-dot="' + lvmohan_i + '"></span>';
      })
      .join('');

    lvmohan_goBanner(0);
    lvmohan_startBannerTimer();
  }

  function lvmohan_goBanner(lvmohan_index) {
    if (!lvmohan_bannerList.length) return;
    lvmohan_bannerIndex = (lvmohan_index + lvmohan_bannerList.length) % lvmohan_bannerList.length;
    var lvmohan_track = document.getElementById('lvmohan_banner_track');
    lvmohan_track.style.transform = 'translateX(' + -lvmohan_bannerIndex * 100 + '%)';
    var lvmohan_dots = document.querySelectorAll('[data-lvmohan-dot]');
    Array.prototype.forEach.call(lvmohan_dots, function (lvmohan_dot, lvmohan_i) {
      lvmohan_dot.classList.toggle('lvmohan_banner__dot--active', lvmohan_i === lvmohan_bannerIndex);
    });
  }

  function lvmohan_startBannerTimer() {
    clearInterval(lvmohan_bannerTimer);
    lvmohan_bannerTimer = setInterval(function () {
      lvmohan_goBanner(lvmohan_bannerIndex + 1);
    }, 4000);
  }

  function lvmohan_bindBanner() {
    var lvmohan_banner = document.getElementById('lvmohan_banner');
    if (!lvmohan_banner) return;

    lvmohan_banner.addEventListener('click', function (lvmohan_event) {
      var lvmohan_dot = lvmohan_event.target.closest('[data-lvmohan-dot]');
      if (lvmohan_dot) {
        lvmohan_goBanner(Number(lvmohan_dot.getAttribute('data-lvmohan-dot')));
        lvmohan_startBannerTimer();
        return;
      }
      var lvmohan_item = lvmohan_event.target.closest('[data-lvmohan-link]');
      if (lvmohan_item) {
        var lvmohan_link = lvmohan_item.getAttribute('data-lvmohan-link');
        if (lvmohan_link) location.href = lvmohan_link;
      }
    });

    // 触摸滑动
    var lvmohan_startX = 0;
    lvmohan_banner.addEventListener('touchstart', function (lvmohan_event) {
      lvmohan_startX = lvmohan_event.touches[0].clientX;
      clearInterval(lvmohan_bannerTimer);
    });
    lvmohan_banner.addEventListener('touchend', function (lvmohan_event) {
      var lvmohan_dx = lvmohan_event.changedTouches[0].clientX - lvmohan_startX;
      if (Math.abs(lvmohan_dx) > 40) {
        lvmohan_goBanner(lvmohan_bannerIndex + (lvmohan_dx < 0 ? 1 : -1));
      }
      lvmohan_startBannerTimer();
    });
  }

  /* ===== 推荐歌单 ===== */
  function lvmohan_renderPlaylists(lvmohan_list) {
    var lvmohan_grid = document.getElementById('lvmohan_playlist_grid');
    if (!lvmohan_grid) return;

    if (!lvmohan_list.length) {
      lvmohan_grid.innerHTML = lvmohan_ui.emptyHTML('暂无推荐歌单', 'playlist');
      lvmohan_ui.renderIcons(lvmohan_grid);
      return;
    }

    lvmohan_grid.innerHTML = lvmohan_list
      .map(function (lvmohan_item) {
        return (
          '<a class="lvmohan_card lvmohan_fadein" href="playlist-detail.html?id=' + lvmohan_item.lvmohan_id + '">' +
          '<span class="lvmohan_card__cover">' +
          '<img src="' + lvmohan_ui.escape(lvmohan_item.lvmohan_cover) + '" alt="">' +
          '<span class="lvmohan_card__play"><span data-lvmohan-icon="play"></span>' +
          lvmohan_ui.formatCount(lvmohan_item.lvmohan_play_count) + '</span>' +
          '</span>' +
          '<span class="lvmohan_card__name">' + lvmohan_ui.escape(lvmohan_item.lvmohan_name) + '</span>' +
          '</a>'
        );
      })
      .join('');
    lvmohan_ui.renderIcons(lvmohan_grid);
  }

  /* ===== 热歌榜 ===== */
  function lvmohan_renderHot(lvmohan_list) {
    var lvmohan_node = document.getElementById('lvmohan_hot_list');
    if (!lvmohan_node) return;
    lvmohan_hotSongs = lvmohan_list;

    if (!lvmohan_list.length) {
      lvmohan_node.innerHTML = lvmohan_ui.emptyHTML('暂无歌曲数据', 'headphones');
      lvmohan_ui.renderIcons(lvmohan_node);
      return;
    }

    lvmohan_node.innerHTML = lvmohan_list
      .map(function (lvmohan_song, lvmohan_i) {
        return lvmohan_ui
          .songRowHTML(lvmohan_song, lvmohan_i + 1)
          .replace('<a class="lvmohan_songrow"', '<a class="lvmohan_songrow lvmohan_fadein"');
      })
      .join('');
    lvmohan_ui.renderIcons(lvmohan_node);

    // 点击歌曲行直接播放，不跳转
    lvmohan_node.querySelectorAll('[data-lvmohan-songrow]').forEach(function (lvmohan_row) {
      lvmohan_row.addEventListener('click', function (lvmohan_event) {
        lvmohan_event.preventDefault();
        var lvmohan_id = Number(lvmohan_row.getAttribute('data-lvmohan-songrow'));
        var lvmohan_start = lvmohan_hotSongs.findIndex(function (lvmohan_song) {
          return Number(lvmohan_song.lvmohan_id) === lvmohan_id;
        });
        lvmohan_player.playList(lvmohan_hotSongs, lvmohan_start < 0 ? 0 : lvmohan_start);
        lvmohan_ui.toast('正在播放：' + lvmohan_hotSongs[lvmohan_start < 0 ? 0 : lvmohan_start].lvmohan_name);
      });
    });
  }

  /* ===== Canvas 声波动画 ===== */
  function lvmohan_startWave() {
    var lvmohan_canvas = document.getElementById('lvmohan_wave_canvas');
    if (!lvmohan_canvas) return;
    var lvmohan_ctx = lvmohan_canvas.getContext('2d');
    var lvmohan_ratio = window.devicePixelRatio || 1;

    function lvmohan_resize() {
      var lvmohan_rect = lvmohan_canvas.getBoundingClientRect();
      lvmohan_canvas.width = lvmohan_rect.width * lvmohan_ratio;
      lvmohan_canvas.height = lvmohan_rect.height * lvmohan_ratio;
    }
    lvmohan_resize();
    window.addEventListener('resize', lvmohan_resize);

    var lvmohan_bars = 34;
    var lvmohan_phase = 0;

    function lvmohan_draw() {
      var lvmohan_w = lvmohan_canvas.width;
      var lvmohan_h = lvmohan_canvas.height;
      lvmohan_ctx.clearRect(0, 0, lvmohan_w, lvmohan_h);

      var lvmohan_gap = lvmohan_w / lvmohan_bars;
      var lvmohan_playing = lvmohan_player.isPlaying();

      for (var lvmohan_i = 0; lvmohan_i < lvmohan_bars; lvmohan_i++) {
        var lvmohan_wave = Math.abs(
          Math.sin(lvmohan_phase + lvmohan_i * 0.36) * Math.cos(lvmohan_phase * 0.7 + lvmohan_i * 0.12)
        );
        var lvmohan_amp = (lvmohan_playing ? 0.25 + lvmohan_wave * 0.72 : 0.16 + lvmohan_wave * 0.3) * lvmohan_h;
        var lvmohan_x = lvmohan_i * lvmohan_gap + lvmohan_gap * 0.28;
        var lvmohan_barW = lvmohan_gap * 0.44;

        lvmohan_ctx.fillStyle = 'rgba(255,255,255,' + (0.28 + lvmohan_wave * 0.5) + ')';
        lvmohan_ctx.beginPath();
        lvmohan_ctx.roundRect
          ? lvmohan_ctx.roundRect(lvmohan_x, (lvmohan_h - lvmohan_amp) / 2, lvmohan_barW, lvmohan_amp, lvmohan_barW / 2)
          : lvmohan_ctx.rect(lvmohan_x, (lvmohan_h - lvmohan_amp) / 2, lvmohan_barW, lvmohan_amp);
        lvmohan_ctx.fill();
      }

      lvmohan_phase += lvmohan_playing ? 0.075 : 0.03;
      requestAnimationFrame(lvmohan_draw);
    }
    lvmohan_draw();
  }

  /* ===== 数据加载 ===== */
  function lvmohan_loadAll() {
    lvmohan_api
      .request('/banners')
      .then(function (lvmohan_data) {
        lvmohan_bannerList = (lvmohan_data && lvmohan_data.lvmohan_list) || [];
        lvmohan_renderBanner();
      })
      .catch(function (lvmohan_err) {
        var lvmohan_track = document.getElementById('lvmohan_banner_track');
        if (lvmohan_track) lvmohan_track.innerHTML = lvmohan_ui.emptyHTML('轮播图加载失败：' + lvmohan_err.msg, 'info');
        lvmohan_ui.renderIcons(document);
      });

    lvmohan_api
      .request('/playlists?lvmohan_recommend=1&lvmohan_page=1&lvmohan_page_size=6')
      .then(function (lvmohan_data) {
        lvmohan_renderPlaylists((lvmohan_data && lvmohan_data.lvmohan_list) || []);
      })
      .catch(function (lvmohan_err) {
        lvmohan_renderPlaylists([]);
        lvmohan_ui.toast(lvmohan_err.msg);
      });

    lvmohan_api
      .request('/songs/hot?lvmohan_limit=5')
      .then(function (lvmohan_data) {
        lvmohan_renderHot((lvmohan_data && lvmohan_data.lvmohan_list) || []);
      })
      .catch(function (lvmohan_err) {
        lvmohan_renderHot([]);
        lvmohan_ui.toast(lvmohan_err.msg);
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    lvmohan_ui.renderTabbar('index');
    lvmohan_ui.watchScroll(document.getElementById('lvmohan_main'), document.getElementById('lvmohan_topbar'));
    lvmohan_bindBanner();
    lvmohan_startWave();
    lvmohan_loadAll();
    lvmohan_player.on(function () {
      /* 播放状态变化时不需要重绘首页，声波动画会读取播放状态 */
    });
  });
})();
