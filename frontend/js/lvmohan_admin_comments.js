/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台评论管理逻辑（搜索分页、审核状态切换、删除评论）
 */

(function () {
  var lvmohan_admin = window.lvmohan_admin;
  var lvmohan_state = { lvmohan_page: 1, lvmohan_keyword: '' };
  var lvmohan_el = {};

  function lvmohan_cacheEl() {
    lvmohan_el.tbody = document.getElementById('lvmohan_admin_tbody');
    lvmohan_el.pager = document.getElementById('lvmohan_admin_pager');
    lvmohan_el.keyword = document.getElementById('lvmohan_admin_keyword');
  }

  function lvmohan_rowHTML(lvmohan_comment) {
    var lvmohan_passed = Number(lvmohan_comment.lvmohan_status) === 1;
    return (
      '<tr>' +
      '<td>' + lvmohan_comment.lvmohan_id + '</td>' +
      '<td>' + lvmohan_admin.escape(lvmohan_comment.lvmohan_nickname || '用户' + lvmohan_comment.lvmohan_user_id) + '</td>' +
      '<td>' + lvmohan_admin.escape(lvmohan_comment.lvmohan_song_name || '#' + lvmohan_comment.lvmohan_song_id) + '</td>' +
      '<td>' + lvmohan_admin.escape(lvmohan_comment.lvmohan_content) + '</td>' +
      '<td>' + lvmohan_admin.formatCount(lvmohan_comment.lvmohan_like_count) + '</td>' +
      '<td>' + (lvmohan_passed
        ? '<span class="lvmohan_admin__tag lvmohan_admin__tag--green">已通过</span>'
        : '<span class="lvmohan_admin__tag lvmohan_admin__tag--gray">待审核</span>') + '</td>' +
      '<td>' + lvmohan_admin.formatTime(lvmohan_comment.lvmohan_created_at) + '</td>' +
      '<td><div class="lvmohan_admin__ops">' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--ghost" data-lvmohan-status="' +
      lvmohan_comment.lvmohan_id + '" data-lvmohan-value="' + (lvmohan_passed ? 0 : 1) + '">' +
      (lvmohan_passed ? '设为待审核' : '通过审核') + '</button>' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--danger" data-lvmohan-del="' +
      lvmohan_comment.lvmohan_id + '">删除</button>' +
      '</div></td></tr>'
    );
  }

  function lvmohan_load() {
    var lvmohan_path =
      '/comments?lvmohan_page=' + lvmohan_state.lvmohan_page + '&lvmohan_page_size=10' +
      (lvmohan_state.lvmohan_keyword ? '&lvmohan_keyword=' + encodeURIComponent(lvmohan_state.lvmohan_keyword) : '');

    lvmohan_admin
      .api(lvmohan_path)
      .then(function (lvmohan_data) {
        var lvmohan_list = lvmohan_data.lvmohan_list || [];
        lvmohan_el.tbody.innerHTML = lvmohan_list.length
          ? lvmohan_list.map(lvmohan_rowHTML).join('')
          : '<tr><td colspan="8" class="lvmohan_admin__empty">没有找到评论</td></tr>';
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
        console.error('[lvmohan][admin-comments] 列表加载失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '评论列表加载失败');
      });
  }

  function lvmohan_changeStatus(lvmohan_id, lvmohan_value) {
    lvmohan_admin
      .api('/comments/' + lvmohan_id, { method: 'PUT', body: { lvmohan_status: lvmohan_value } })
      .then(function () {
        lvmohan_admin.toast('评论状态已更新');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-comments] 状态更新失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '状态更新失败');
      });
  }

  function lvmohan_remove(lvmohan_id) {
    if (!window.confirm('确定删除评论 #' + lvmohan_id + ' 吗？')) return;
    lvmohan_admin
      .api('/comments/' + lvmohan_id, { method: 'DELETE' })
      .then(function () {
        lvmohan_admin.toast('评论已删除');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-comments] 删除失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '删除失败');
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!lvmohan_admin.requireLogin()) return;
    lvmohan_admin.renderSide('comments');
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

    lvmohan_el.tbody.addEventListener('click', function (lvmohan_event) {
      var lvmohan_status = lvmohan_event.target.closest('[data-lvmohan-status]');
      if (lvmohan_status) {
        lvmohan_changeStatus(
          Number(lvmohan_status.getAttribute('data-lvmohan-status')),
          Number(lvmohan_status.getAttribute('data-lvmohan-value'))
        );
        return;
      }
      var lvmohan_del = lvmohan_event.target.closest('[data-lvmohan-del]');
      if (lvmohan_del) lvmohan_remove(Number(lvmohan_del.getAttribute('data-lvmohan-del')));
    });
  });
})();
