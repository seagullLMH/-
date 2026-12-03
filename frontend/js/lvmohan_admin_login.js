/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台登录逻辑（调用 /admin/login，成功后保存 token 并跳转数据看板）
 */

(function () {
  var lvmohan_admin = window.lvmohan_admin;

  document.addEventListener('DOMContentLoaded', function () {
    var lvmohan_form = document.getElementById('lvmohan_admin_login_form');
    var lvmohan_btn = document.getElementById('lvmohan_admin_login_btn');
    var lvmohan_error = document.getElementById('lvmohan_admin_login_error');

    if (lvmohan_admin.getToken()) {
      location.href = 'index.html';
      return;
    }

    lvmohan_form.addEventListener('submit', function (lvmohan_event) {
      lvmohan_event.preventDefault();
      var lvmohan_username = document.getElementById('lvmohan_admin_username').value.trim();
      var lvmohan_password = document.getElementById('lvmohan_admin_password').value;

      lvmohan_error.textContent = '';
      if (!lvmohan_username || !lvmohan_password) {
        lvmohan_error.textContent = '请输入管理员账号和密码';
        return;
      }

      lvmohan_btn.disabled = true;
      lvmohan_btn.textContent = '登录中…';

      lvmohan_admin
        .api('/login', {
          method: 'POST',
          body: { lvmohan_username: lvmohan_username, lvmohan_password: lvmohan_password }
        })
        .then(function (lvmohan_data) {
          lvmohan_admin.setLogin(lvmohan_data.lvmohan_token, lvmohan_data.lvmohan_admin);
          lvmohan_admin.toast('登录成功，正在进入后台');
          setTimeout(function () {
            location.href = 'index.html';
          }, 500);
        })
        .catch(function (lvmohan_err) {
          console.error('[lvmohan][admin-login] 登录失败', lvmohan_err);
          lvmohan_error.textContent = lvmohan_err.msg || '登录失败，请检查账号密码';
          lvmohan_btn.disabled = false;
          lvmohan_btn.textContent = '登录后台';
        });
    });
  });
})();
