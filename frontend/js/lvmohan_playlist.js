/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：歌单广场逻辑（标签聚合 + 分页加载 + 滚动到底自动翻页）
 */

(function () {
  var lvmohan_state = {
    lvmohan_page: 1,
    lvmohan_page_size: 8,
    lvmohan_tag: '',
    lvmohan_total_page: 1,
    lvmohan_loading: false
  };

  var lvmohan_grid = document.getElementById('lvmohan_pl_grid');
  var lvmohan_more = document.getElementById('lvmohan_pl_more');
  var lvmohan_tag_box = document.getElementById('lvmohan_tag_list');
  var lvmohan_main = document.getElementById('lvmohan_main');

  function lvmohan_cardHTML(lvmohan_item) {
    var lvmohan_count = window.lvmohan_ui.formatCount(lvmohan_item.lvmohan_play_count || 0);
    return (
      '<a class="lvmohan_pl-card" href="playlist-detail.html?id=' + lvmohan_item.lvmohan_id + '">' +
      '<span class="lvmohan_pl-card__cover">' +
      '<img src="' + (lvmohan_item.lvmohan_cover || '') + '" alt="">' +
      '<span class="lvmohan_pl-card__count"><span data-lvmohan-icon="headphones"></span>' + lvmohan_count + '</span>' +
      '</span>' +
      '<span class="lvmohan_pl-card__name">' + window.lvmohan_ui.escape(lvmohan_item.lvmohan_name) + '</span>' +
      '<span class="lvmohan_pl-card__meta">' +
      (lvmohan_item.lvmohan_song_count || 0) + ' 首 · ' +
      window.lvmohan_ui.escape(lvmohan_item.lvmohan_user_nickname || '网易云用户') +
      '</span>' +
      '</a>'
    );
  }

  function lvmohan_loadTags() {
    window.lvmohan_api
      .request('/playlists/tags')
      .then(function (lvmohan_data) {
        var lvmohan_html = '<button class="lvmohan_chip' +
          (lvmohan_state.lvmohan_tag ? '' : ' lvmohan_chip--active') +
          '" data-lvmohan-tag="">全部</button>';
        (lvmohan_data.lvmohan_list || []).forEach(function (lvmohan_tagItem) {
          if (!lvmohan_tagItem.lvmohan_name) return;
          var lvmohan_active = lvmohan_tagItem.lvmohan_name === lvmohan_state.lvmohan_tag;
          lvmohan_html +=
            '<button class="lvmohan_chip' + (lvmohan_active ? ' lvmohan_chip--active' : '') +
            '" data-lvmohan-tag="' +
            window.lvmohan_ui.escape(lvmohan_tagItem.lvmohan_name) +
            '">' +
            window.lvmohan_ui.escape(lvmohan_tagItem.lvmohan_name) +
            ' · ' + lvmohan_tagItem.lvmohan_count +
            '</button>';
        });
        lvmohan_tag_box.innerHTML = lvmohan_html;
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][playlist] 标签加载失败', lvmohan_err);
      });
  }

  function lvmohan_loadList(lvmohan_reset) {
    if (lvmohan_state.lvmohan_loading) return;
    if (!lvmohan_reset && lvmohan_state.lvmohan_page > lvmohan_state.lvmohan_total_page) return;

    lvmohan_state.lvmohan_loading = true;
    lvmohan_more.textContent = '加载中…';

    if (lvmohan_reset) {
      lvmohan_state.lvmohan_page = 1;
      lvmohan_state.lvmohan_total_page = 1;
      lvmohan_grid.innerHTML = window.lvmohan_ui.skeletonHTML(4);
    }

    var lvmohan_query =
      '/playlists?lvmohan_page=' + lvmohan_state.lvmohan_page +
      '&lvmohan_page_size=' + lvmohan_state.lvmohan_page_size +
      (lvmohan_state.lvmohan_tag ? '&lvmohan_tag=' + encodeURIComponent(lvmohan_state.lvmohan_tag) : '');

    window.lvmohan_api
      .request(lvmohan_query)
      .then(function (lvmohan_data) {
        var lvmohan_list = lvmohan_data.lvmohan_list || [];
        lvmohan_state.lvmohan_total_page = lvmohan_data.lvmohan_total_page || 1;

        if (lvmohan_reset) {
          lvmohan_grid.innerHTML = '';
        }
        if (!lvmohan_list.length && lvmohan_reset) {
          lvmohan_grid.innerHTML = window.lvmohan_ui.emptyHTML('这个标签下还没有歌单');
          lvmohan_more.textContent = '';
          return;
        }

        lvmohan_grid.insertAdjacentHTML('beforeend', lvmohan_list.map(lvmohan_cardHTML).join(''));
        window.lvmohan_renderIcons(lvmohan_grid);

        lvmohan_more.textContent =
          lvmohan_state.lvmohan_page >= lvmohan_state.lvmohan_total_page
            ? '共 ' + (lvmohan_data.lvmohan_total || 0) + ' 个歌单'
            : '上滑加载更多';
        lvmohan_state.lvmohan_page += 1;
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][playlist] 歌单加载失败', lvmohan_err);
        lvmohan_more.textContent = lvmohan_err.msg || '加载失败，点击重试';
        lvmohan_more.onclick = function () {
          lvmohan_more.onclick = null;
          lvmohan_loadList(lvmohan_reset);
        };
      })
      .then(function () {
        lvmohan_state.lvmohan_loading = false;
      });
  }

  lvmohan_tag_box.addEventListener('click', function (lvmohan_event) {
    var lvmohan_btn = lvmohan_event.target.closest('[data-lvmohan-tag]');
    if (!lvmohan_btn) return;
    Array.prototype.forEach.call(lvmohan_tag_box.querySelectorAll('.lvmohan_chip'), function (lvmohan_node) {
      lvmohan_node.classList.remove('lvmohan_chip--active');
    });
    lvmohan_btn.classList.add('lvmohan_chip--active');
    lvmohan_state.lvmohan_tag = lvmohan_btn.getAttribute('data-lvmohan-tag') || '';
    lvmohan_main.scrollTop = 0;
    lvmohan_loadList(true);
  });

  lvmohan_main.addEventListener('scroll', function () {
    if (lvmohan_state.lvmohan_loading) return;
    if (lvmohan_state.lvmohan_page > lvmohan_state.lvmohan_total_page) return;
    if (lvmohan_main.scrollTop + lvmohan_main.clientHeight >= lvmohan_main.scrollHeight - 80) {
      lvmohan_loadList(false);
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    window.lvmohan_ui.renderTabbar('playlist');
    window.lvmohan_ui.watchScroll(lvmohan_main, document.getElementById('lvmohan_topbar'));

    // 支持从搜索页「听书/曲风」入口带标签进入：playlist.html?lvmohan_tag=治愈
    var lvmohan_presetTag = window.lvmohan_ui.qs('lvmohan_tag');
    if (lvmohan_presetTag) lvmohan_state.lvmohan_tag = lvmohan_presetTag;

    // 头图：流动极光（Canvas 动画，颜色取歌单主色调红/紫）
    var lvmohan_heroCanvas = document.getElementById('lvmohan_pl_canvas');
    if (lvmohan_heroCanvas && window.lvmohan_canvas) {
      window.lvmohan_canvas.aurora(lvmohan_heroCanvas, {
        lvmohan_colors: ['#c20c0c', '#7a1fa2', '#2b6cff'],
        lvmohan_count: 4
      });
    }

    lvmohan_loadTags();
    lvmohan_loadList(true);
  });
})();
