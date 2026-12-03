/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台歌曲管理逻辑（搜索、分页、歌手下拉、新增/编辑/删除）
 */

(function () {
  var lvmohan_admin = window.lvmohan_admin;
  var lvmohan_state = { lvmohan_page: 1, lvmohan_keyword: '', lvmohan_total_page: 1, lvmohan_edit_id: 0 };

  var lvmohan_el = {};

  function lvmohan_cacheEl() {
    lvmohan_el.tbody = document.getElementById('lvmohan_admin_tbody');
    lvmohan_el.pager = document.getElementById('lvmohan_admin_pager');
    lvmohan_el.keyword = document.getElementById('lvmohan_admin_keyword');
    lvmohan_el.modal = document.getElementById('lvmohan_admin_modal');
    lvmohan_el.modalTitle = document.getElementById('lvmohan_admin_modal_title');
    lvmohan_el.name = document.getElementById('lvmohan_admin_f_name');
    lvmohan_el.artist = document.getElementById('lvmohan_admin_f_artist');
    lvmohan_el.album = document.getElementById('lvmohan_admin_f_album');
    lvmohan_el.category = document.getElementById('lvmohan_admin_f_category');
    lvmohan_el.cover = document.getElementById('lvmohan_admin_f_cover');
    lvmohan_el.audio = document.getElementById('lvmohan_admin_f_audio');
    lvmohan_el.duration = document.getElementById('lvmohan_admin_f_duration');
    lvmohan_el.lyric = document.getElementById('lvmohan_admin_f_lyric');
  }

  function lvmohan_rowHTML(lvmohan_song) {
    return (
      '<tr>' +
      '<td>' + lvmohan_song.lvmohan_id + '</td>' +
      '<td><div class="lvmohan_admin__cell-main">' +
      '<img src="' + lvmohan_admin.escape(lvmohan_song.lvmohan_cover) + '" alt="">' +
      '<div><div class="lvmohan_admin__cell-name">' + lvmohan_admin.escape(lvmohan_song.lvmohan_name) + '</div>' +
      '<div class="lvmohan_admin__cell-sub">' + lvmohan_admin.escape(lvmohan_song.lvmohan_audio_url || '') + '</div></div>' +
      '</div></td>' +
      '<td>' + lvmohan_admin.escape(lvmohan_song.lvmohan_artist_name || '—') + '</td>' +
      '<td>' + lvmohan_admin.escape(lvmohan_song.lvmohan_album_name || '—') + '</td>' +
      '<td><span class="lvmohan_admin__tag">' + lvmohan_admin.escape(lvmohan_song.lvmohan_category || '') + '</span></td>' +
      '<td>' + Math.floor((Number(lvmohan_song.lvmohan_duration) || 0) / 60) + ':' +
      String((Number(lvmohan_song.lvmohan_duration) || 0) % 60).padStart(2, '0') + '</td>' +
      '<td>' + lvmohan_admin.formatCount(lvmohan_song.lvmohan_play_count) + '</td>' +
      '<td><div class="lvmohan_admin__ops">' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--ghost" data-lvmohan-edit="' +
      lvmohan_song.lvmohan_id + '">编辑</button>' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--danger" data-lvmohan-del="' +
      lvmohan_song.lvmohan_id + '">删除</button>' +
      '</div></td></tr>'
    );
  }

  function lvmohan_load() {
    var lvmohan_path =
      '/songs?lvmohan_page=' + lvmohan_state.lvmohan_page + '&lvmohan_page_size=10' +
      (lvmohan_state.lvmohan_keyword ? '&lvmohan_keyword=' + encodeURIComponent(lvmohan_state.lvmohan_keyword) : '');

    lvmohan_admin
      .api(lvmohan_path)
      .then(function (lvmohan_data) {
        var lvmohan_list = lvmohan_data.lvmohan_list || [];
        lvmohan_state.lvmohan_total_page = lvmohan_data.lvmohan_total_page || 1;
        lvmohan_el.tbody.innerHTML = lvmohan_list.length
          ? lvmohan_list.map(lvmohan_rowHTML).join('')
          : '<tr><td colspan="8" class="lvmohan_admin__empty">没有找到歌曲</td></tr>';
        lvmohan_admin.renderPager(
          lvmohan_el.pager,
          {
            page: lvmohan_state.lvmohan_page,
            totalPage: lvmohan_state.lvmohan_total_page,
            total: lvmohan_data.lvmohan_total
          },
          function (lvmohan_go) {
            lvmohan_state.lvmohan_page = lvmohan_go;
            lvmohan_load();
          }
        );
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-songs] 列表加载失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '歌曲列表加载失败');
      });
  }

  function lvmohan_loadArtists() {
    fetch('http://localhost:9119/api/lvmohan/artists')
      .then(function (lvmohan_res) {
        return lvmohan_res.json();
      })
      .then(function (lvmohan_json) {
        var lvmohan_list = (lvmohan_json.data && lvmohan_json.data.lvmohan_list) || [];
        lvmohan_el.artist.innerHTML = lvmohan_list
          .map(function (lvmohan_artist) {
            return '<option value="' + lvmohan_artist.lvmohan_id + '">' +
              lvmohan_admin.escape(lvmohan_artist.lvmohan_name) + '</option>';
          })
          .join('');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-songs] 歌手列表加载失败', lvmohan_err);
        lvmohan_el.artist.innerHTML = '<option value="1">1</option>';
      });
  }

  function lvmohan_openAdd() {
    lvmohan_state.lvmohan_edit_id = 0;
    lvmohan_el.modalTitle.textContent = '新增歌曲';
    lvmohan_el.name.value = '';
    lvmohan_el.album.value = '1';
    lvmohan_el.category.value = '流行';
    lvmohan_el.cover.value = '/images/covers/lvmohan_cover_01.jpg';
    lvmohan_el.audio.value = '/audio/lvmohan_song_01.wav';
    lvmohan_el.duration.value = '200';
    lvmohan_el.lyric.value = '';
    lvmohan_admin.openModal('lvmohan_admin_modal');
  }

  function lvmohan_openEdit(lvmohan_id) {
    lvmohan_admin
      .api('/songs/' + lvmohan_id)
      .then(function (lvmohan_song) {
        lvmohan_state.lvmohan_edit_id = lvmohan_id;
        lvmohan_el.modalTitle.textContent = '编辑歌曲 #' + lvmohan_id;
        lvmohan_el.name.value = lvmohan_song.lvmohan_name || '';
        lvmohan_el.artist.value = lvmohan_song.lvmohan_artist_id || 1;
        lvmohan_el.album.value = lvmohan_song.lvmohan_album_id || 1;
        lvmohan_el.category.value = lvmohan_song.lvmohan_category || '流行';
        lvmohan_el.cover.value = lvmohan_song.lvmohan_cover || '';
        lvmohan_el.audio.value = lvmohan_song.lvmohan_audio_url || '';
        lvmohan_el.duration.value = lvmohan_song.lvmohan_duration || 200;
        lvmohan_el.lyric.value = lvmohan_song.lvmohan_lyric || '';
        lvmohan_admin.openModal('lvmohan_admin_modal');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-songs] 详情加载失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '歌曲详情加载失败');
      });
  }

  function lvmohan_save() {
    var lvmohan_body = {
      lvmohan_name: lvmohan_el.name.value.trim(),
      lvmohan_artist_id: Number(lvmohan_el.artist.value) || 1,
      lvmohan_album_id: Number(lvmohan_el.album.value) || 1,
      lvmohan_category: lvmohan_el.category.value,
      lvmohan_cover: lvmohan_el.cover.value.trim(),
      lvmohan_audio_url: lvmohan_el.audio.value.trim(),
      lvmohan_duration: Number(lvmohan_el.duration.value) || 200,
      lvmohan_lyric: lvmohan_el.lyric.value
    };

    if (!lvmohan_body.lvmohan_name) {
      lvmohan_admin.toast('歌曲名称不能为空');
      return;
    }

    var lvmohan_request = lvmohan_state.lvmohan_edit_id
      ? lvmohan_admin.api('/songs/' + lvmohan_state.lvmohan_edit_id, { method: 'PUT', body: lvmohan_body })
      : lvmohan_admin.api('/songs', { method: 'POST', body: lvmohan_body });

    lvmohan_request
      .then(function () {
        lvmohan_admin.closeModal('lvmohan_admin_modal');
        lvmohan_admin.toast(lvmohan_state.lvmohan_edit_id ? '歌曲已更新' : '歌曲已新增');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-songs] 保存失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '保存失败');
      });
  }

  function lvmohan_remove(lvmohan_id) {
    if (!window.confirm('确定删除歌曲 #' + lvmohan_id + ' 吗？删除后不可恢复。')) return;
    lvmohan_admin
      .api('/songs/' + lvmohan_id, { method: 'DELETE' })
      .then(function () {
        lvmohan_admin.toast('歌曲已删除');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-songs] 删除失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '删除失败');
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!lvmohan_admin.requireLogin()) return;
    lvmohan_admin.renderSide('songs');
    lvmohan_cacheEl();
    lvmohan_loadArtists();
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

    lvmohan_el.tbody.addEventListener('click', function (lvmohan_event) {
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
