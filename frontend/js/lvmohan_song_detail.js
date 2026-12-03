/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌曲详情页逻辑（唱片旋转、歌词逐行滚动、播放控制、点赞、评论、AI 乐评、相似歌曲）
 */

(function () {
  var lvmohan_id = window.lvmohan_ui.qs('id');
  var lvmohan_song = null;
  var lvmohan_lyricTimes = [];
  var lvmohan_activeLine = -1;
  var lvmohan_liked = false;
  var lvmohan_liking = false;

  var lvmohan_el = {
    title: document.getElementById('lvmohan_sd_title'),
    ring: document.getElementById('lvmohan_sd_ring'),
    cover: document.getElementById('lvmohan_sd_cover'),
    name: document.getElementById('lvmohan_sd_name'),
    artist: document.getElementById('lvmohan_sd_artist'),
    album: document.getElementById('lvmohan_sd_album'),
    lyricInner: document.getElementById('lvmohan_sd_lyric_inner'),
    lyric: document.getElementById('lvmohan_sd_lyric'),
    bar: document.getElementById('lvmohan_sd_bar'),
    played: document.getElementById('lvmohan_sd_played'),
    dot: document.getElementById('lvmohan_sd_dot'),
    current: document.getElementById('lvmohan_sd_current'),
    duration: document.getElementById('lvmohan_sd_duration'),
    mode: document.getElementById('lvmohan_sd_mode'),
    prev: document.getElementById('lvmohan_sd_prev'),
    play: document.getElementById('lvmohan_sd_play'),
    next: document.getElementById('lvmohan_sd_next'),
    list: document.getElementById('lvmohan_sd_list'),
    like: document.getElementById('lvmohan_sd_like'),
    likeText: document.getElementById('lvmohan_sd_like_text'),
    commentCount: document.getElementById('lvmohan_sd_comment_count'),
    commentTotal: document.getElementById('lvmohan_sd_comment_total'),
    commentJump: document.getElementById('lvmohan_sd_comment_jump'),
    commentInput: document.getElementById('lvmohan_sd_comment_input'),
    commentSend: document.getElementById('lvmohan_sd_comment_send'),
    commentList: document.getElementById('lvmohan_sd_comment_list'),
    similar: document.getElementById('lvmohan_sd_similar'),
    ai: document.getElementById('lvmohan_sd_ai'),
    aiMask: document.getElementById('lvmohan_sd_ai_mask'),
    aiText: document.getElementById('lvmohan_sd_ai_text'),
    aiMeta: document.getElementById('lvmohan_sd_ai_meta'),
    aiClose: document.getElementById('lvmohan_sd_ai_close'),
    share: document.getElementById('lvmohan_sd_share'),
    more: document.getElementById('lvmohan_sd_more'),
    main: document.getElementById('lvmohan_main')
  };

  /* ===== 歌词：把纯文本歌词按行均分到时间轴上 ===== */
  function lvmohan_renderLyric() {
    var lvmohan_lines = String(lvmohan_song.lvmohan_lyric || '')
      .split('\n')
      .map(function (lvmohan_line) {
        return lvmohan_line.trim();
      })
      .filter(Boolean);

    if (!lvmohan_lines.length) {
      lvmohan_lines = ['纯音乐，请欣赏'];
    }

    var lvmohan_total = Number(lvmohan_song.lvmohan_duration) || 200;
    lvmohan_lyricTimes = lvmohan_lines.map(function (lvmohan_line, lvmohan_index) {
      return (lvmohan_total / lvmohan_lines.length) * lvmohan_index;
    });

    lvmohan_el.lyricInner.innerHTML = lvmohan_lines
      .map(function (lvmohan_line) {
        return '<div class="lvmohan_sd-lyric__line">' + window.lvmohan_ui.escape(lvmohan_line) + '</div>';
      })
      .join('');
    lvmohan_activeLine = -1;
  }

  function lvmohan_syncLyric(lvmohan_time) {
    var lvmohan_line = 0;
    for (var lvmohan_i = 0; lvmohan_i < lvmohan_lyricTimes.length; lvmohan_i++) {
      if (lvmohan_time >= lvmohan_lyricTimes[lvmohan_i]) lvmohan_line = lvmohan_i;
    }
    if (lvmohan_line === lvmohan_activeLine) return;
    lvmohan_activeLine = lvmohan_line;

    var lvmohan_nodes = lvmohan_el.lyricInner.querySelectorAll('.lvmohan_sd-lyric__line');
    Array.prototype.forEach.call(lvmohan_nodes, function (lvmohan_node, lvmohan_i) {
      lvmohan_node.classList.toggle('lvmohan_sd-lyric__line--active', lvmohan_i === lvmohan_line);
    });
    lvmohan_el.lyricInner.style.transform = 'translateY(' + (66 - lvmohan_line * 33) + 'px)';
  }

  var lvmohan_playingCache = null;
  var lvmohan_modeCache = '';

  /* ===== 播放状态同步 ===== */
  function lvmohan_syncPlayer(lvmohan_state) {
    var lvmohan_isCurrent =
      lvmohan_song && String(lvmohan_state.list[lvmohan_state.index] && lvmohan_state.list[lvmohan_state.index].lvmohan_id) === String(lvmohan_song.lvmohan_id);

    var lvmohan_playing = Boolean(lvmohan_state.playing && lvmohan_isCurrent);
    lvmohan_el.ring.classList.toggle('lvmohan_sd-disc__ring--playing', lvmohan_playing);
    if (lvmohan_playing !== lvmohan_playingCache) {
      lvmohan_playingCache = lvmohan_playing;
      lvmohan_el.play.innerHTML = window.lvmohan_icon(lvmohan_playing ? 'pause' : 'play');
    }

    var lvmohan_duration = lvmohan_isCurrent ? lvmohan_state.duration || 0 : Number(lvmohan_song.lvmohan_duration) || 0;
    var lvmohan_now = lvmohan_isCurrent ? lvmohan_state.currentTime || 0 : 0;
    var lvmohan_percent = lvmohan_duration ? Math.min(100, (lvmohan_now / lvmohan_duration) * 100) : 0;

    lvmohan_el.played.style.width = lvmohan_percent + '%';
    lvmohan_el.dot.style.left = lvmohan_percent + '%';
    lvmohan_el.current.textContent = window.lvmohan_ui.formatDuration(lvmohan_now);
    lvmohan_el.duration.textContent = window.lvmohan_ui.formatDuration(lvmohan_duration);

    if (lvmohan_isCurrent) {
      lvmohan_syncLyric(lvmohan_now);
    }

    var lvmohan_mode = lvmohan_state.mode || 'loop';
    if (lvmohan_mode !== lvmohan_modeCache) {
      lvmohan_modeCache = lvmohan_mode;
      lvmohan_el.mode.innerHTML = window.lvmohan_icon(
        lvmohan_mode === 'single' ? 'single' : lvmohan_mode === 'shuffle' ? 'shuffle' : 'loop'
      );
    }
  }

  /* ===== 详情渲染 ===== */
  function lvmohan_render() {
    document.title = lvmohan_song.lvmohan_name + ' - ' + (lvmohan_song.lvmohan_artist_name || '') + ' | 网易云音乐';
    lvmohan_el.title.textContent = '正在播放';
    lvmohan_el.cover.src = lvmohan_song.lvmohan_cover || '';
    lvmohan_el.name.textContent = lvmohan_song.lvmohan_name;
    lvmohan_el.artist.textContent = lvmohan_song.lvmohan_artist_name || '未知歌手';
    lvmohan_el.album.textContent = lvmohan_song.lvmohan_album_name || '单曲';
    lvmohan_el.commentCount.textContent = lvmohan_song.lvmohan_comment_count || 0;
    lvmohan_el.commentTotal.textContent = (lvmohan_song.lvmohan_comment_count || 0) + ' 条';

    lvmohan_liked = Boolean(lvmohan_song.lvmohan_is_liked);
    lvmohan_syncLike();
    lvmohan_renderLyric();
    lvmohan_syncPlayer(window.lvmohan_player.state);
  }

  function lvmohan_syncLike() {
    lvmohan_el.like.classList.toggle('lvmohan_sd-action--active', lvmohan_liked);
    lvmohan_el.likeText.textContent = lvmohan_liked ? '已赞' : '点赞';
  }

  /* ===== 相似歌曲 ===== */
  function lvmohan_loadSimilar() {
    window.lvmohan_api
      .request('/recommend/similar/' + lvmohan_id + '?lvmohan_limit=5')
      .then(function (lvmohan_data) {
        var lvmohan_list = lvmohan_data.lvmohan_list || [];
        if (!lvmohan_list.length) {
          lvmohan_el.similar.innerHTML = window.lvmohan_ui.emptyHTML('暂无相似歌曲');
          return;
        }
        lvmohan_el.similar.innerHTML = lvmohan_list
          .map(function (lvmohan_item) {
            return (
              '<div class="lvmohan_sd-similar-item" data-lvmohan-sim-id="' + lvmohan_item.id + '">' +
              '<img src="' + (lvmohan_item.cover || '') + '" alt="">' +
              '<span class="lvmohan_sd-similar-item__main">' +
              '<span class="lvmohan_sd-similar-item__name">' + window.lvmohan_ui.escape(lvmohan_item.name) + '</span>' +
              '<span class="lvmohan_sd-similar-item__meta">' +
              window.lvmohan_ui.escape(lvmohan_item.artistName || '') + ' · ' +
              window.lvmohan_ui.escape(lvmohan_item.lvmohan_reason || '') +
              '</span>' +
              '</span>' +
              '<span class="lvmohan_sd-similar-item__score">' + lvmohan_item.lvmohan_score + '</span>' +
              '</div>'
            );
          })
          .join('');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][song] 相似歌曲加载失败', lvmohan_err);
        lvmohan_el.similar.innerHTML = window.lvmohan_ui.emptyHTML('相似歌曲加载失败');
      });
  }

  /* ===== 评论 ===== */
  function lvmohan_commentHTML(lvmohan_item) {
    return (
      '<div class="lvmohan_sd-comment">' +
      '<img class="lvmohan_avatar" src="' + (lvmohan_item.lvmohan_avatar || '/images/avatars/lvmohan_avatar_01.jpg') + '" alt="">' +
      '<div class="lvmohan_sd-comment__main">' +
      '<div class="lvmohan_sd-comment__head">' +
      '<span class="lvmohan_sd-comment__nick">' + window.lvmohan_ui.escape(lvmohan_item.lvmohan_nickname || '网易云用户') + '</span>' +
      '<span>' + String(lvmohan_item.lvmohan_created_at || '').slice(5, 16).replace('T', ' ') + '</span>' +
      '</div>' +
      '<div class="lvmohan_sd-comment__content">' + window.lvmohan_ui.escape(lvmohan_item.lvmohan_content) + '</div>' +
      '</div>' +
      '</div>'
    );
  }

  function lvmohan_loadComments() {
    window.lvmohan_api
      .request('/comments?lvmohan_song_id=' + lvmohan_id)
      .then(function (lvmohan_data) {
        var lvmohan_list = lvmohan_data.lvmohan_list || [];
        lvmohan_el.commentTotal.textContent = lvmohan_list.length + ' 条';
        lvmohan_el.commentCount.textContent = lvmohan_list.length;
        lvmohan_el.commentList.innerHTML = lvmohan_list.length
          ? lvmohan_list.map(lvmohan_commentHTML).join('')
          : window.lvmohan_ui.emptyHTML('还没有评论，来抢沙发');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][song] 评论加载失败', lvmohan_err);
        lvmohan_el.commentList.innerHTML = window.lvmohan_ui.emptyHTML('评论加载失败');
      });
  }

  /* ===== 加载歌曲 ===== */
  function lvmohan_load() {
    if (!lvmohan_id) {
      lvmohan_el.name.textContent = '缺少歌曲 id';
      return;
    }
    window.lvmohan_api
      .request('/songs/' + lvmohan_id)
      .then(function (lvmohan_data) {
        lvmohan_song = lvmohan_data;
        lvmohan_render();
        lvmohan_loadSimilar();
        lvmohan_loadComments();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][song] 歌曲加载失败', lvmohan_err);
        lvmohan_el.name.textContent = lvmohan_err.msg || '歌曲加载失败';
      });
  }

  /* ===== 事件绑定 ===== */
  lvmohan_el.play.addEventListener('click', function () {
    if (!lvmohan_song) return;
    var lvmohan_current = window.lvmohan_player.current();
    if (lvmohan_current && String(lvmohan_current.lvmohan_id) === String(lvmohan_song.lvmohan_id)) {
      window.lvmohan_player.toggle();
    } else {
      window.lvmohan_player.playSong(lvmohan_song);
    }
  });

  lvmohan_el.prev.addEventListener('click', function () {
    window.lvmohan_player.prev();
  });

  lvmohan_el.next.addEventListener('click', function () {
    window.lvmohan_player.next();
  });

  lvmohan_el.mode.addEventListener('click', function () {
    window.lvmohan_player.cycleMode();
  });

  lvmohan_el.list.addEventListener('click', function () {
    var lvmohan_list = window.lvmohan_player.state.list || [];
    window.lvmohan_ui.toast(lvmohan_list.length ? '播放列表共 ' + lvmohan_list.length + ' 首' : '播放列表为空');
  });

  lvmohan_el.bar.addEventListener('click', function (lvmohan_event) {
    var lvmohan_rect = lvmohan_el.bar.getBoundingClientRect();
    var lvmohan_ratio = (lvmohan_event.clientX - lvmohan_rect.left) / lvmohan_rect.width;
    window.lvmohan_player.seek(lvmohan_ratio);
    if (lvmohan_song) {
      lvmohan_syncLyric((Number(lvmohan_song.lvmohan_duration) || 0) * lvmohan_ratio);
    }
  });

  lvmohan_el.like.addEventListener('click', function () {
    if (!window.lvmohan_api.isLogin()) {
      window.lvmohan_ui.toast('登录后可以点赞');
      setTimeout(function () {
        location.href = 'login.html?lvmohan_redirect=' + encodeURIComponent('song-detail.html?id=' + lvmohan_id);
      }, 700);
      return;
    }
    if (lvmohan_liking) return;
    lvmohan_liking = true;
    window.lvmohan_api
      .request('/actions/toggle', {
        method: 'POST',
        body: { lvmohan_target_type: 'song', lvmohan_target_id: Number(lvmohan_id), lvmohan_action_type: 'like' }
      })
      .then(function (lvmohan_data) {
        lvmohan_liked = Boolean(lvmohan_data.lvmohan_active);
        lvmohan_syncLike();
        lvmohan_el.like.classList.add('lvmohan_pop');
        setTimeout(function () {
          lvmohan_el.like.classList.remove('lvmohan_pop');
        }, 420);
        window.lvmohan_ui.toast(lvmohan_liked ? '已加入我喜欢的音乐' : '已取消点赞');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][song] 点赞失败', lvmohan_err);
        window.lvmohan_ui.toast(lvmohan_err.msg || '操作失败');
      })
      .then(function () {
        lvmohan_liking = false;
      });
  });

  lvmohan_el.commentJump.addEventListener('click', function () {
    document.getElementById('lvmohan_sd_comments').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  lvmohan_el.commentSend.addEventListener('click', function () {
    var lvmohan_content = lvmohan_el.commentInput.value.trim();
    if (!lvmohan_content) {
      window.lvmohan_ui.toast('评论内容不能为空');
      return;
    }
    if (!window.lvmohan_api.isLogin()) {
      window.lvmohan_ui.toast('登录后才能发表评论');
      setTimeout(function () {
        location.href = 'login.html?lvmohan_redirect=' + encodeURIComponent('song-detail.html?id=' + lvmohan_id);
      }, 700);
      return;
    }
    lvmohan_el.commentSend.disabled = true;
    window.lvmohan_api
      .request('/comments', {
        method: 'POST',
        body: { lvmohan_song_id: Number(lvmohan_id), lvmohan_content: lvmohan_content }
      })
      .then(function (lvmohan_data) {
        lvmohan_el.commentInput.value = '';
        if (lvmohan_el.commentList.querySelector('.lvmohan_empty')) {
          lvmohan_el.commentList.innerHTML = '';
        }
        lvmohan_el.commentList.insertAdjacentHTML('afterbegin', lvmohan_commentHTML(lvmohan_data));
        window.lvmohan_ui.toast('评论发表成功');
        lvmohan_loadComments();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][song] 评论失败', lvmohan_err);
        window.lvmohan_ui.toast(lvmohan_err.msg || '评论失败');
      })
      .then(function () {
        lvmohan_el.commentSend.disabled = false;
      });
  });

  lvmohan_el.similar.addEventListener('click', function (lvmohan_event) {
    var lvmohan_node = lvmohan_event.target.closest('[data-lvmohan-sim-id]');
    if (!lvmohan_node) return;
    location.href = 'song-detail.html?id=' + lvmohan_node.getAttribute('data-lvmohan-sim-id');
  });

  lvmohan_el.ai.addEventListener('click', function () {
    if (!lvmohan_song) return;
    lvmohan_el.aiMask.classList.add('lvmohan_mask--show');
    lvmohan_el.aiText.textContent = '正在请 AI 听这首歌…';
    lvmohan_el.aiMeta.textContent = '';
    window.lvmohan_api
      .request('/ai/review', { method: 'POST', body: { lvmohan_song_id: Number(lvmohan_id) } })
      .then(function (lvmohan_data) {
        lvmohan_el.aiText.textContent = lvmohan_data.lvmohan_review || 'AI 暂时没有写出乐评';
        lvmohan_el.aiMeta.textContent =
          '模型：' + (lvmohan_data.lvmohan_model || '') +
          ' · 来源：' + (lvmohan_data.lvmohan_source === 'llm' ? '大模型实时生成' : '本地模板（未配置 API Key）');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][song] AI 乐评失败', lvmohan_err);
        lvmohan_el.aiText.textContent = lvmohan_err.msg || 'AI 乐评生成失败，请稍后再试';
      });
  });

  lvmohan_el.aiClose.addEventListener('click', function () {
    lvmohan_el.aiMask.classList.remove('lvmohan_mask--show');
  });

  lvmohan_el.aiMask.addEventListener('click', function (lvmohan_event) {
    if (lvmohan_event.target === lvmohan_el.aiMask) {
      lvmohan_el.aiMask.classList.remove('lvmohan_mask--show');
    }
  });

  lvmohan_el.share.addEventListener('click', function () {
    var lvmohan_url = location.origin + '/song-detail.html?id=' + lvmohan_id;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(lvmohan_url).then(function () {
        window.lvmohan_ui.toast('歌曲链接已复制');
      });
    } else {
      window.lvmohan_ui.toast('歌曲链接：' + lvmohan_url);
    }
  });

  lvmohan_el.more.addEventListener('click', function () {
    window.lvmohan_ui.toast('更多操作：下载 / 收藏 / 分享（课程演示）');
  });

  document.addEventListener('DOMContentLoaded', function () {
    window.lvmohan_ui.renderTabbar('index');
    window.lvmohan_player.on(function (lvmohan_state) {
      if (lvmohan_song) lvmohan_syncPlayer(lvmohan_state);
    });
    lvmohan_load();
  });
})();
