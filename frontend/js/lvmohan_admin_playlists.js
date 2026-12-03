/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台歌单管理逻辑（搜索分页、新增/编辑/删除、编辑歌单曲目）
 */

(function () {
  var lvmohan_admin = window.lvmohan_admin;
  var lvmohan_state = { lvmohan_page: 1, lvmohan_keyword: '', lvmohan_edit_id: 0, lvmohan_songs_id: 0 };
  var lvmohan_el = {};

  function lvmohan_cacheEl() {
    lvmohan_el.tbody = document.getElementById('lvmohan_admin_tbody');
    lvmohan_el.pager = document.getElementById('lvmohan_admin_pager');
    lvmohan_el.keyword = document.getElementById('lvmohan_admin_keyword');
    lvmohan_el.name = document.getElementById('lvmohan_admin_f_name');
    lvmohan_el.cover = document.getElementById('lvmohan_admin_f_cover');
    lvmohan_el.tags = document.getElementById('lvmohan_admin_f_tags');
    lvmohan_el.desc = document.getElementById('lvmohan_admin_f_desc');
    lvmohan_el.user = document.getElementById('lvmohan_admin_f_user');
    lvmohan_el.recommend = document.getElementById('lvmohan_admin_f_recommend');
    lvmohan_el.modalTitle = document.getElementById('lvmohan_admin_modal_title');
    lvmohan_el.songIds = document.getElementById('lvmohan_admin_f_song_ids');
    lvmohan_el.songsTitle = document.getElementById('lvmohan_admin_songs_title');
    lvmohan_el.songsTip = document.getElementById('lvmohan_admin_songs_tip');
  }

  function lvmohan_rowHTML(lvmohan_playlist) {
    return (
      '<tr>' +
      '<td>' + lvmohan_playlist.lvmohan_id + '</td>' +
      '<td><div class="lvmohan_admin__cell-main">' +
      '<img src="' + lvmohan_admin.escape(lvmohan_playlist.lvmohan_cover) + '" alt="">' +
      '<div><div class="lvmohan_admin__cell-name">' + lvmohan_admin.escape(lvmohan_playlist.lvmohan_name) + '</div>' +
      '<div class="lvmohan_admin__cell-sub">' +
      lvmohan_admin.escape(lvmohan_playlist.lvmohan_desc || '暂无简介') + '</div></div></div></td>' +
      '<td>' + lvmohan_admin.escape(lvmohan_playlist.lvmohan_tags || '—') + '</td>' +
      '<td>' + (lvmohan_playlist.lvmohan_song_count || 0) + '</td>' +
      '<td>' + lvmohan_admin.escape(lvmohan_playlist.lvmohan_user_nickname || '—') + '</td>' +
      '<td>' + lvmohan_admin.formatCount(lvmohan_playlist.lvmohan_play_count) + '</td>' +
      '<td>' + (Number(lvmohan_playlist.lvmohan_is_recommend) === 1
        ? '<span class="lvmohan_admin__tag lvmohan_admin__tag--green">推荐</span>'
        : '<span class="lvmohan_admin__tag lvmohan_admin__tag--gray">普通</span>') + '</td>' +
      '<td><div class="lvmohan_admin__ops">' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--ghost" data-lvmohan-songs="' +
      lvmohan_playlist.lvmohan_id + '">曲目</button>' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--ghost" data-lvmohan-edit="' +
      lvmohan_playlist.lvmohan_id + '">编辑</button>' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--danger" data-lvmohan-del="' +
      lvmohan_playlist.lvmohan_id + '">删除</button>' +
      '</div></td></tr>'
    );
  }

  function lvmohan_load() {
    var lvmohan_path =
      '/playlists?lvmohan_page=' + lvmohan_state.lvmohan_page + '&lvmohan_page_size=10' +
      (lvmohan_state.lvmohan_keyword ? '&lvmohan_keyword=' + encodeURIComponent(lvmohan_state.lvmohan_keyword) : '');

    lvmohan_admin
      .api(lvmohan_path)
      .then(function (lvmohan_data) {
        var lvmohan_list = lvmohan_data.lvmohan_list || [];
        lvmohan_el.tbody.innerHTML = lvmohan_list.length
          ? lvmohan_list.map(lvmohan_rowHTML).join('')
          : '<tr><td colspan="8" class="lvmohan_admin__empty">没有找到歌单</td></tr>';
        lvmohan_admin.renderPager(
          lvmohan_el.pager,
          {
            page: lvmohan_state.lvmohan_page,
            totalPage: lvmohan_data.lvmohan_total_page || 1,
            total: lvmohan_data.lvmohan_total
          },
          function (lvmohan_go) {
            lvmohan_state.lvmohan_page = lvmohan_go;
            lvmohan_load();
          }
        );
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-playlists] 列表加载失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '歌单列表加载失败');
      });
  }

  function lvmohan_openAdd() {
    lvmohan_state.lvmohan_edit_id = 0;
    lvmohan_el.modalTitle.textContent = '新增歌单';
    lvmohan_el.name.value = '';
    lvmohan_el.cover.value = '/images/covers/lvmohan_pl_01.jpg';
    lvmohan_el.tags.value = '流行,治愈';
    lvmohan_el.desc.value = '';
    lvmohan_el.user.value = '1';
    lvmohan_el.recommend.value = '1';
    lvmohan_admin.openModal('lvmohan_admin_modal');
  }

  function lvmohan_openEdit(lvmohan_id) {
    lvmohan_admin
      .api('/playlists/' + lvmohan_id)
      .then(function (lvmohan_playlist) {
        lvmohan_state.lvmohan_edit_id = lvmohan_id;
        lvmohan_el.modalTitle.textContent = '编辑歌单 #' + lvmohan_id;
        lvmohan_el.name.value = lvmohan_playlist.lvmohan_name || '';
        lvmohan_el.cover.value = lvmohan_playlist.lvmohan_cover || '';
        lvmohan_el.tags.value = lvmohan_playlist.lvmohan_tags || '';
        lvmohan_el.desc.value = lvmohan_playlist.lvmohan_desc || '';
        lvmohan_el.user.value = lvmohan_playlist.lvmohan_user_id || 1;
        lvmohan_el.recommend.value = String(Number(lvmohan_playlist.lvmohan_is_recommend) === 1 ? 1 : 0);
        lvmohan_admin.openModal('lvmohan_admin_modal');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-playlists] 详情加载失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '歌单详情加载失败');
      });
  }

  function lvmohan_openSongs(lvmohan_id) {
    lvmohan_admin
      .api('/playlists/' + lvmohan_id)
      .then(function (lvmohan_playlist) {
        lvmohan_state.lvmohan_songs_id = lvmohan_id;
        lvmohan_el.songsTitle.textContent = '编辑《' + lvmohan_playlist.lvmohan_name + '》曲目';
        lvmohan_el.songIds.value = (lvmohan_playlist.lvmohan_songs || [])
          .map(function (lvmohan_song) {
            return lvmohan_song.lvmohan_id;
          })
          .join(',');
        lvmohan_el.songsTip.textContent = '当前共 ' + (lvmohan_playlist.lvmohan_songs || []).length +
          ' 首歌曲，保存后将按输入顺序重排。';
        lvmohan_admin.openModal('lvmohan_admin_songs_modal');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-playlists] 曲目加载失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '曲目加载失败');
      });
  }

  function lvmohan_save() {
    var lvmohan_body = {
      lvmohan_name: lvmohan_el.name.value.trim(),
      lvmohan_cover: lvmohan_el.cover.value.trim(),
      lvmohan_tags: lvmohan_el.tags.value.trim(),
      lvmohan_desc: lvmohan_el.desc.value.trim(),
      lvmohan_user_id: Number(lvmohan_el.user.value) || 1,
      lvmohan_is_recommend: Number(lvmohan_el.recommend.value)
    };

    if (!lvmohan_body.lvmohan_name) {
      lvmohan_admin.toast('歌单名称不能为空');
      return;
    }

    var lvmohan_request = lvmohan_state.lvmohan_edit_id
      ? lvmohan_admin.api('/playlists/' + lvmohan_state.lvmohan_edit_id, { method: 'PUT', body: lvmohan_body })
      : lvmohan_admin.api('/playlists', { method: 'POST', body: lvmohan_body });

    lvmohan_request
      .then(function () {
        lvmohan_admin.closeModal('lvmohan_admin_modal');
        lvmohan_admin.toast(lvmohan_state.lvmohan_edit_id ? '歌单已更新' : '歌单已创建');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-playlists] 保存失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '保存失败');
      });
  }

  function lvmohan_saveSongs() {
    var lvmohan_ids = lvmohan_el.songIds.value
      .split(',')
      .map(function (lvmohan_id) {
        return parseInt(lvmohan_id.trim(), 10);
      })
      .filter(function (lvmohan_id) {
        return lvmohan_id > 0;
      });

    lvmohan_admin
      .api('/playlists/' + lvmohan_state.lvmohan_songs_id + '/songs', {
        method: 'PUT',
        body: { lvmohan_song_ids: lvmohan_ids }
      })
      .then(function () {
        lvmohan_admin.closeModal('lvmohan_admin_songs_modal');
        lvmohan_admin.toast('曲目已保存');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-playlists] 曲目保存失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '曲目保存失败');
      });
  }

  function lvmohan_remove(lvmohan_id) {
    if (!window.confirm('确定删除歌单 #' + lvmohan_id + ' 吗？')) return;
    lvmohan_admin
      .api('/playlists/' + lvmohan_id, { method: 'DELETE' })
      .then(function () {
        lvmohan_admin.toast('歌单已删除');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-playlists] 删除失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '删除失败');
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!lvmohan_admin.requireLogin()) return;
    lvmohan_admin.renderSide('playlists');
    lvmohan_cacheEl();
    lvmohan_load();

    document.getElementById('lvmohan_admin_search_btn').addEventListener('click', function () {
      lvmohan_state.lvmohan_keyword = lvmohan_el.keyword.value.trim();
      lvmohan_state.lvmohan_page = 1;
      lvmohan_load();
    });

    lvmohan_el.keyword.addEventListener('keydown', function (lvmohan_event) {
      if (lvmohan_event.key === 'Enter') document.getElementById('lvmohan_admin_search_btn').click();
    });

    document.getElementById('lvmohan_admin_add_btn').addEventListener('click', lvmohan_openAdd);
    document.getElementById('lvmohan_admin_save_btn').addEventListener('click', lvmohan_save);
    document.getElementById('lvmohan_admin_songs_save').addEventListener('click', lvmohan_saveSongs);

    lvmohan_el.tbody.addEventListener('click', function (lvmohan_event) {
      var lvmohan_songs = lvmohan_event.target.closest('[data-lvmohan-songs]');
      if (lvmohan_songs) {
        lvmohan_openSongs(Number(lvmohan_songs.getAttribute('data-lvmohan-songs')));
        return;
      }
      var lvmohan_edit = lvmohan_event.target.closest('[data-lvmohan-edit]');
      if (lvmohan_edit) {
        lvmohan_openEdit(Number(lvmohan_edit.getAttribute('data-lvmohan-edit')));
        return;
      }
      var lvmohan_del = lvmohan_event.target.closest('[data-lvmohan-del]');
      if (lvmohan_del) lvmohan_remove(Number(lvmohan_del.getAttribute('data-lvmohan-del')));
    });
  });
})();
