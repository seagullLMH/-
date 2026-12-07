/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页（推荐流）逻辑。并发拉取 banner / 每日推荐 / 歌单 / 热歌 / 歌手，
 *       按区块渲染；含频道切换、分页滑动、横向轨道、侧边抽屉、
 *       胶囊播放条联动与滚动淡入。接口异常时降级到内置演示数据，保证页面不空。
 */

(function () {
  var lvmohan_api = window.lvmohan_api;
  var lvmohan_ui = window.lvmohan_ui;
  var lvmohan_player = window.lvmohan_player;

  // 演示兜底数据（后端未启动 / 接口异常时用）
  var lvmohan_FALLBACK = {
    songs: [
      { lvmohan_id: 5, lvmohan_name: '山海邮局', lvmohan_artist_name: '苏念', lvmohan_cover: '/images/covers/lvmohan_cover_05.jpg', lvmohan_play_count: 1874200, lvmohan_category: '流行' },
      { lvmohan_id: 8, lvmohan_name: '逆风奔跑', lvmohan_artist_name: '江迟', lvmohan_cover: '/images/covers/lvmohan_cover_08.jpg', lvmohan_play_count: 1328000, lvmohan_category: '摇滚' },
      { lvmohan_id: 3, lvmohan_name: '晚风与你', lvmohan_artist_name: '林晚风', lvmohan_cover: '/images/covers/lvmohan_cover_03.jpg', lvmohan_play_count: 986000, lvmohan_category: '民谣' }
    ],
    playlists: [
      { lvmohan_id: 1, lvmohan_name: '深夜治愈歌单', lvmohan_cover: '/images/covers/lvmohan_pl_01.jpg', lvmohan_tags: '治愈,助眠', lvmohan_play_count: 1284000, lvmohan_song_count: 3 },
      { lvmohan_id: 3, lvmohan_name: '华语流行热歌', lvmohan_cover: '/images/covers/lvmohan_pl_03.jpg', lvmohan_tags: '流行,热歌', lvmohan_play_count: 923000, lvmohan_song_count: 3 },
      { lvmohan_id: 5, lvmohan_name: '晚安，好梦', lvmohan_cover: '/images/covers/lvmohan_pl_05.jpg', lvmohan_tags: '治愈', lvmohan_play_count: 761000, lvmohan_song_count: 3 }
    ]
  };

  function lvmohan_esc(lvmohan_str) {
    return lvmohan_ui && lvmohan_ui.escape ? lvmohan_ui.escape(lvmohan_str) : String(lvmohan_str || '');
  }

  function lvmohan_count(lvmohan_num) {
    if (lvmohan_ui && lvmohan_ui.formatCount) return lvmohan_ui.formatCount(lvmohan_num);
    var lvmohan_n = Number(lvmohan_num) || 0;
    if (lvmohan_n >= 100000000) return (lvmohan_n / 100000000).toFixed(1) + '亿';
    if (lvmohan_n >= 10000) return (lvmohan_n / 10000).toFixed(1) + '万';
    return String(lvmohan_n);
  }

  /** 字体图标 */
  function lvmohan_iconHTML(lvmohan_name) {
    return '<i class="lvmohan_icon lvmohan-icon-' + lvmohan_name + '"></i>';
  }

  /**
   * 统一歌曲字段。
   * 推荐接口（/recommend/*）返回的是 id / name / cover / artistName 这种短字段，
   * 而歌曲接口（/songs/*）返回 lvmohan_ 前缀字段，这里统一成前缀版本，
   * 避免同一条渲染逻辑出现「封面 404、歌手空缺」。
   */
  function lvmohan_normSong(lvmohan_song) {
    if (!lvmohan_song) return null;
    return {
      lvmohan_id: lvmohan_song.lvmohan_id || lvmohan_song.id,
      lvmohan_name: lvmohan_song.lvmohan_name || lvmohan_song.name || '',
      lvmohan_cover: lvmohan_song.lvmohan_cover || lvmohan_song.cover || '',
      lvmohan_artist_name:
        lvmohan_song.lvmohan_artist_name || lvmohan_song.artistName || lvmohan_song.lvmohan_artist || '未知歌手',
      lvmohan_play_count: lvmohan_song.lvmohan_play_count || lvmohan_song.playCount || 0,
      lvmohan_category: lvmohan_song.lvmohan_category || lvmohan_song.category || '',
      lvmohan_audio_url: lvmohan_song.lvmohan_audio_url || lvmohan_song.audioUrl || '',
      lvmohan_duration: lvmohan_song.lvmohan_duration || lvmohan_song.duration || 0
    };
  }

  /* ---------------- 2. 歌曲行 ---------------- */
  function lvmohan_songHTML(lvmohan_song) {
    var lvmohan_tag = '';
    var lvmohan_cat = lvmohan_song.lvmohan_category || '';
    if (lvmohan_cat) {
      lvmohan_tag = '<span class="lvmohan_song__tag">' + lvmohan_esc(lvmohan_cat) + '热门</span>';
    } else if (lvmohan_song.lvmohan_play_count > 1000000) {
      lvmohan_tag = '<span class="lvmohan_song__tag">百万收藏</span>';
    }

    return (
      '<div class="lvmohan_song" data-lvmohan-song="' + Number(lvmohan_song.lvmohan_id || 0) + '">' +
      '<img class="lvmohan_song__cover" src="' + lvmohan_esc(lvmohan_song.lvmohan_cover || '') + '" alt="" loading="lazy" />' +
      '<div class="lvmohan_song__main">' +
      '<span class="lvmohan_song__name">' + lvmohan_esc(lvmohan_song.lvmohan_name) + '</span>' +
      '<span class="lvmohan_song__meta">' +
      lvmohan_tag +
      '<span class="lvmohan_song__artist">' + lvmohan_esc(lvmohan_song.lvmohan_artist_name || '未知歌手') + '</span>' +
      '</span></div>' +
      '<button class="lvmohan_song__play" type="button" aria-label="播放">' + lvmohan_iconHTML('play') + '</button>' +
      '</div>'
    );
  }

  /** 分页渲染：一页 3 首，右侧露出下一页封面（与 App 一致） */
  function lvmohan_renderPager(lvmohan_box, lvmohan_songs) {
    if (!lvmohan_box || !lvmohan_songs || !lvmohan_songs.length) return;
    var lvmohan_pageSize = 3;
    var lvmohan_html = '';
    for (var lvmohan_i = 0; lvmohan_i < lvmohan_songs.length; lvmohan_i += lvmohan_pageSize) {
      var lvmohan_group = lvmohan_songs.slice(lvmohan_i, lvmohan_i + lvmohan_pageSize);
      lvmohan_html += '<div class="lvmohan_pager__page">' + lvmohan_group.map(lvmohan_songHTML).join('') + '</div>';
    }
    lvmohan_box.innerHTML = lvmohan_html;
  }

  /* ---------------- 3. 歌单 / 趋势轨道 ---------------- */
  function lvmohan_trackItemHTML(lvmohan_item, lvmohan_opts) {
    var lvmohan_o = lvmohan_opts || {};
    var lvmohan_tag = lvmohan_o.tag ? '<span class="lvmohan_track__tag">' + lvmohan_esc(lvmohan_o.tag) + '</span>' : '';
    var lvmohan_countHTML =
      lvmohan_o.showCount === false
        ? ''
        : '<span class="lvmohan_track__count">' + lvmohan_iconHTML('headset') + lvmohan_count(lvmohan_item.lvmohan_play_count) + '</span>';

    return (
      '<a class="lvmohan_track__item" href="' + (lvmohan_o.href || 'javascript:;') + '">' +
      '<div class="lvmohan_track__box">' +
      '<img src="' + lvmohan_esc(lvmohan_item.lvmohan_cover || '') + '" alt="" loading="lazy" />' +
      lvmohan_countHTML + lvmohan_tag +
      '<span class="lvmohan_track__play">' + lvmohan_iconHTML('play') + '</span>' +
      '</div>' +
      '<span class="lvmohan_track__name">' + lvmohan_esc(lvmohan_item.lvmohan_name) + '</span>' +
      '</a>'
    );
  }

  function lvmohan_renderPlaylistTrack(lvmohan_id, lvmohan_list, lvmohan_tagField) {
    var lvmohan_box = document.getElementById(lvmohan_id);
    if (!lvmohan_box || !lvmohan_list || !lvmohan_list.length) return;
    lvmohan_box.innerHTML = lvmohan_list
      .map(function (lvmohan_item) {
        var lvmohan_tag = lvmohan_tagField ? String(lvmohan_item[lvmohan_tagField] || '').split(',')[0] : '';
        return lvmohan_trackItemHTML(lvmohan_item, {
          tag: lvmohan_tag,
          href: 'playlist-detail.html?id=' + lvmohan_item.lvmohan_id
        });
      })
      .join('');
  }

  /* ---------------- 4. 排行榜 ---------------- */
  function lvmohan_renderRank(lvmohan_list) {
    var lvmohan_box = document.getElementById('lvmohan_rank_track');
    if (!lvmohan_box) return;

    var lvmohan_themes = ['', 'lvmohan_rankcard__bg--blue', 'lvmohan_rankcard__bg--dark'];
    var lvmohan_names = ['飙升榜', '热歌榜', '新歌榜'];

    lvmohan_box.innerHTML = lvmohan_names
      .map(function (lvmohan_name, lvmohan_i) {
        var lvmohan_pl = lvmohan_list[lvmohan_i] || {};
        var lvmohan_sum = lvmohan_pl.lvmohan_play_count ? lvmohan_count(lvmohan_pl.lvmohan_play_count) : '—';
        return (
          '<a class="lvmohan_track__item" href="rank.html">' +
          '<div class="lvmohan_rankcard">' +
          '<span class="lvmohan_rankcard__bg ' + lvmohan_themes[lvmohan_i] + '"></span>' +
          '<span class="lvmohan_rankcard__count">' + lvmohan_iconHTML('headset') + ' ' + lvmohan_sum + '</span>' +
          '<span class="lvmohan_rankcard__name">' + lvmohan_name + '</span>' +
          '<span class="lvmohan_track__play">' + lvmohan_iconHTML('play') + '</span>' +
          '</div></a>'
        );
      })
      .join('');
  }

  /* ---------------- 5. 艺人新动向 ---------------- */
  function lvmohan_renderArtists(lvmohan_list) {
    var lvmohan_box = document.getElementById('lvmohan_artist_track');
    if (!lvmohan_box || !lvmohan_list || !lvmohan_list.length) {
      var lvmohan_sect = document.getElementById('lvmohan_artist_sect');
      if (lvmohan_sect) lvmohan_sect.hidden = true;
      return;
    }

    lvmohan_box.innerHTML = lvmohan_list
      .slice(0, 8)
      .map(function (lvmohan_artist) {
        var lvmohan_avatar = lvmohan_artist.lvmohan_avatar || '/images/avatars/lvmohan_avatar_01.jpg';
        return (
          '<a class="lvmohan_artistcard" href="search.html">' +
          '<img src="' + lvmohan_esc(lvmohan_avatar) + '" alt="" loading="lazy" />' +
          '<div class="lvmohan_artistcard__info">' +
          '<span class="lvmohan_artistcard__tag">新单曲</span>' +
          '<span class="lvmohan_artistcard__name">' + lvmohan_esc(lvmohan_artist.lvmohan_name) + '</span>' +
          '</div></a>'
        );
      })
      .join('');
  }

  /* ---------------- 6. 黑胶 VIP 列表 ---------------- */
  function lvmohan_renderVip(lvmohan_songs) {
    var lvmohan_box = document.getElementById('lvmohan_vip_list');
    if (!lvmohan_box || !lvmohan_songs || !lvmohan_songs.length) return;

    lvmohan_box.innerHTML = lvmohan_songs
      .map(function (lvmohan_song) {
        return (
          '<div class="lvmohan_song" data-lvmohan-song="' + Number(lvmohan_song.lvmohan_id || 0) + '">' +
          '<img class="lvmohan_song__cover" src="' + lvmohan_esc(lvmohan_song.lvmohan_cover || '') + '" alt="" loading="lazy" />' +
          '<div class="lvmohan_song__main">' +
          '<span class="lvmohan_song__name">' + lvmohan_esc(lvmohan_song.lvmohan_name) + '</span>' +
          '<span class="lvmohan_song__meta">' +
          '<span class="lvmohan_song__tag lvmohan_song__tag--vip">VIP</span>' +
          '<span class="lvmohan_song__artist">' + lvmohan_esc(lvmohan_song.lvmohan_artist_name || '未知歌手') + '</span>' +
          '</span></div>' +
          '<button class="lvmohan_song__play" type="button" aria-label="播放">' + lvmohan_iconHTML('play') + '</button>' +
          '</div>'
        );
      })
      .join('');
  }

  /* ---------------- 7. 播客推荐 ---------------- */
  function lvmohan_renderPodcast(lvmohan_list) {
    var lvmohan_box = document.getElementById('lvmohan_pod_list');
    if (!lvmohan_box || !lvmohan_list || !lvmohan_list.length) {
      var lvmohan_sect = document.getElementById('lvmohan_pod_sect');
      if (lvmohan_sect) lvmohan_sect.hidden = true;
      return;
    }

    lvmohan_box.innerHTML = lvmohan_list
      .map(function (lvmohan_item) {
        var lvmohan_title =
          lvmohan_item.lvmohan_name + '｜' + (lvmohan_item.lvmohan_desc || lvmohan_item.lvmohan_tags || '本期节目上新');
        return (
          '<a class="lvmohan_podcast" href="playlist-detail.html?id=' + lvmohan_item.lvmohan_id + '">' +
          '<img class="lvmohan_podcast__cover" src="' + lvmohan_esc(lvmohan_item.lvmohan_cover || '') + '" alt="" loading="lazy" />' +
          '<div class="lvmohan_podcast__main">' +
          '<span class="lvmohan_podcast__title">' + lvmohan_esc(lvmohan_title) + '</span>' +
          '<span class="lvmohan_podcast__meta">' +
          '<span class="lvmohan_podcast__tag">热门播客</span>' +
          '<span>' + lvmohan_count(lvmohan_item.lvmohan_play_count) + ' 次播放</span>' +
          '</span></div></a>'
        );
      })
      .join('');
  }

  /* ---------------- 8. 胶囊播放条 ---------------- */
  function lvmohan_syncPill(lvmohan_song) {
    if (!lvmohan_song) return;
    var lvmohan_name = document.getElementById('lvmohan_pill_name');
    var lvmohan_cover = document.getElementById('lvmohan_pill_cover');
    var lvmohan_play = document.getElementById('lvmohan_pill_play');
    var lvmohan_pill = document.getElementById('lvmohan_pill');

    if (lvmohan_name) lvmohan_name.textContent = lvmohan_song.lvmohan_name || '山海邮局';
    if (lvmohan_cover) {
      lvmohan_cover.src = lvmohan_song.lvmohan_cover || 'images/covers/lvmohan_cover_01.jpg';
    }
    if (lvmohan_play) lvmohan_play.innerHTML = lvmohan_iconHTML('pause');
    if (lvmohan_pill) lvmohan_pill.classList.add('lvmohan_pill--playing');
  }

  function lvmohan_bindPill(lvmohan_songs) {
    var lvmohan_pill = document.getElementById('lvmohan_pill');
    var lvmohan_play = document.getElementById('lvmohan_pill_play');
    var lvmohan_list = document.getElementById('lvmohan_pill_list');
    if (!lvmohan_pill) return;

    lvmohan_play &&
      lvmohan_play.addEventListener('click', function (lvmohan_e) {
        lvmohan_e.stopPropagation();
        if (lvmohan_player && lvmohan_player.state && lvmohan_player.state.current) {
          lvmohan_player.toggle();
          lvmohan_play.innerHTML = lvmohan_iconHTML(lvmohan_player.isPlaying() ? 'pause' : 'play');
        } else if (lvmohan_songs.length) {
          lvmohan_player && lvmohan_player.playList(lvmohan_songs, 0);
          lvmohan_syncPill(lvmohan_songs[0]);
        }
      });

    lvmohan_list &&
      lvmohan_list.addEventListener('click', function (lvmohan_e) {
        lvmohan_e.stopPropagation();
        lvmohan_ui && lvmohan_ui.toast('播放列表共 ' + lvmohan_songs.length + ' 首，播放页可展开查看');
      });

    lvmohan_pill.addEventListener('click', function () {
      if (lvmohan_songs.length) location.href = 'song-detail.html?id=' + lvmohan_songs[0].lvmohan_id;
    });
  }

  /* ---------------- 9. 点击歌曲播放 ---------------- */
  function lvmohan_bindSongClick(lvmohan_songs) {
    document.addEventListener('click', function (lvmohan_e) {
      var lvmohan_row = lvmohan_e.target.closest ? lvmohan_e.target.closest('[data-lvmohan-song]') : null;
      if (!lvmohan_row) return;
      var lvmohan_id = Number(lvmohan_row.getAttribute('data-lvmohan-song'));
      var lvmohan_index = 0;
      for (var lvmohan_i = 0; lvmohan_i < lvmohan_songs.length; lvmohan_i++) {
        if (Number(lvmohan_songs[lvmohan_i].lvmohan_id) === lvmohan_id) {
          lvmohan_index = lvmohan_i;
          break;
        }
      }
      if (lvmohan_player) {
        lvmohan_player.playList(lvmohan_songs, lvmohan_index);
        lvmohan_syncPill(lvmohan_songs[lvmohan_index]);
      }
    });
  }

  /* ---------------- 10. 频道 tab 与抽屉 ---------------- */
  function lvmohan_bindChrome() {
    var lvmohan_tabs = document.getElementById('lvmohan_tabs');
    lvmohan_tabs &&
      lvmohan_tabs.addEventListener('click', function (lvmohan_e) {
        var lvmohan_item = lvmohan_e.target.closest ? lvmohan_e.target.closest('[data-lvmohan-tab]') : null;
        if (!lvmohan_item) return;
        var lvmohan_name = lvmohan_item.getAttribute('data-lvmohan-tab');
        if (lvmohan_name === '推荐') return;

        Array.prototype.forEach.call(lvmohan_tabs.children, function (lvmohan_child) {
          lvmohan_child.classList.remove('lvmohan_hometabs__item--active');
        });
        lvmohan_item.classList.add('lvmohan_hometabs__item--active');
        lvmohan_ui && lvmohan_ui.toast('「' + lvmohan_name + '」频道正在整理中，先看推荐流');
        console.log('[lvmohan][tab] 切换到频道', lvmohan_name);
      });

    var lvmohan_mask = document.getElementById('lvmohan_drawer_mask');
    var lvmohan_menu = document.getElementById('lvmohan_menu_btn');

    function lvmohan_closeDrawer() {
      lvmohan_mask && lvmohan_mask.classList.remove('lvmohan_drawer-mask--show');
    }

    lvmohan_menu &&
      lvmohan_menu.addEventListener('click', function () {
        lvmohan_mask && lvmohan_mask.classList.add('lvmohan_drawer-mask--show');
      });

    lvmohan_mask &&
      lvmohan_mask.addEventListener('click', function (lvmohan_e) {
        if (lvmohan_e.target === lvmohan_mask) lvmohan_closeDrawer();
      });

    document.addEventListener('keydown', function (lvmohan_e) {
      if (lvmohan_e.key === 'Escape') lvmohan_closeDrawer();
    });
  }

  /* ---------------- 11. 滚动淡入 ---------------- */
  function lvmohan_bindReveal() {
    var lvmohan_sects = document.querySelectorAll('.lvmohan_sect');
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(lvmohan_sects, function (lvmohan_sect) {
        lvmohan_sect.classList.add('lvmohan_fadein');
      });
      return;
    }
    var lvmohan_io = new IntersectionObserver(
      function (lvmohan_entries) {
        lvmohan_entries.forEach(function (lvmohan_entry) {
          if (lvmohan_entry.isIntersecting) {
            lvmohan_entry.target.classList.add('lvmohan_fadein');
            lvmohan_io.unobserve(lvmohan_entry.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    Array.prototype.forEach.call(lvmohan_sects, function (lvmohan_sect) {
      lvmohan_io.observe(lvmohan_sect);
    });
  }

  /* ---------------- 12. 主流程 ---------------- */
  function lvmohan_init() {
    var lvmohan_allSongs = [];

    Promise.all([
      lvmohan_api
        .request('/recommend/daily?lvmohan_limit=9')
        .catch(function () {
          return lvmohan_api.request('/songs/hot?lvmohan_limit=9');
        })
        .catch(function () {
          return { lvmohan_list: lvmohan_FALLBACK.songs };
        }),
      lvmohan_api.request('/playlists?lvmohan_limit=12').catch(function () {
        return { lvmohan_list: lvmohan_FALLBACK.playlists };
      }),
      lvmohan_api.request('/songs/hot?lvmohan_limit=12').catch(function () {
        return { lvmohan_list: lvmohan_FALLBACK.songs };
      }),
      lvmohan_api.request('/artists?lvmohan_limit=8').catch(function () {
        return { lvmohan_list: [] };
      })
    ])
      .then(function (lvmohan_res) {
        var lvmohan_daily = ((lvmohan_res[0] && lvmohan_res[0].lvmohan_list) || []).map(lvmohan_normSong).filter(Boolean);
        var lvmohan_playlists = (lvmohan_res[1] && lvmohan_res[1].lvmohan_list) || [];
        var lvmohan_hot = ((lvmohan_res[2] && lvmohan_res[2].lvmohan_list) || []).map(lvmohan_normSong).filter(Boolean);
        var lvmohan_artists = (lvmohan_res[3] && lvmohan_res[3].lvmohan_list) || [];

        lvmohan_allSongs = lvmohan_hot.concat(lvmohan_daily);

        console.log(
          '[lvmohan][home] 每日推荐=' + lvmohan_daily.length +
          ' 歌单=' + lvmohan_playlists.length + ' 热歌=' + lvmohan_hot.length + ' 歌手=' + lvmohan_artists.length
        );

        lvmohan_renderPager(document.getElementById('lvmohan_like_pager'), lvmohan_daily);
        lvmohan_renderPlaylistTrack('lvmohan_pl_track', lvmohan_playlists.slice(0, 5), 'lvmohan_tags');
        lvmohan_renderPlaylistTrack('lvmohan_radar_track', lvmohan_playlists.slice(5, 9), 'lvmohan_tags');
        lvmohan_renderPlaylistTrack('lvmohan_mood_track', lvmohan_playlists.slice(2, 6), 'lvmohan_tags');
        lvmohan_renderRank(lvmohan_playlists);
        lvmohan_renderArtists(lvmohan_artists);
        lvmohan_renderPlaylistTrack('lvmohan_trend_track', lvmohan_playlists.slice(1, 6), 'lvmohan_tags');
        lvmohan_renderVip(lvmohan_hot.slice(0, 3));
        lvmohan_renderPodcast(lvmohan_playlists.slice(3, 6));

        var lvmohan_more = document.getElementById('lvmohan_load_more');
        if (lvmohan_more) {
          lvmohan_more.textContent = '已经到底啦 · 今日为你更新 ' + lvmohan_allSongs.length + ' 首推荐';
        }

        lvmohan_bindSongClick(lvmohan_allSongs);
        lvmohan_bindPill(lvmohan_allSongs);

        if (lvmohan_player && lvmohan_player.state && lvmohan_player.state.current) {
          lvmohan_syncPill(lvmohan_player.state.current);
        } else if (lvmohan_hot.length) {
          // 未播放过：胶囊条取列表里第 3 首，避免与首屏第一行同名造成「重复」错觉
          var lvmohan_preview = lvmohan_hot[2] || lvmohan_hot[0];
          var lvmohan_pillName = document.getElementById('lvmohan_pill_name');
          var lvmohan_pillCover = document.getElementById('lvmohan_pill_cover');
          if (lvmohan_pillName) lvmohan_pillName.textContent = lvmohan_preview.lvmohan_name;
          if (lvmohan_pillCover) lvmohan_pillCover.src = lvmohan_preview.lvmohan_cover;
        }
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][home] 首页数据加载失败', lvmohan_err);
        lvmohan_ui && lvmohan_ui.toast('首页数据加载失败，请检查后端服务');
      });

    lvmohan_bindChrome();
    lvmohan_bindReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', lvmohan_init);
  } else {
    lvmohan_init();
  }
})();
