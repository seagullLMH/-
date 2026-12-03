/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：我的页逻辑（登录状态、用户资料与统计、最近播放、我喜欢的音乐、清空历史、退出登录）
 */

(function () {
  var lvmohan_ui = window.lvmohan_ui;
  var lvmohan_api = window.lvmohan_api;
  var lvmohan_player = window.lvmohan_player;

  var lvmohan_historySongs = [];
  var lvmohan_likeSongs = [];

  var lvmohan_el = {
    avatar: document.getElementById('lvmohan_pf_avatar'),
    nickname: document.getElementById('lvmohan_pf_nickname'),
    sign: document.getElementById('lvmohan_pf_sign'),
    login: document.getElementById('lvmohan_pf_login'),
    like: document.getElementById('lvmohan_pf_like'),
    collect: document.getElementById('lvmohan_pf_collect'),
    history: document.getElementById('lvmohan_pf_history'),
    historyList: document.getElementById('lvmohan_pf_history_list'),
    historyClear: document.getElementById('lvmohan_pf_history_clear'),
    likeList: document.getElementById('lvmohan_pf_like_list'),
    likeCount: document.getElementById('lvmohan_pf_like_count'),
    historySection: document.getElementById('lvmohan_pf_history_section'),
    likeSection: document.getElementById('lvmohan_pf_like_section'),
    logout: document.getElementById('lvmohan_pf_logout')
  };

  function lvmohan_songHTML(lvmohan_song) {
    return (
      '<div class="lvmohan_pf-song" data-lvmohan-pf-song="' + lvmohan_song.lvmohan_id + '">' +
      '<img src="' + (lvmohan_song.lvmohan_cover || '') + '" alt="">' +
      '<span class="lvmohan_pf-song__main">' +
      '<span class="lvmohan_pf-song__name">' + lvmohan_ui.escape(lvmohan_song.lvmohan_name) + '</span>' +
      '<span class="lvmohan_pf-song__meta">' + lvmohan_ui.escape(lvmohan_song.lvmohan_artist_name || '') +
      (lvmohan_song.lvmohan_category ? ' · ' + lvmohan_ui.escape(lvmohan_song.lvmohan_category) : '') +
      '</span></span></div>'
    );
  }

  function lvmohan_renderGuest() {
    lvmohan_el.avatar.src = '/images/avatars/lvmohan_avatar_01.jpg';
    lvmohan_el.nickname.textContent = '未登录';
    lvmohan_el.sign.textContent = '登录后同步你的收藏与播放记录';
    lvmohan_el.login.classList.remove('lvmohan_pf-login--hide');
    lvmohan_el.like.textContent = '0';
    lvmohan_el.collect.textContent = '0';
    lvmohan_el.history.textContent = '0';
    lvmohan_el.historyList.innerHTML = lvmohan_ui.emptyHTML('登录后查看最近播放');
    lvmohan_el.likeList.innerHTML = lvmohan_ui.emptyHTML('登录后查看我喜欢的音乐');
    lvmohan_el.logout.style.display = 'none';
  }

  function lvmohan_loadProfile() {
    lvmohan_api
      .request('/auth/profile')
      .then(function (lvmohan_user) {
        lvmohan_el.avatar.src = lvmohan_user.lvmohan_avatar || '/images/avatars/lvmohan_avatar_01.jpg';
        lvmohan_el.nickname.textContent = lvmohan_user.lvmohan_nickname || lvmohan_user.lvmohan_username;
        lvmohan_el.sign.textContent = lvmohan_user.lvmohan_signature || '这个人很懒，什么都没写';
        lvmohan_el.like.textContent = lvmohan_user.lvmohan_like_count || 0;
        lvmohan_el.collect.textContent = lvmohan_user.lvmohan_collect_count || 0;
        lvmohan_el.login.classList.add('lvmohan_pf-login--hide');
        lvmohan_el.logout.style.display = 'flex';

        var lvmohan_local = lvmohan_api.getUser() || {};
        lvmohan_api.setLogin(lvmohan_api.getToken(), Object.assign({}, lvmohan_local, lvmohan_user));
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][profile] 资料加载失败', lvmohan_err);
      });
  }

  function lvmohan_loadHistory() {
    lvmohan_api
      .request('/actions/history')
      .then(function (lvmohan_data) {
        lvmohan_historySongs = lvmohan_data.lvmohan_list || [];
        lvmohan_el.history.textContent = lvmohan_historySongs.length;
        lvmohan_el.historyList.innerHTML = lvmohan_historySongs.length
          ? lvmohan_historySongs.slice(0, 6).map(lvmohan_songHTML).join('')
          : lvmohan_ui.emptyHTML('还没有播放记录');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][profile] 播放历史加载失败', lvmohan_err);
        lvmohan_el.historyList.innerHTML = lvmohan_ui.emptyHTML('播放历史加载失败');
      });
  }

  function lvmohan_loadLikes() {
    lvmohan_api
      .request('/actions/my?lvmohan_target_type=song&lvmohan_action_type=like')
      .then(function (lvmohan_data) {
        lvmohan_likeSongs = lvmohan_data.lvmohan_list || [];
        lvmohan_el.likeCount.textContent = lvmohan_likeSongs.length + ' 首';
        lvmohan_el.likeList.innerHTML = lvmohan_likeSongs.length
          ? lvmohan_likeSongs.slice(0, 6).map(lvmohan_songHTML).join('')
          : lvmohan_ui.emptyHTML('还没有喜欢的歌曲，去歌曲页点个赞吧');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][profile] 喜欢列表加载失败', lvmohan_err);
        lvmohan_el.likeList.innerHTML = lvmohan_ui.emptyHTML('加载失败');
      });
  }

  lvmohan_el.login.addEventListener('click', function () {
    location.href = 'login.html?lvmohan_redirect=' + encodeURIComponent('profile.html');
  });

  lvmohan_el.logout.addEventListener('click', function () {
    lvmohan_api.clearLogin();
    lvmohan_ui.toast('已退出登录');
    setTimeout(function () {
      location.reload();
    }, 600);
  });

  lvmohan_el.historyClear.addEventListener('click', function () {
    lvmohan_api
      .request('/actions/history', { method: 'DELETE' })
      .then(function () {
        lvmohan_historySongs = [];
        lvmohan_el.history.textContent = '0';
        lvmohan_el.historyList.innerHTML = lvmohan_ui.emptyHTML('播放历史已清空');
        lvmohan_ui.toast('播放历史已清空');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][profile] 清空历史失败', lvmohan_err);
        lvmohan_ui.toast(lvmohan_err.msg || '清空失败');
      });
  });

  document.addEventListener('click', function (lvmohan_event) {
    var lvmohan_jump = lvmohan_event.target.closest('[data-lvmohan-pf-jump]');
    if (lvmohan_jump) {
      var lvmohan_target = lvmohan_jump.getAttribute('data-lvmohan-pf-jump');
      var lvmohan_node = lvmohan_target === 'history' ? lvmohan_el.historySection : lvmohan_el.likeSection;
      lvmohan_node.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    var lvmohan_songRow = lvmohan_event.target.closest('[data-lvmohan-pf-song]');
    if (lvmohan_songRow) {
      var lvmohan_id = lvmohan_songRow.getAttribute('data-lvmohan-pf-song');
      var lvmohan_source =
        lvmohan_el.historyList.contains(lvmohan_songRow) ? lvmohan_historySongs : lvmohan_likeSongs;
      var lvmohan_index = lvmohan_source.findIndex(function (lvmohan_song) {
        return String(lvmohan_song.lvmohan_id) === String(lvmohan_id);
      });
      if (lvmohan_index >= 0) {
        lvmohan_player.playList(lvmohan_source, lvmohan_index);
        lvmohan_ui.toast('正在播放：' + lvmohan_source[lvmohan_index].lvmohan_name);
      }
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    lvmohan_ui.renderTabbar('profile');
    if (!lvmohan_api.isLogin()) {
      lvmohan_renderGuest();
      return;
    }
    lvmohan_loadProfile();
    lvmohan_loadHistory();
    lvmohan_loadLikes();
  });
})();
