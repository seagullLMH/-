/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台用户管理逻辑（搜索分页、新增/编辑、重置密码、启用禁用、删除）
 */

(function () {
  var lvmohan_admin = window.lvmohan_admin;
  var lvmohan_state = { lvmohan_page: 1, lvmohan_keyword: '', lvmohan_edit_id: 0 };
  var lvmohan_el = {};

  function lvmohan_cacheEl() {
    lvmohan_el.tbody = document.getElementById('lvmohan_admin_tbody');
    lvmohan_el.pager = document.getElementById('lvmohan_admin_pager');
    lvmohan_el.keyword = document.getElementById('lvmohan_admin_keyword');
    lvmohan_el.username = document.getElementById('lvmohan_admin_f_username');
    lvmohan_el.nickname = document.getElementById('lvmohan_admin_f_nickname');
    lvmohan_el.password = document.getElementById('lvmohan_admin_f_password');
    lvmohan_el.passwordField = document.getElementById('lvmohan_admin_password_field');
    lvmohan_el.avatar = document.getElementById('lvmohan_admin_f_avatar');
    lvmohan_el.signature = document.getElementById('lvmohan_admin_f_signature');
    lvmohan_el.status = document.getElementById('lvmohan_admin_f_status');
    lvmohan_el.modalTitle = document.getElementById('lvmohan_admin_modal_title');
  }

  function lvmohan_rowHTML(lvmohan_user) {
    var lvmohan_active = Number(lvmohan_user.lvmohan_status) === 1;
    return (
      '<tr>' +
      '<td>' + lvmohan_user.lvmohan_id + '</td>' +
      '<td><div class="lvmohan_admin__cell-main">' +
      '<img src="' + lvmohan_admin.escape(lvmohan_user.lvmohan_avatar) + '" alt="" style="border-radius:50%">' +
      '<div><div class="lvmohan_admin__cell-name">' +
      lvmohan_admin.escape(lvmohan_user.lvmohan_nickname || '未设置昵称') + '</div>' +
      '<div class="lvmohan_admin__cell-sub">' +
      lvmohan_admin.escape(lvmohan_user.lvmohan_signature || '暂无签名') + '</div></div></div></td>' +
      '<td>' + lvmohan_admin.escape(lvmohan_user.lvmohan_username) + '</td>' +
      '<td>' + lvmohan_admin.escape(lvmohan_user.lvmohan_signature || '—') + '</td>' +
      '<td>' + (lvmohan_active
        ? '<span class="lvmohan_admin__tag lvmohan_admin__tag--green">正常</span>'
        : '<span class="lvmohan_admin__tag lvmohan_admin__tag--gray">禁用</span>') + '</td>' +
      '<td>' + lvmohan_admin.formatTime(lvmohan_user.lvmohan_created_at) + '</td>' +
      '<td><div class="lvmohan_admin__ops">' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--ghost" data-lvmohan-edit="' +
      lvmohan_user.lvmohan_id + '">编辑</button>' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--ghost" data-lvmohan-status="' +
      lvmohan_user.lvmohan_id + '">' + (lvmohan_active ? '禁用' : '启用') + '</button>' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--ghost" data-lvmohan-reset="' +
      lvmohan_user.lvmohan_id + '">重置密码</button>' +
      '<button class="lvmohan_admin__btn lvmohan_admin__btn--sm lvmohan_admin__btn--danger" data-lvmohan-del="' +
      lvmohan_user.lvmohan_id + '">删除</button>' +
      '</div></td></tr>'
    );
  }

  function lvmohan_load() {
    var lvmohan_path =
      '/users?lvmohan_page=' + lvmohan_state.lvmohan_page + '&lvmohan_page_size=10' +
      (lvmohan_state.lvmohan_keyword ? '&lvmohan_keyword=' + encodeURIComponent(lvmohan_state.lvmohan_keyword) : '');

    lvmohan_admin
      .api(lvmohan_path)
      .then(function (lvmohan_data) {
        var lvmohan_list = lvmohan_data.lvmohan_list || [];
        lvmohan_el.tbody.innerHTML = lvmohan_list.length
          ? lvmohan_list.map(lvmohan_rowHTML).join('')
          : '<tr><td colspan="7" class="lvmohan_admin__empty">没有找到用户</td></tr>';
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
        console.error('[lvmohan][admin-users] 列表加载失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '用户列表加载失败');
      });
  }

  function lvmohan_openAdd() {
    lvmohan_state.lvmohan_edit_id = 0;
    lvmohan_el.modalTitle.textContent = '新增用户';
    lvmohan_el.username.value = '';
    lvmohan_el.username.disabled = false;
    lvmohan_el.nickname.value = '';
    lvmohan_el.password.value = '123456';
    lvmohan_el.passwordField.style.display = 'block';
    lvmohan_el.avatar.value = '/images/avatars/lvmohan_avatar_01.jpg';
    lvmohan_el.signature.value = '';
    lvmohan_el.status.value = '1';
    lvmohan_admin.openModal('lvmohan_admin_modal');
  }

  function lvmohan_openEdit(lvmohan_id) {
    lvmohan_admin
      .api('/users/' + lvmohan_id)
      .then(function (lvmohan_user) {
        lvmohan_state.lvmohan_edit_id = lvmohan_id;
        lvmohan_el.modalTitle.textContent = '编辑用户 #' + lvmohan_id;
        lvmohan_el.username.value = lvmohan_user.lvmohan_username || '';
        lvmohan_el.username.disabled = true;
        lvmohan_el.nickname.value = lvmohan_user.lvmohan_nickname || '';
        lvmohan_el.passwordField.style.display = 'none';
        lvmohan_el.avatar.value = lvmohan_user.lvmohan_avatar || '';
        lvmohan_el.signature.value = lvmohan_user.lvmohan_signature || '';
        lvmohan_el.status.value = String(Number(lvmohan_user.lvmohan_status) === 1 ? 1 : 0);
        lvmohan_admin.openModal('lvmohan_admin_modal');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-users] 详情加载失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '用户详情加载失败');
      });
  }

  function lvmohan_save() {
    var lvmohan_body = {
      lvmohan_nickname: lvmohan_el.nickname.value.trim(),
      lvmohan_avatar: lvmohan_el.avatar.value.trim(),
      lvmohan_signature: lvmohan_el.signature.value.trim(),
      lvmohan_status: Number(lvmohan_el.status.value)
    };

    var lvmohan_request;
    if (lvmohan_state.lvmohan_edit_id) {
      lvmohan_request = lvmohan_admin.api('/users/' + lvmohan_state.lvmohan_edit_id, {
        method: 'PUT',
        body: lvmohan_body
      });
    } else {
      var lvmohan_username = lvmohan_el.username.value.trim();
      if (lvmohan_username.length < 3) {
        lvmohan_admin.toast('用户名至少 3 个字符');
        return;
      }
      lvmohan_body.lvmohan_username = lvmohan_username;
      lvmohan_body.lvmohan_password = lvmohan_el.password.value || '123456';
      lvmohan_request = lvmohan_admin.api('/users', { method: 'POST', body: lvmohan_body });
    }

    lvmohan_request
      .then(function () {
        lvmohan_admin.closeModal('lvmohan_admin_modal');
        lvmohan_admin.toast(lvmohan_state.lvmohan_edit_id ? '用户已更新' : '用户已创建');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-users] 保存失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '保存失败');
      });
  }

  function lvmohan_toggleStatus(lvmohan_id) {
    lvmohan_admin
      .api('/users/' + lvmohan_id + '/status', { method: 'PUT' })
      .then(function () {
        lvmohan_admin.toast('状态已切换');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-users] 状态切换失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '状态切换失败');
      });
  }

  function lvmohan_reset(lvmohan_id) {
    if (!window.confirm('确定把用户 #' + lvmohan_id + ' 的密码重置为 123456 吗？')) return;
    lvmohan_admin
      .api('/users/' + lvmohan_id + '/password', { method: 'PUT', body: { lvmohan_password: '123456' } })
      .then(function () {
        lvmohan_admin.toast('密码已重置为 123456');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-users] 重置密码失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '重置失败');
      });
  }

  function lvmohan_remove(lvmohan_id) {
    if (!window.confirm('确定删除用户 #' + lvmohan_id + ' 吗？')) return;
    lvmohan_admin
      .api('/users/' + lvmohan_id, { method: 'DELETE' })
      .then(function () {
        lvmohan_admin.toast('用户已删除');
        lvmohan_load();
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-users] 删除失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '删除失败');
      });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!lvmohan_admin.requireLogin()) return;
    lvmohan_admin.renderSide('users');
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

    lvmohan_el.tbody.addEventListener('click', function (lvmohan_event) {
      var lvmohan_edit = lvmohan_event.target.closest('[data-lvmohan-edit]');
      if (lvmohan_edit) {
        lvmohan_openEdit(Number(lvmohan_edit.getAttribute('data-lvmohan-edit')));
        return;
      }
      var lvmohan_status = lvmohan_event.target.closest('[data-lvmohan-status]');
      if (lvmohan_status) {
        lvmohan_toggleStatus(Number(lvmohan_status.getAttribute('data-lvmohan-status')));
        return;
      }
      var lvmohan_reset = lvmohan_event.target.closest('[data-lvmohan-reset]');
      if (lvmohan_reset) {
        lvmohan_reset(Number(lvmohan_reset.getAttribute('data-lvmohan-reset')));
        return;
      }
      var lvmohan_del = lvmohan_event.target.closest('[data-lvmohan-del]');
      if (lvmohan_del) lvmohan_remove(Number(lvmohan_del.getAttribute('data-lvmohan-del')));
    });
  });
})();
