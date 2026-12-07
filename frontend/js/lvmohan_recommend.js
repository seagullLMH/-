/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：每日推荐逻辑（调用混合推荐算法接口、渲染得分构成与推荐理由、播放、换一批）
 */

(function () {
  var lvmohan_ui = window.lvmohan_ui;
  var lvmohan_api = window.lvmohan_api;
  var lvmohan_player = window.lvmohan_player;

  var lvmohan_songs = [];

  var lvmohan_el = {
    day: document.getElementById('lvmohan_rec_day'),
    month: document.getElementById('lvmohan_rec_month'),
    sub: document.getElementById('lvmohan_rec_sub'),
    taste: document.getElementById('lvmohan_rec_taste'),
    algo: document.getElementById('lvmohan_rec_algo'),
    list: document.getElementById('lvmohan_rec_list'),
    playall: document.getElementById('lvmohan_rec_playall'),
    refresh: document.getElementById('lvmohan_rec_refresh')
  };

  function lvmohan_bar(lvmohan_label, lvmohan_value, lvmohan_type) {
    var lvmohan_percent = Math.max(0, Math.min(1, Number(lvmohan_value) || 0)) * 100;
    return (
      '<span class="lvmohan_rec-bar lvmohan_rec-bar--' + lvmohan_type + '">' +
      lvmohan_label + ' ' + Number(lvmohan_value || 0).toFixed(2) +
      '<span class="lvmohan_rec-bar__track"><span class="lvmohan_rec-bar__fill" style="width:' + lvmohan_percent + '%"></span></span>' +
      '</span>'
    );
  }

  function lvmohan_itemHTML(lvmohan_song, lvmohan_index) {
    var lvmohan_detail = lvmohan_song.lvmohan_detail || {};
    return (
      '<div class="lvmohan_rec-item" data-lvmohan-rec-index="' + lvmohan_index + '">' +
      '<span class="lvmohan_rec-item__cover">' +
      '<img src="' + (lvmohan_song.cover || '') + '" alt="">' +
      '<span class="lvmohan_rec-item__index">' + (lvmohan_index + 1) + '</span>' +
      '</span>' +
      '<div class="lvmohan_rec-item__main">' +
      '<div class="lvmohan_rec-item__head">' +
      '<span class="lvmohan_rec-item__name">' + lvmohan_ui.escape(lvmohan_song.name) + '</span>' +
      '<span class="lvmohan_rec-item__score">' + Number(lvmohan_song.lvmohan_score || 0).toFixed(3) + '</span>' +
      '</div>' +
      '<div class="lvmohan_rec-item__meta">' + lvmohan_ui.escape(lvmohan_song.artistName || '') +
      ' · ' + lvmohan_ui.escape(lvmohan_song.category || '') + '</div>' +
      '<div class="lvmohan_rec-item__reason">' + lvmohan_ui.escape(lvmohan_song.lvmohan_reason || '') + '</div>' +
      '<div class="lvmohan_rec-bars">' +
      lvmohan_bar('内容', lvmohan_detail.lvmohan_content, 'content') +
      lvmohan_bar('协同', lvmohan_detail.lvmohan_collaborative, 'cf') +
      lvmohan_bar('热度', lvmohan_detail.lvmohan_hot, 'hot') +
      '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function lvmohan_load() {
    lvmohan_el.list.innerHTML = lvmohan_ui.skeletonHTML(3);

    lvmohan_api
      .request('/recommend/daily?lvmohan_limit=10')
      .then(function (lvmohan_data) {
        lvmohan_songs = lvmohan_data.lvmohan_list || [];
        lvmohan_el.sub.textContent = lvmohan_data.lvmohan_cold_start
          ? '暂无足够听歌记录，先按热度为你推荐'
          : '已结合你的播放与点赞记录生成';
        lvmohan_el.algo.textContent = '算法：' + (lvmohan_data.lvmohan_algorithm || '');

        // 口味标签
        var lvmohan_taste = lvmohan_data.lvmohan_taste || {};
        var lvmohan_keys = Object.keys(lvmohan_taste);
        lvmohan_el.taste.innerHTML = lvmohan_keys.length
          ? lvmohan_keys
              .sort(function (lvmohan_a, lvmohan_b) {
                return lvmohan_taste[lvmohan_b] - lvmohan_taste[lvmohan_a];
              })
              .map(function (lvmohan_key) {
                return (
                  '<span class="lvmohan_tag">' + lvmohan_ui.escape(lvmohan_key) +
                  ' ' + Number(lvmohan_taste[lvmohan_key]).toFixed(2) + '</span>'
                );
              })
              .join('')
          : '';

        if (!lvmohan_songs.length) {
          lvmohan_el.list.innerHTML = lvmohan_ui.emptyHTML('暂时没有推荐，去多听几首歌吧');
          return;
        }
        lvmohan_el.list.innerHTML = lvmohan_songs.map(lvmohan_itemHTML).join('');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][recommend] 推荐加载失败', lvmohan_err);
        lvmohan_el.list.innerHTML = lvmohan_ui.emptyHTML(lvmohan_err.msg || '推荐加载失败');
      });
  }

  lvmohan_el.list.addEventListener('click', function (lvmohan_event) {
    var lvmohan_item = lvmohan_event.target.closest('[data-lvmohan-rec-index]');
    if (!lvmohan_item) return;
    var lvmohan_index = Number(lvmohan_item.getAttribute('data-lvmohan-rec-index'));
    window.location.href = 'song-detail.html?id=' + lvmohan_songs[lvmohan_index].id;
  });

  lvmohan_el.playall.addEventListener('click', function () {
    if (!lvmohan_songs.length) {
      lvmohan_ui.toast('暂时没有推荐歌曲');
      return;
    }
    lvmohan_player.playList(lvmohan_songs, 0);
    lvmohan_ui.toast('开始播放每日推荐');
  });

  lvmohan_el.refresh.addEventListener('click', function () {
    lvmohan_load();
    lvmohan_ui.toast('已重新计算推荐');
  });

  document.addEventListener('DOMContentLoaded', function () {
    var lvmohan_now = new Date();
    lvmohan_el.day.textContent = lvmohan_now.getDate() < 10 ? '0' + lvmohan_now.getDate() : String(lvmohan_now.getDate());
    lvmohan_el.month.textContent = lvmohan_now.getMonth() + 1 + '月';

    // 头部极光：随日期变化的暖色光晕
    var lvmohan_heroCanvas = document.getElementById('lvmohan_rec_canvas');
    if (lvmohan_heroCanvas && window.lvmohan_canvas) {
      window.lvmohan_canvas.aurora(lvmohan_heroCanvas, {
        lvmohan_colors: ['#f23b3b', '#b02a8f', '#2b6cff'],
        lvmohan_count: 5
      });
    }

    lvmohan_ui.renderTabbar('index');
    lvmohan_load();
  });
})();
