/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：全局播放器（播放/暂停/上下曲/进度/循环模式 + mini 播放器渲染 + 本地存储恢复 + 播放历史上报）
 */

(function () {
  var lvmohan_STORE_KEY = 'lvmohan_player';
  var lvmohan_audio = new Audio();
  lvmohan_audio.preload = 'metadata';

  var lvmohan_state = {
    list: [],
    index: -1,
    playing: false,
    mode: 'loop', // loop | single | shuffle
    currentTime: 0,
    duration: 0
  };

  var lvmohan_listeners = [];

  function lvmohan_current() {
    return lvmohan_state.list[lvmohan_state.index] || null;
  }

  function lvmohan_songField(lvmohan_song, lvmohan_key, lvmohan_alt) {
    if (!lvmohan_song) return '';
    return lvmohan_song[lvmohan_key] !== undefined ? lvmohan_song[lvmohan_key] : lvmohan_song[lvmohan_alt] || '';
  }

  function lvmohan_emit() {
    lvmohan_listeners.forEach(function (lvmohan_fn) {
      try {
        lvmohan_fn(lvmohan_state, lvmohan_current());
      } catch (lvmohan_err) {
        console.error('[lvmohan][player]', lvmohan_err);
      }
    });
    lvmohan_renderMini();
  }

  function lvmohan_save() {
    var lvmohan_song = lvmohan_current();
    localStorage.setItem(
      lvmohan_STORE_KEY,
      JSON.stringify({
        list: lvmohan_state.list,
        index: lvmohan_state.index,
        mode: lvmohan_state.mode,
        currentTime: lvmohan_audio.currentTime || 0,
        song: lvmohan_song
      })
    );
  }

  function lvmohan_reportHistory(lvmohan_song) {
    if (!window.lvmohan_api || !window.lvmohan_api.isLogin()) return;
    var lvmohan_id = lvmohan_songField(lvmohan_song, 'lvmohan_id', 'id');
    if (!lvmohan_id) return;
    window.lvmohan_api
      .request('/actions/history', { method: 'POST', body: { lvmohan_song_id: Number(lvmohan_id) } })
      .catch(function () {
        /* 播放历史上报失败不影响播放 */
      });
  }

  function lvmohan_load(lvmohan_song, lvmohan_autoplay) {
    if (!lvmohan_song) return;
    var lvmohan_url = lvmohan_songField(lvmohan_song, 'lvmohan_audio_url', 'audioUrl');
    lvmohan_audio.src = lvmohan_url || '';
    lvmohan_state.duration = Number(lvmohan_songField(lvmohan_song, 'lvmohan_duration', 'duration')) || 0;
    lvmohan_state.currentTime = 0;
    if (lvmohan_autoplay) {
      lvmohan_play();
    }
    lvmohan_reportHistory(lvmohan_song);
    lvmohan_save();
    lvmohan_emit();
  }

  function lvmohan_play() {
    var lvmohan_promise = lvmohan_audio.play();
    if (lvmohan_promise && lvmohan_promise.catch) {
      lvmohan_promise.catch(function () {
        lvmohan_state.playing = false;
        lvmohan_emit();
      });
    }
  }

  function lvmohan_toggle() {
    if (!lvmohan_current()) {
      if (window.lvmohan_ui) window.lvmohan_ui.toast('还没有选择歌曲');
      return;
    }
    if (lvmohan_audio.paused) {
      lvmohan_play();
    } else {
      lvmohan_audio.pause();
    }
  }

  function lvmohan_nextIndex(lvmohan_step) {
    var lvmohan_len = lvmohan_state.list.length;
    if (!lvmohan_len) return -1;
    if (lvmohan_state.mode === 'shuffle') {
      var lvmohan_rand = Math.floor(Math.random() * lvmohan_len);
      if (lvmohan_len > 1 && lvmohan_rand === lvmohan_state.index) {
        lvmohan_rand = (lvmohan_rand + 1) % lvmohan_len;
      }
      return lvmohan_rand;
    }
    return (lvmohan_state.index + lvmohan_step + lvmohan_len) % lvmohan_len;
  }

  function lvmohan_next() {
    var lvmohan_idx = lvmohan_nextIndex(1);
    if (lvmohan_idx < 0) return;
    lvmohan_state.index = lvmohan_idx;
    lvmohan_load(lvmohan_current(), true);
  }

  function lvmohan_prev() {
    var lvmohan_idx = lvmohan_nextIndex(-1);
    if (lvmohan_idx < 0) return;
    lvmohan_state.index = lvmohan_idx;
    lvmohan_load(lvmohan_current(), true);
  }

  function lvmohan_playList(lvmohan_list, lvmohan_startIndex) {
    if (!lvmohan_list || !lvmohan_list.length) {
      if (window.lvmohan_ui) window.lvmohan_ui.toast('列表为空');
      return;
    }
    lvmohan_state.list = lvmohan_list.slice();
    lvmohan_state.index = Math.min(Math.max(0, lvmohan_startIndex || 0), lvmohan_list.length - 1);
    lvmohan_load(lvmohan_current(), true);
  }

  function lvmohan_playSong(lvmohan_song) {
    if (!lvmohan_song) return;
    var lvmohan_id = lvmohan_songField(lvmohan_song, 'lvmohan_id', 'id');
    var lvmohan_exist = -1;
    lvmohan_state.list.forEach(function (lvmohan_item, lvmohan_i) {
      if (String(lvmohan_songField(lvmohan_item, 'lvmohan_id', 'id')) === String(lvmohan_id)) {
        lvmohan_exist = lvmohan_i;
      }
    });
    if (lvmohan_exist >= 0) {
      lvmohan_state.index = lvmohan_exist;
      lvmohan_load(lvmohan_current(), true);
    } else {
      lvmohan_state.list.push(lvmohan_song);
      lvmohan_state.index = lvmohan_state.list.length - 1;
      lvmohan_load(lvmohan_current(), true);
    }
  }

  function lvmohan_seek(lvmohan_ratio) {
    if (!lvmohan_audio.duration) return;
    lvmohan_audio.currentTime = Math.max(0, Math.min(1, lvmohan_ratio)) * lvmohan_audio.duration;
  }

  function lvmohan_setMode(lvmohan_mode) {
    lvmohan_state.mode = lvmohan_mode;
    lvmohan_save();
    lvmohan_emit();
  }

  function lvmohan_cycleMode() {
    var lvmohan_modes = ['loop', 'single', 'shuffle'];
    var lvmohan_idx = lvmohan_modes.indexOf(lvmohan_state.mode);
    lvmohan_setMode(lvmohan_modes[(lvmohan_idx + 1) % lvmohan_modes.length]);
    if (window.lvmohan_ui) {
      window.lvmohan_ui.toast(
        lvmohan_state.mode === 'loop' ? '列表循环' : lvmohan_state.mode === 'single' ? '单曲循环' : '随机播放'
      );
    }
  }

  /* ===== mini 播放器渲染 ===== */
  function lvmohan_renderMini() {
    var lvmohan_node = document.querySelector('[data-lvmohan-mini]');
    if (!lvmohan_node) return;
    var lvmohan_song = lvmohan_current();

    if (!lvmohan_song) {
      lvmohan_node.className = 'lvmohan_mini lvmohan_mini--empty';
      lvmohan_node.innerHTML =
        '<span class="lvmohan_mini__cover" style="background:#eee"></span>' +
        '<span class="lvmohan_mini__main">' +
        '<span class="lvmohan_mini__name">选一首歌，开始今天的循环</span>' +
        '<span class="lvmohan_mini__meta">点击下方 Tab 浏览推荐</span>' +
        '</span>' +
        '<span class="lvmohan_mini__ops">' +
        '<span data-lvmohan-icon="play"></span>' +
        '</span>';
      if (window.lvmohan_renderIcons) window.lvmohan_renderIcons(lvmohan_node);
      return;
    }

    var lvmohan_cover = lvmohan_songField(lvmohan_song, 'lvmohan_cover', 'cover');
    var lvmohan_name = lvmohan_songField(lvmohan_song, 'lvmohan_name', 'name');
    var lvmohan_artist = lvmohan_songField(lvmohan_song, 'lvmohan_artist_name', 'artistName');
    var lvmohan_id = lvmohan_songField(lvmohan_song, 'lvmohan_id', 'id');
    var lvmohan_percent = lvmohan_audio.duration ? (lvmohan_audio.currentTime / lvmohan_audio.duration) * 100 : 0;

    lvmohan_node.className = 'lvmohan_mini' + (lvmohan_state.playing ? ' lvmohan_mini--playing' : '');
    lvmohan_node.innerHTML =
      '<img class="lvmohan_mini__cover" src="' + (lvmohan_cover || '') + '" alt="">' +
      '<span class="lvmohan_mini__main">' +
      '<span class="lvmohan_mini__name">' + (window.lvmohan_ui ? window.lvmohan_ui.escape(lvmohan_name) : lvmohan_name) + '</span>' +
      '<span class="lvmohan_mini__meta">' +
      (window.lvmohan_ui ? window.lvmohan_ui.escape(lvmohan_artist) : lvmohan_artist) +
      '</span>' +
      '</span>' +
      '<span class="lvmohan_mini__ops">' +
      '<span data-lvmohan-mini-toggle data-lvmohan-icon="' + (lvmohan_state.playing ? 'pause' : 'play') + '"></span>' +
      '<span data-lvmohan-mini-next data-lvmohan-icon="next"></span>' +
      '</span>' +
      '<span class="lvmohan_mini__bar"><span class="lvmohan_mini__progress" style="width:' + lvmohan_percent + '%"></span></span>' +
      '<span class="lvmohan_mini__link" data-lvmohan-id="' + lvmohan_id + '"></span>';

    if (window.lvmohan_renderIcons) window.lvmohan_renderIcons(lvmohan_node);
  }

  function lvmohan_bindMini() {
    document.addEventListener('click', function (lvmohan_event) {
      var lvmohan_toggleNode = lvmohan_event.target.closest('[data-lvmohan-mini-toggle]');
      var lvmohan_nextNode = lvmohan_event.target.closest('[data-lvmohan-mini-next]');
      var lvmohan_mini = lvmohan_event.target.closest('[data-lvmohan-mini]');

      if (lvmohan_toggleNode) {
        lvmohan_event.preventDefault();
        lvmohan_event.stopPropagation();
        lvmohan_toggle();
        return;
      }
      if (lvmohan_nextNode) {
        lvmohan_event.preventDefault();
        lvmohan_event.stopPropagation();
        lvmohan_next();
        return;
      }
      if (lvmohan_mini && lvmohan_current()) {
        var lvmohan_link = lvmohan_mini.querySelector('[data-lvmohan-id]');
        var lvmohan_id = lvmohan_link ? lvmohan_link.getAttribute('data-lvmohan-id') : '';
        if (lvmohan_id) {
          location.href = 'song-detail.html?id=' + lvmohan_id;
        }
      }
    });
  }

  /* ===== 音频事件 ===== */
  lvmohan_audio.addEventListener('play', function () {
    lvmohan_state.playing = true;
    lvmohan_emit();
  });
  lvmohan_audio.addEventListener('pause', function () {
    lvmohan_state.playing = false;
    lvmohan_emit();
  });
  lvmohan_audio.addEventListener('timeupdate', function () {
    lvmohan_state.currentTime = lvmohan_audio.currentTime;
    lvmohan_state.duration = lvmohan_audio.duration || lvmohan_state.duration;
    lvmohan_emit();
  });
  lvmohan_audio.addEventListener('ended', function () {
    if (lvmohan_state.mode === 'single') {
      lvmohan_audio.currentTime = 0;
      lvmohan_play();
      return;
    }
    lvmohan_next();
  });
  lvmohan_audio.addEventListener('error', function () {
    if (lvmohan_state.index >= 0 && lvmohan_audio.src) {
      console.error('[lvmohan][player] 音频加载失败：', lvmohan_audio.src);
    }
  });

  /* ===== 恢复上次播放状态 ===== */
  function lvmohan_restore() {
    try {
      var lvmohan_saved = JSON.parse(localStorage.getItem(lvmohan_STORE_KEY) || 'null');
      if (!lvmohan_saved || !lvmohan_saved.song) return;
      lvmohan_state.list = lvmohan_saved.list || [lvmohan_saved.song];
      lvmohan_state.index = lvmohan_saved.index || 0;
      lvmohan_state.mode = lvmohan_saved.mode || 'loop';
      lvmohan_audio.src = lvmohan_songField(lvmohan_saved.song, 'lvmohan_audio_url', 'audioUrl') || '';
      lvmohan_renderMini();
    } catch (lvmohan_err) {
      console.error('[lvmohan][player] 恢复播放状态失败', lvmohan_err);
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    lvmohan_bindMini();
    lvmohan_restore();
    lvmohan_renderMini();
  });

  window.lvmohan_player = {
    audio: lvmohan_audio,
    state: lvmohan_state,
    current: lvmohan_current,
    playList: lvmohan_playList,
    playSong: lvmohan_playSong,
    toggle: lvmohan_toggle,
    next: lvmohan_next,
    prev: lvmohan_prev,
    seek: lvmohan_seek,
    setMode: lvmohan_setMode,
    cycleMode: lvmohan_cycleMode,
    isPlaying: function () {
      return lvmohan_state.playing;
    },
    on: function (lvmohan_fn) {
      lvmohan_listeners.push(lvmohan_fn);
    }
  };
})();
