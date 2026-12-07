/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：排行榜逻辑（热歌/新歌/最爱/热度衰减算法榜切换、榜单渲染、点击播放、播放全部）
 */

(function () {
  var lvmohan_ui = window.lvmohan_ui;
  var lvmohan_api = window.lvmohan_api;
  var lvmohan_player = window.lvmohan_player;

  var lvmohan_tabs = {
    hot: { lvmohan_title: '热歌榜', lvmohan_sub: '每小时更新 · 按播放量排序', lvmohan_algo: '' },
    new: { lvmohan_title: '新歌榜', lvmohan_sub: '每小时更新 · 按发行时间排序', lvmohan_algo: '' },
    like: { lvmohan_title: '最爱榜', lvmohan_sub: '每小时更新 · 按点赞量排序', lvmohan_algo: '' },
    algo: {
      lvmohan_title: '热度榜',
      lvmohan_sub: '后端推荐算法实时计算',
      lvmohan_algo: '算法说明：热度 =（播放量 + 5 × 点赞量）× e^(-λt)，半衰期 30 天；越新、越多人听的歌曲得分越高。'
    }
  };

  var lvmohan_state = { lvmohan_type: 'hot', lvmohan_songs: [] };
  var lvmohan_chart = null;

  var lvmohan_el = {
    tabs: document.getElementById('lvmohan_rank_tabs'),
    title: document.getElementById('lvmohan_rank_title'),
    sub: document.getElementById('lvmohan_rank_sub'),
    algo: document.getElementById('lvmohan_rank_algo'),
    list: document.getElementById('lvmohan_rank_list'),
    playall: document.getElementById('lvmohan_rank_playall'),
    main: document.getElementById('lvmohan_main')
  };

  function lvmohan_rowHTML(lvmohan_song, lvmohan_index) {
    var lvmohan_no = lvmohan_index + 1;
    var lvmohan_cover = lvmohan_song.lvmohan_cover || lvmohan_song.cover || '';
    var lvmohan_name = lvmohan_song.lvmohan_name || lvmohan_song.name || '';
    var lvmohan_artist = lvmohan_song.lvmohan_artist_name || lvmohan_song.artistName || '';
    var lvmohan_plays = lvmohan_song.lvmohan_play_count || lvmohan_song.playCount || 0;
    var lvmohan_score = lvmohan_song.lvmohan_hot_score;

    return (
      '<div class="lvmohan_rank-item' + (lvmohan_no <= 3 ? ' lvmohan_rank-item--top' : '') +
      '" data-lvmohan-rank-index="' + lvmohan_index + '">' +
      '<span class="lvmohan_rank-item__no">' + lvmohan_no + '</span>' +
      (lvmohan_cover
        ? '<img class="lvmohan_rank-item__cover" src="' + lvmohan_cover + '" alt="">'
        : '<span class="lvmohan_rank-item__cover"></span>') +
      '<span class="lvmohan_rank-item__main">' +
      '<span class="lvmohan_rank-item__name">' + lvmohan_ui.escape(lvmohan_name) + '</span>' +
      '<span class="lvmohan_rank-item__meta">' + lvmohan_ui.escape(lvmohan_artist) +
      ' · ' + lvmohan_ui.formatCount(lvmohan_plays) + ' 次播放</span>' +
      '</span>' +
      (lvmohan_score !== undefined
        ? '<span class="lvmohan_rank-item__score">' + Number(lvmohan_score).toFixed(1) + '</span>'
        : '<span data-lvmohan-icon="play" style="font-size:19px;color:#b5b5bd"></span>') +
      '</div>'
    );
  }

  function lvmohan_drawChart() {
    var lvmohan_canvas = document.getElementById('lvmohan_rank_canvas');
    if (!lvmohan_canvas || !window.lvmohan_canvas) return;
    var lvmohan_top = lvmohan_state.lvmohan_songs.slice(0, 10).map(function (lvmohan_song) {
      return Number(lvmohan_song.lvmohan_play_count || lvmohan_song.playCount || 0);
    });
    if (!lvmohan_top.length) return;
    if (lvmohan_chart) lvmohan_chart.lvmohan_destroy();
    lvmohan_chart = window.lvmohan_canvas.bars(lvmohan_canvas, {
      lvmohan_data: lvmohan_top,
      lvmohan_accent: '#f23b3b'
    });
  }

  function lvmohan_render() {
    var lvmohan_info = lvmohan_tabs[lvmohan_state.lvmohan_type];
    lvmohan_el.title.textContent = lvmohan_info.lvmohan_title;
    lvmohan_el.sub.textContent = lvmohan_info.lvmohan_sub;
    lvmohan_el.algo.textContent = lvmohan_info.lvmohan_algo;
    lvmohan_el.algo.style.display = lvmohan_info.lvmohan_algo ? 'block' : 'none';

    if (!lvmohan_state.lvmohan_songs.length) {
      lvmohan_el.list.innerHTML = lvmohan_ui.emptyHTML('榜单暂无数据');
      return;
    }
    lvmohan_el.list.innerHTML = lvmohan_state.lvmohan_songs.map(lvmohan_rowHTML).join('');
    window.lvmohan_renderIcons(lvmohan_el.list);
    lvmohan_drawChart();
  }

  function lvmohan_load(lvmohan_type) {
    lvmohan_state.lvmohan_type = lvmohan_type;
    lvmohan_el.list.innerHTML = lvmohan_ui.skeletonHTML(5);

    var lvmohan_path =
      lvmohan_type === 'algo'
        ? '/recommend/hot?lvmohan_limit=20'
        : '/songs?lvmohan_sort=' + lvmohan_type + '&lvmohan_page=1&lvmohan_page_size=20';

    lvmohan_api
      .request(lvmohan_path)
      .then(function (lvmohan_data) {
        lvmohan_state.lvmohan_songs = lvmohan_data.lvmohan_list || [];
        lvmohan_render();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][rank] 榜单加载失败', lvmohan_err);
        lvmohan_state.lvmohan_songs = [];
        lvmohan_el.list.innerHTML = lvmohan_ui.emptyHTML(lvmohan_err.msg || '榜单加载失败');
      });
  }

  lvmohan_el.tabs.addEventListener('click', function (lvmohan_event) {
    var lvmohan_btn = lvmohan_event.target.closest('[data-lvmohan-rank]');
    if (!lvmohan_btn) return;
    Array.prototype.forEach.call(lvmohan_el.tabs.querySelectorAll('.lvmohan_rank-tab'), function (lvmohan_node) {
      lvmohan_node.classList.remove('lvmohan_rank-tab--active');
    });
    lvmohan_btn.classList.add('lvmohan_rank-tab--active');
    lvmohan_el.main.scrollTop = 0;
    lvmohan_load(lvmohan_btn.getAttribute('data-lvmohan-rank'));
  });

  lvmohan_el.list.addEventListener('click', function (lvmohan_event) {
    var lvmohan_row = lvmohan_event.target.closest('[data-lvmohan-rank-index]');
    if (!lvmohan_row) return;
    var lvmohan_index = Number(lvmohan_row.getAttribute('data-lvmohan-rank-index'));
    var lvmohan_song = lvmohan_state.lvmohan_songs[lvmohan_index];
    if (!lvmohan_song) return;
    if (!lvmohan_song.lvmohan_audio_url && lvmohan_song.id) {
      window.location.href = 'song-detail.html?id=' + lvmohan_song.id;
      return;
    }
    lvmohan_player.playList(lvmohan_state.lvmohan_songs, lvmohan_index);
    lvmohan_ui.toast('正在播放：' + (lvmohan_song.lvmohan_name || lvmohan_song.name));
  });

  lvmohan_el.playall.addEventListener('click', function () {
    if (!lvmohan_state.lvmohan_songs.length) {
      lvmohan_ui.toast('榜单暂无数据');
      return;
    }
    lvmohan_player.playList(lvmohan_state.lvmohan_songs, 0);
    lvmohan_ui.toast('已开始播放「' + lvmohan_tabs[lvmohan_state.lvmohan_type].lvmohan_title + '」');
  });

  document.addEventListener('DOMContentLoaded', function () {
    lvmohan_ui.renderTabbar('rank');
    lvmohan_ui.watchScroll(lvmohan_el.main, document.getElementById('lvmohan_topbar'));
    lvmohan_load('hot');
  });
})();
