/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：登录 / 注册页共用逻辑（表单校验、密码可见切换、调用鉴权接口、按 redirect 参数回跳）
 */

(function () {
  var lvmohan_ui = window.lvmohan_ui;
  var lvmohan_api = window.lvmohan_api;

  var lvmohan_redirect = lvmohan_ui.qs('lvmohan_redirect');

  function lvmohan_setError(lvmohan_inputId, lvmohan_errorId, lvmohan_message) {
    var lvmohan_input = document.getElementById(lvmohan_inputId);
    var lvmohan_error = document.getElementById(lvmohan_errorId);
    if (lvmohan_input) lvmohan_input.classList.toggle('lvmohan_input--error', Boolean(lvmohan_message));
    if (lvmohan_error) lvmohan_error.textContent = lvmohan_message || '';
  }

  function lvmohan_bindEye(lvmohan_buttonId, lvmohan_inputId) {
    var lvmohan_button = document.getElementById(lvmohan_buttonId);
    var lvmohan_input = document.getElementById(lvmohan_inputId);
    if (!lvmohan_button || !lvmohan_input) return;
    lvmohan_button.addEventListener('click', function () {
      var lvmohan_show = lvmohan_input.type === 'password';
      lvmohan_input.type = lvmohan_show ? 'text' : 'password';
      lvmohan_button.innerHTML = window.lvmohan_icon(lvmohan_show ? 'lock' : 'eye');
    });
  }

  function lvmohan_goBack() {
    if (lvmohan_redirect) {
      location.href = decodeURIComponent(lvmohan_redirect);
    } else {
      location.href = 'index.html';
    }
  }

  /* ===== 登录 ===== */
  function lvmohan_initLogin() {
    var lvmohan_submit = document.getElementById('lvmohan_login_submit');
    if (!lvmohan_submit) return;

    lvmohan_bindEye('lvmohan_login_eye', 'lvmohan_login_password');

    lvmohan_submit.addEventListener('click', function () {
      var lvmohan_username = document.getElementById('lvmohan_login_username').value.trim();
      var lvmohan_password = document.getElementById('lvmohan_login_password').value;

      lvmohan_setError('lvmohan_login_username', 'lvmohan_login_username_error', '');
      lvmohan_setError('lvmohan_login_password', 'lvmohan_login_password_error', '');

      if (!lvmohan_username) {
        lvmohan_setError('lvmohan_login_username', 'lvmohan_login_username_error', '请输入用户名');
        return;
      }
      if (!lvmohan_password) {
        lvmohan_setError('lvmohan_login_password', 'lvmohan_login_password_error', '请输入密码');
        return;
      }

      lvmohan_submit.disabled = true;
      lvmohan_submit.textContent = '登录中…';

      lvmohan_api
        .request('/auth/login', {
          method: 'POST',
          body: { lvmohan_username: lvmohan_username, lvmohan_password: lvmohan_password }
        })
        .then(function (lvmohan_data) {
          lvmohan_api.setLogin(lvmohan_data.lvmohan_token, lvmohan_data.lvmohan_user);
          lvmohan_ui.toast('欢迎回来，' + (lvmohan_data.lvmohan_user.lvmohan_nickname || lvmohan_username));
          setTimeout(lvmohan_goBack, 600);
        })
        .catch(function (lvmohan_err) {
          console.error('[lvmohan][login] 登录失败', lvmohan_err);
          lvmohan_setError('lvmohan_login_password', 'lvmohan_login_password_error', lvmohan_err.msg || '登录失败');
          lvmohan_submit.disabled = false;
          lvmohan_submit.textContent = '登录';
        });
    });

    document.getElementById('lvmohan_login_forgot').addEventListener('click', function () {
      lvmohan_ui.toast('课程演示项目暂未开放找回密码');
    });
  }

  /* ===== 注册 ===== */
  function lvmohan_initRegister() {
    var lvmohan_submit = document.getElementById('lvmohan_reg_submit');
    if (!lvmohan_submit) return;

    lvmohan_bindEye('lvmohan_reg_eye', 'lvmohan_reg_password');

    lvmohan_submit.addEventListener('click', function () {
      var lvmohan_username = document.getElementById('lvmohan_reg_username').value.trim();
      var lvmohan_nickname = document.getElementById('lvmohan_reg_nickname').value.trim();
      var lvmohan_password = document.getElementById('lvmohan_reg_password').value;
      var lvmohan_password2 = document.getElementById('lvmohan_reg_password2').value;
      var lvmohan_agree = document.getElementById('lvmohan_reg_agree').checked;

      ['username', 'nickname', 'password', 'password2'].forEach(function (lvmohan_key) {
        lvmohan_setError('lvmohan_reg_' + lvmohan_key, 'lvmohan_reg_' + lvmohan_key + '_error', '');
      });

      if (lvmohan_username.length < 3 || lvmohan_username.length > 20) {
        lvmohan_setError('lvmohan_reg_username', 'lvmohan_reg_username_error', '用户名长度需为 3-20 个字符');
        return;
      }
      if (lvmohan_nickname.length > 20) {
        lvmohan_setError('lvmohan_reg_nickname', 'lvmohan_reg_nickname_error', '昵称不能超过 20 个字符');
        return;
      }
      if (lvmohan_password.length < 6) {
        lvmohan_setError('lvmohan_reg_password', 'lvmohan_reg_password_error', '密码长度不能少于 6 位');
        return;
      }
      if (lvmohan_password !== lvmohan_password2) {
        lvmohan_setError('lvmohan_reg_password2', 'lvmohan_reg_password2_error', '两次输入的密码不一致');
        return;
      }
      if (!lvmohan_agree) {
        lvmohan_ui.toast('请先勾选同意用户协议');
        return;
      }

      lvmohan_submit.disabled = true;
      lvmohan_submit.textContent = '注册中…';

      lvmohan_api
        .request('/auth/register', {
          method: 'POST',
          body: {
            lvmohan_username: lvmohan_username,
            lvmohan_password: lvmohan_password,
            lvmohan_nickname: lvmohan_nickname || lvmohan_username
          }
        })
        .then(function (lvmohan_data) {
          lvmohan_api.setLogin(lvmohan_data.lvmohan_token, lvmohan_data.lvmohan_user);
          lvmohan_ui.toast('注册成功，已自动登录');
          setTimeout(function () {
            location.href = 'index.html';
          }, 700);
        })
        .catch(function (lvmohan_err) {
          console.error('[lvmohan][register] 注册失败', lvmohan_err);
          lvmohan_setError('lvmohan_reg_username', 'lvmohan_reg_username_error', lvmohan_err.msg || '注册失败');
          lvmohan_submit.disabled = false;
          lvmohan_submit.textContent = '注册并登录';
        });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    lvmohan_initLogin();
    lvmohan_initRegister();
  });
})();
