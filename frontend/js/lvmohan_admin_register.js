/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理员注册逻辑（前端正则校验账号/密码，调用 /admin/register，成功后保存 token 并进入看板）
 */

(function () {
  var lvmohan_admin = window.lvmohan_admin;

  // 账号：3-20 位字母、数字、下划线；密码：6-20 位非空白字符
  var lvmohan_RE_USERNAME = /^[A-Za-z0-9_]{3,20}$/;
  var lvmohan_RE_PASSWORD = /^\S{6,20}$/;

  document.addEventListener('DOMContentLoaded', function () {
    var lvmohan_form = document.getElementById('lvmohan_admin_register_form');
    var lvmohan_btn = document.getElementById('lvmohan_admin_register_btn');
    var lvmohan_error = document.getElementById('lvmohan_admin_register_error');

    lvmohan_form.addEventListener('submit', function (lvmohan_event) {
      lvmohan_event.preventDefault();

      var lvmohan_username = document.getElementById('lvmohan_admin_username').value.trim();
      var lvmohan_nickname = document.getElementById('lvmohan_admin_nickname').value.trim();
      var lvmohan_password = document.getElementById('lvmohan_admin_password').value;
      var lvmohan_password2 = document.getElementById('lvmohan_admin_password2').value;

      lvmohan_error.textContent = '';

      if (!lvmohan_RE_USERNAME.test(lvmohan_username)) {
        lvmohan_error.textContent = '账号需为 3-20 位字母、数字或下划线';
        return;
      }
      if (!lvmohan_RE_PASSWORD.test(lvmohan_password)) {
        lvmohan_error.textContent = '密码需为 6-20 位且不含空格';
        return;
      }
      if (lvmohan_password !== lvmohan_password2) {
        lvmohan_error.textContent = '两次输入的密码不一致';
        return;
      }

      lvmohan_btn.disabled = true;
      lvmohan_btn.textContent = '注册中…';

      lvmohan_admin
        .api('/register', {
          method: 'POST',
          body: {
            lvmohan_username: lvmohan_username,
            lvmohan_password: lvmohan_password,
            lvmohan_nickname: lvmohan_nickname || lvmohan_username
          }
        })
        .then(function (lvmohan_data) {
          lvmohan_admin.setLogin(lvmohan_data.lvmohan_token, lvmohan_data.lvmohan_admin);
          lvmohan_admin.toast('注册成功，正在进入后台');
          setTimeout(function () {
            location.href = 'index.html';
          }, 500);
        })
        .catch(function (lvmohan_err) {
          console.error('[lvmohan][admin-register] 注册失败', lvmohan_err);
          lvmohan_error.textContent = lvmohan_err.msg || '注册失败，请更换账号后重试';
          lvmohan_btn.disabled = false;
          lvmohan_btn.textContent = '注册并进入后台';
        });
    });
  });
})();
