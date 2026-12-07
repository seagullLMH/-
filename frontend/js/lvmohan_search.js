/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：搜索页逻辑（历史记录 localStorage、热搜榜、关键词高亮、聚合结果、点击播放）
 */

(function () {
  var lvmohan_ui = window.lvmohan_ui;
  var lvmohan_api = window.lvmohan_api;
  var lvmohan_player = window.lvmohan_player;

  var lvmohan_HISTORY_KEY = 'lvmohan_search_history';
  var lvmohan_songs = [];

  var lvmohan_el = {
    input: document.getElementById('lvmohan_search_input'),
    clear: document.getElementById('lvmohan_search_clear'),
    cancel: document.getElementById('lvmohan_search_cancel'),
    history: document.getElementById('lvmohan_search_history'),
    historyBlock: document.getElementById('lvmohan_search_history_block'),
    historyClear: document.getElementById('lvmohan_search_history_clear'),
    hot: document.getElementById('lvmohan_search_hot'),
    def: document.getElementById('lvmohan_search_default'),
    result: document.getElementById('lvmohan_search_result')
  };

  function lvmohan_getHistory() {
    try {
      var lvmohan_list = JSON.parse(localStorage.getItem(lvmohan_HISTORY_KEY) || '[]');
      return Array.isArray(lvmohan_list) ? lvmohan_list : [];
    } catch (lvmohan_err) {
      return [];
    }
  }

  function lvmohan_addHistory(lvmohan_word) {
    var lvmohan_list = lvmohan_getHistory().filter(function (lvmohan_item) {
      return lvmohan_item !== lvmohan_word;
    });
    lvmohan_list.unshift(lvmohan_word);
    localStorage.setItem(lvmohan_HISTORY_KEY, JSON.stringify(lvmohan_list.slice(0, 10)));
    lvmohan_renderHistory();
  }

  function lvmohan_renderHistory() {
    var lvmohan_list = lvmohan_getHistory();
    lvmohan_el.historyBlock.style.display = lvmohan_list.length ? 'block' : 'none';
    lvmohan_el.history.innerHTML = lvmohan_list
      .map(function (lvmohan_word) {
        return '<button class="lvmohan_search-tag" data-lvmohan-word="' + lvmohan_ui.escape(lvmohan_word) + '">' +
          lvmohan_ui.escape(lvmohan_word) + '</button>';
      })
      .join('');
  }

  function lvmohan_renderHot() {
    lvmohan_api
      .request('/recommend/hot?lvmohan_limit=10')
      .then(function (lvmohan_data) {
        var lvmohan_list = lvmohan_data.lvmohan_list || [];
        if (!lvmohan_list.length) {
          lvmohan_el.hot.innerHTML = '<p class="lvmohan_search-empty-tip">暂无热搜数据</p>';
          return;
        }
        lvmohan_el.hot.innerHTML = '<div class="lvmohan_search-hot">' +
          lvmohan_list
            .map(function (lvmohan_song, lvmohan_index) {
              return (
                '<div class="lvmohan_search-hot__item" data-lvmohan-word="' + lvmohan_ui.escape(lvmohan_song.name) + '">' +
                '<span class="lvmohan_search-hot__no">' + (lvmohan_index + 1) + '</span>' +
                '<span class="lvmohan_search-hot__name">' + lvmohan_ui.escape(lvmohan_song.name) + '</span>' +
                '<span class="lvmohan_search-hot__meta">' +
                lvmohan_ui.formatCount(lvmohan_song.playCount || 0) + ' 热度</span>' +
                '</div>'
              );
            })
            .join('') + '</div>';
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][search] 热搜加载失败', lvmohan_err);
        lvmohan_el.hot.innerHTML = '<p class="lvmohan_search-empty-tip">热搜加载失败</p>';
      });
  }

  function lvmohan_mark(lvmohan_text, lvmohan_keyword) {
    var lvmohan_safe = lvmohan_ui.escape(lvmohan_text);
    if (!lvmohan_keyword) return lvmohan_safe;
    var lvmohan_safeWord = lvmohan_ui.escape(lvmohan_keyword).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return lvmohan_safe.replace(new RegExp(lvmohan_safeWord, 'gi'), function (lvmohan_match) {
      return '<span class="lvmohan_search-mark">' + lvmohan_match + '</span>';
    });
  }

  function lvmohan_songRow(lvmohan_song, lvmohan_index, lvmohan_keyword) {
    return (
      '<a class="lvmohan_songrow" href="song-detail.html?id=' + lvmohan_song.lvmohan_id + '" data-lvmohan-result-song="' + lvmohan_index + '">' +
      '<span class="lvmohan_songrow__index">' + (lvmohan_index + 1) + '</span>' +
      '<img class="lvmohan_songrow__cover" src="' + (lvmohan_song.lvmohan_cover || '') + '" alt="" style="width:42px;height:42px;object-fit:cover;border-radius:8px">' +
      '<span class="lvmohan_songrow__main">' +
      '<span class="lvmohan_songrow__name">' + lvmohan_mark(lvmohan_song.lvmohan_name, lvmohan_keyword) + '</span>' +
      '<span class="lvmohan_songrow__meta">' + lvmohan_ui.escape(lvmohan_song.lvmohan_artist_name || '') +
      ' · ' + lvmohan_ui.formatCount(lvmohan_song.lvmohan_play_count || 0) + ' 次播放</span>' +
      '</span>' +
      '<span class="lvmohan_songrow__op"><span data-lvmohan-icon="play"></span></span>' +
      '</a>'
    );
  }

  function lvmohan_showDefault() {
    lvmohan_el.def.style.display = 'block';
    lvmohan_el.result.classList.remove('lvmohan_search-result--show');
    document.title = '搜索 | 网易云音乐';
  }

  function lvmohan_search(lvmohan_keyword) {
    var lvmohan_word = String(lvmohan_keyword || '').trim();
    lvmohan_el.clear.classList.toggle('lvmohan_searchbar__clear--show', Boolean(lvmohan_word));

    if (!lvmohan_word) {
      lvmohan_showDefault();
      return;
    }

    lvmohan_el.def.style.display = 'none';
    lvmohan_el.result.classList.add('lvmohan_search-result--show');
    lvmohan_el.result.innerHTML = '<div style="padding:20px">' + lvmohan_ui.skeletonHTML(3) + '</div>';

    lvmohan_api
      .request('/search?lvmohan_keyword=' + encodeURIComponent(lvmohan_word))
      .then(function (lvmohan_data) {
        lvmohan_songs = lvmohan_data.lvmohan_songs || [];
        var lvmohan_playlists = lvmohan_data.lvmohan_playlists || [];
        var lvmohan_artists = lvmohan_data.lvmohan_artists || [];
        document.title = lvmohan_word + ' - 搜索 | 网易云音乐';

        if (!lvmohan_data.lvmohan_total) {
          lvmohan_el.result.innerHTML = lvmohan_ui.emptyHTML('没有找到「' + lvmohan_word + '」相关内容');
          return;
        }

        var lvmohan_html = '';

        if (lvmohan_songs.length) {
          lvmohan_html +=
            '<div class="lvmohan_search-group"><h2 class="lvmohan_search-group__title">单曲<span>' +
            lvmohan_songs.length + ' 首</span></h2>' +
            lvmohan_songs.map(function (lvmohan_song, lvmohan_index) {
              return lvmohan_songRow(lvmohan_song, lvmohan_index, lvmohan_word);
            }).join('') + '</div>';
        }

        if (lvmohan_playlists.length) {
          lvmohan_html +=
            '<div class="lvmohan_search-group"><h2 class="lvmohan_search-group__title">歌单<span>' +
            lvmohan_playlists.length + ' 个</span></h2>' +
            lvmohan_playlists.map(function (lvmohan_item) {
              return (
                '<a class="lvmohan_search-pl" href="playlist-detail.html?id=' + lvmohan_item.lvmohan_id + '">' +
                '<img src="' + (lvmohan_item.lvmohan_cover || '') + '" alt="">' +
                '<span class="lvmohan_search-pl__main">' +
                '<span class="lvmohan_search-pl__name">' + lvmohan_mark(lvmohan_item.lvmohan_name, lvmohan_word) + '</span>' +
                '<span class="lvmohan_search-pl__meta">' + (lvmohan_item.lvmohan_song_count || 0) + ' 首 · ' +
                lvmohan_ui.escape(lvmohan_item.lvmohan_tags || '') + '</span>' +
                '</span>' +
                '</a>'
              );
            }).join('') + '</div>';
        }

        if (lvmohan_artists.length) {
          lvmohan_html +=
            '<div class="lvmohan_search-group"><h2 class="lvmohan_search-group__title">歌手<span>' +
            lvmohan_artists.length + ' 位</span></h2>' +
            lvmohan_artists.map(function (lvmohan_artist) {
              return (
                '<div class="lvmohan_search-artist">' +
                '<img src="' + (lvmohan_artist.lvmohan_avatar || '') + '" alt="">' +
                '<span class="lvmohan_search-artist__main">' +
                '<span class="lvmohan_search-artist__name">' + lvmohan_mark(lvmohan_artist.lvmohan_name, lvmohan_word) + '</span>' +
                '<span class="lvmohan_search-artist__meta">' +
                lvmohan_ui.escape(lvmohan_artist.lvmohan_region || '') + ' · ' +
                lvmohan_ui.formatCount(lvmohan_artist.lvmohan_fans_count || 0) + ' 粉丝</span>' +
                '</span>' +
                '</div>'
              );
            }).join('') + '</div>';
        }

        lvmohan_el.result.innerHTML = lvmohan_html;
        window.lvmohan_renderIcons(lvmohan_el.result);
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][search] 搜索失败', lvmohan_err);
        lvmohan_el.result.innerHTML = lvmohan_ui.emptyHTML(lvmohan_err.msg || '搜索失败');
      });
  }

  var lvmohan_debounced = lvmohan_ui.debounce(function () {
    var lvmohan_word = lvmohan_el.input.value.trim();
    if (lvmohan_word) {
      lvmohan_search(lvmohan_word);
    } else {
      lvmohan_showDefault();
    }
  }, 350);

  lvmohan_el.input.addEventListener('input', function () {
    lvmohan_el.clear.classList.toggle('lvmohan_searchbar__clear--show', Boolean(lvmohan_el.input.value));
    lvmohan_debounced();
  });

  lvmohan_el.input.addEventListener('keydown', function (lvmohan_event) {
    if (lvmohan_event.key !== 'Enter') return;
    var lvmohan_word = lvmohan_el.input.value.trim();
    if (!lvmohan_word) return;
    lvmohan_addHistory(lvmohan_word);
    lvmohan_search(lvmohan_word);
  });

  lvmohan_el.clear.addEventListener('click', function () {
    lvmohan_el.input.value = '';
    lvmohan_el.clear.classList.remove('lvmohan_searchbar__clear--show');
    lvmohan_showDefault();
    lvmohan_el.input.focus();
  });

  lvmohan_el.cancel.addEventListener('click', function () {
    if (history.length > 1) {
      history.back();
    } else {
      location.href = 'index.html';
    }
  });

  lvmohan_el.historyClear.addEventListener('click', function () {
    localStorage.removeItem(lvmohan_HISTORY_KEY);
    lvmohan_renderHistory();
    lvmohan_ui.toast('搜索历史已清空');
  });

  document.addEventListener('click', function (lvmohan_event) {
    var lvmohan_quickNode = lvmohan_event.target.closest('[data-lvmohan-quick]');
    if (lvmohan_quickNode) {
      lvmohan_event.preventDefault();
      var lvmohan_quickWord = lvmohan_quickNode.getAttribute('data-lvmohan-quick');
      lvmohan_el.input.value = lvmohan_quickWord;
      lvmohan_addHistory(lvmohan_quickWord);
      lvmohan_search(lvmohan_quickWord);
      return;
    }

    var lvmohan_wordNode = lvmohan_event.target.closest('[data-lvmohan-word]');
    if (lvmohan_wordNode) {
      var lvmohan_word = lvmohan_wordNode.getAttribute('data-lvmohan-word');
      lvmohan_el.input.value = lvmohan_word;
      lvmohan_addHistory(lvmohan_word);
      lvmohan_search(lvmohan_word);
      return;
    }

    var lvmohan_songNode = lvmohan_event.target.closest('[data-lvmohan-result-song]');
    if (lvmohan_songNode) {
      var lvmohan_index = Number(lvmohan_songNode.getAttribute('data-lvmohan-result-song'));
      lvmohan_event.preventDefault();
      lvmohan_player.playList(lvmohan_songs, lvmohan_index);
      lvmohan_ui.toast('正在播放：' + lvmohan_songs[lvmohan_index].lvmohan_name);
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    // 背景涟漪：点击/触摸时扩散的同心圆（Canvas 动画）
    var lvmohan_bgCanvas = document.getElementById('lvmohan_search_canvas');
    if (lvmohan_bgCanvas && window.lvmohan_canvas) {
      window.lvmohan_canvas.ripple(lvmohan_bgCanvas, { lvmohan_color: '242, 59, 59' });
    }

    lvmohan_renderHistory();
    lvmohan_renderHot();
    lvmohan_el.input.focus();
  });
})();
