/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌单详情逻辑（头图/信息渲染、播放全部、单曲播放、收藏切换、曲目列表）
 */

(function () {
  var lvmohan_id = window.lvmohan_ui.qs('id');
  var lvmohan_songs = [];
  var lvmohan_detail = null;
  var lvmohan_collected = false;
  var lvmohan_collecting = false;

  var lvmohan_el = {
    title: document.getElementById('lvmohan_pd_title'),
    bg: document.getElementById('lvmohan_pd_bg'),
    cover: document.getElementById('lvmohan_pd_cover'),
    name: document.getElementById('lvmohan_pd_name'),
    avatar: document.getElementById('lvmohan_pd_avatar'),
    creator: document.getElementById('lvmohan_pd_creator'),
    tags: document.getElementById('lvmohan_pd_tags'),
    meta: document.getElementById('lvmohan_pd_meta'),
    desc: document.getElementById('lvmohan_pd_desc'),
    list: document.getElementById('lvmohan_pd_list'),
    playall: document.getElementById('lvmohan_pd_playall'),
    collect: document.getElementById('lvmohan_pd_collect'),
    collectText: document.getElementById('lvmohan_pd_collect_text'),
    share: document.getElementById('lvmohan_pd_share'),
    main: document.getElementById('lvmohan_main')
  };

  function lvmohan_songHTML(lvmohan_song, lvmohan_index) {
    var lvmohan_active =
      window.lvmohan_player.state.list[window.lvmohan_player.state.index] &&
      String(window.lvmohan_player.state.list[window.lvmohan_player.state.index].lvmohan_id) === String(lvmohan_song.lvmohan_id);
    return (
      '<div class="lvmohan_pd-song' + (lvmohan_active ? ' lvmohan_pd-song--active' : '') + '" data-lvmohan-index="' + lvmohan_index + '">' +
      '<span class="lvmohan_pd-song__index">' + (lvmohan_index + 1) + '</span>' +
      '<span class="lvmohan_pd-song__main">' +
      '<span class="lvmohan_pd-song__name">' + window.lvmohan_ui.escape(lvmohan_song.lvmohan_name) + '</span>' +
      '<span class="lvmohan_pd-song__meta">' +
      window.lvmohan_ui.escape(lvmohan_song.lvmohan_artist_name || '') +
      ' · ' + window.lvmohan_ui.escape(lvmohan_song.lvmohan_category || '') +
      '</span>' +
      '</span>' +
      '<span class="lvmohan_pd-song__dur">' + window.lvmohan_ui.formatDuration(lvmohan_song.lvmohan_duration) + '</span>' +
      '<a class="lvmohan_pd-song__more" href="song-detail.html?id=' + lvmohan_song.lvmohan_id + '">' +
      '<span data-lvmohan-icon="more"></span></a>' +
      '</div>'
    );
  }

  function lvmohan_renderSongs() {
    if (!lvmohan_songs.length) {
      lvmohan_el.list.innerHTML = window.lvmohan_ui.emptyHTML('这个歌单还没有歌曲');
      return;
    }
    lvmohan_el.list.innerHTML = lvmohan_songs.map(lvmohan_songHTML).join('');
    window.lvmohan_renderIcons(lvmohan_el.list);
  }

  function lvmohan_renderDetail() {
    var lvmohan_d = lvmohan_detail;
    document.title = lvmohan_d.lvmohan_name + ' | 网易云音乐';
    lvmohan_el.title.textContent = lvmohan_d.lvmohan_name;
    lvmohan_el.bg.src = lvmohan_d.lvmohan_cover || '';
    lvmohan_el.cover.src = lvmohan_d.lvmohan_cover || '';
    lvmohan_el.name.textContent = lvmohan_d.lvmohan_name;
    lvmohan_el.avatar.src = lvmohan_d.lvmohan_user_avatar || '/images/avatars/lvmohan_avatar_01.jpg';
    lvmohan_el.creator.textContent = lvmohan_d.lvmohan_user_nickname || '网易云用户';
    lvmohan_el.meta.textContent =
      (lvmohan_d.lvmohan_song_count || 0) + ' 首 · 播放 ' +
      window.lvmohan_ui.formatCount(lvmohan_d.lvmohan_play_count || 0);
    lvmohan_el.desc.textContent = lvmohan_d.lvmohan_desc || '暂无简介';

    lvmohan_el.tags.innerHTML = String(lvmohan_d.lvmohan_tags || '')
      .split(',')
      .filter(function (lvmohan_tag) {
        return lvmohan_tag.trim();
      })
      .map(function (lvmohan_tag) {
        return '<span class="lvmohan_tag">' + window.lvmohan_ui.escape(lvmohan_tag.trim()) + '</span>';
      })
      .join('');

    lvmohan_collected = Boolean(lvmohan_d.lvmohan_is_collected);
    lvmohan_syncCollect();
  }

  function lvmohan_syncCollect() {
    lvmohan_el.collect.classList.toggle('lvmohan_pd-collect--active', lvmohan_collected);
    lvmohan_el.collectText.textContent = lvmohan_collected ? '已收藏' : '收藏';
  }

  function lvmohan_load() {
    if (!lvmohan_id) {
      lvmohan_el.list.innerHTML = window.lvmohan_ui.emptyHTML('缺少歌单 id，请从歌单广场进入');
      return;
    }
    lvmohan_el.list.innerHTML = window.lvmohan_ui.skeletonHTML(5);
    window.lvmohan_api
      .request('/playlists/' + lvmohan_id)
      .then(function (lvmohan_data) {
        lvmohan_detail = lvmohan_data;
        lvmohan_songs = lvmohan_data.lvmohan_songs || [];
        lvmohan_renderDetail();
        lvmohan_renderSongs();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][playlist-detail] 加载失败', lvmohan_err);
        lvmohan_el.list.innerHTML = window.lvmohan_ui.emptyHTML(lvmohan_err.msg || '歌单加载失败');
      });
  }

  lvmohan_el.playall.addEventListener('click', function () {
    if (!lvmohan_songs.length) {
      window.lvmohan_ui.toast('这个歌单还没有歌曲');
      return;
    }
    window.lvmohan_player.playList(lvmohan_songs, 0);
    lvmohan_renderSongs();
  });

  lvmohan_el.list.addEventListener('click', function (lvmohan_event) {
    if (lvmohan_event.target.closest('.lvmohan_pd-song__more')) return;
    var lvmohan_row = lvmohan_event.target.closest('[data-lvmohan-index]');
    if (!lvmohan_row) return;
    var lvmohan_index = Number(lvmohan_row.getAttribute('data-lvmohan-index'));
    window.lvmohan_player.playList(lvmohan_songs, lvmohan_index);
    lvmohan_renderSongs();
  });

  lvmohan_el.collect.addEventListener('click', function () {
    if (!window.lvmohan_api.isLogin()) {
      window.lvmohan_ui.toast('登录后可以收藏歌单');
      setTimeout(function () {
        location.href = 'login.html?lvmohan_redirect=' + encodeURIComponent('playlist-detail.html?id=' + lvmohan_id);
      }, 700);
      return;
    }
    if (lvmohan_collecting) return;
    lvmohan_collecting = true;
    window.lvmohan_api
      .request('/actions/toggle', {
        method: 'POST',
        body: {
          lvmohan_target_type: 'playlist',
          lvmohan_target_id: Number(lvmohan_id),
          lvmohan_action_type: 'collect'
        }
      })
      .then(function (lvmohan_data) {
        lvmohan_collected = Boolean(lvmohan_data.lvmohan_active);
        lvmohan_syncCollect();
        window.lvmohan_ui.toast(lvmohan_collected ? '已收藏到我的歌单' : '已取消收藏');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][playlist-detail] 收藏失败', lvmohan_err);
        window.lvmohan_ui.toast(lvmohan_err.msg || '操作失败');
      })
      .then(function () {
        lvmohan_collecting = false;
      });
  });

  lvmohan_el.share.addEventListener('click', function () {
    var lvmohan_url = location.origin + '/playlist-detail.html?id=' + lvmohan_id;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(lvmohan_url).then(function () {
        window.lvmohan_ui.toast('歌单链接已复制');
      });
    } else {
      window.lvmohan_ui.toast('歌单链接：' + lvmohan_url);
    }
  });

  var lvmohan_last_id = '';

  document.addEventListener('DOMContentLoaded', function () {
    window.lvmohan_ui.renderTabbar('playlist');
    window.lvmohan_ui.watchScroll(lvmohan_el.main, document.getElementById('lvmohan_topbar'));

    // 头图极光：与封面模糊层叠加，形成缓慢流动的光晕
    var lvmohan_pdCanvas = document.getElementById('lvmohan_pd_canvas');
    if (lvmohan_pdCanvas && window.lvmohan_canvas) {
      window.lvmohan_canvas.aurora(lvmohan_pdCanvas, {
        lvmohan_colors: ['#c20c0c', '#8a2be2', '#1f6feb'],
        lvmohan_count: 4
      });
    }

    window.lvmohan_player.on(function (lvmohan_state) {
      var lvmohan_song = lvmohan_state.list[lvmohan_state.index];
      var lvmohan_now_id = lvmohan_song ? String(lvmohan_song.lvmohan_id) : '';
      if (lvmohan_now_id === lvmohan_last_id) return;
      lvmohan_last_id = lvmohan_now_id;
      lvmohan_renderSongs();
    });
    lvmohan_load();
  });
})();
