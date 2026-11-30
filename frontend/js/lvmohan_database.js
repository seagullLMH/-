/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：数据库连接测试页面脚本，负责调用后端接口并渲染成功/失败提示
 */

(function () {
  'use strict';

  var lvmohan_api = {
    lvmohan_config: '/api/lvmohan/database/config',
    lvmohan_test: '/api/lvmohan/database/test'
  };

  var lvmohan_el = {};

  function lvmohan_cacheElements() {
    lvmohan_el.form = document.getElementById('lvmohan_db_form');
    lvmohan_el.username = document.getElementById('lvmohan_username');
    lvmohan_el.password = document.getElementById('lvmohan_password');
    lvmohan_el.host = document.getElementById('lvmohan_host');
    lvmohan_el.database = document.getElementById('lvmohan_database');
    lvmohan_el.submitBtn = document.getElementById('lvmohan_submit_btn');
    lvmohan_el.resetBtn = document.getElementById('lvmohan_reset_btn');
    lvmohan_el.result = document.getElementById('lvmohan_result');
    lvmohan_el.resultText = document.getElementById('lvmohan_result_text');
    lvmohan_el.resultMeta = document.getElementById('lvmohan_result_meta');
    lvmohan_el.metaVersion = document.getElementById('lvmohan_meta_version');
    lvmohan_el.metaDatabase = document.getElementById('lvmohan_meta_database');
    lvmohan_el.metaTables = document.getElementById('lvmohan_meta_tables');
    lvmohan_el.json = document.getElementById('lvmohan_response_json');
    lvmohan_el.stateDot = document.getElementById('lvmohan_state_dot');
    lvmohan_el.stateText = document.getElementById('lvmohan_state_text');
  }

  // 渲染提示信息
  function lvmohan_showResult(lvmohan_isOk, lvmohan_msg) {
    lvmohan_el.result.className = 'lvmohan_result lvmohan_result_show ' +
      (lvmohan_isOk ? 'lvmohan_result_ok' : 'lvmohan_result_err');
    lvmohan_el.resultText.textContent = (lvmohan_isOk ? '✔ ' : '✖ ') + lvmohan_msg;

    lvmohan_el.stateDot.className = 'lvmohan_db_dot ' +
      (lvmohan_isOk ? 'lvmohan_db_dot_ok' : 'lvmohan_db_dot_err');
    lvmohan_el.stateText.textContent = lvmohan_isOk ? '连接成功' : '连接失败';
  }

  // 渲染接口返回的原始 JSON
  function lvmohan_showJson(lvmohan_data) {
    lvmohan_el.json.className = 'lvmohan_code_block lvmohan_code_block_show';
    lvmohan_el.json.textContent = JSON.stringify(lvmohan_data, null, 2);
  }

  // 加载默认连接配置（不含密码）
  function lvmohan_loadConfig() {
    fetch(lvmohan_api.lvmohan_config)
      .then(function (lvmohan_response) {
        return lvmohan_response.json();
      })
      .then(function (lvmohan_result) {
        console.log('[lvmohan] 默认数据库配置：', lvmohan_result);
        if (lvmohan_result.code !== 0 || !lvmohan_result.data) {
          return;
        }
        lvmohan_el.username.value = lvmohan_result.data.lvmohan_user || '';
        lvmohan_el.host.value = lvmohan_result.data.lvmohan_host || '';
        lvmohan_el.database.value = lvmohan_result.data.lvmohan_database || '';
      })
      .catch(function (lvmohan_error) {
        console.error('[lvmohan] 获取默认数据库配置失败：', lvmohan_error);
      });
  }

  // 提交连接测试
  function lvmohan_submitTest(lvmohan_event) {
    lvmohan_event.preventDefault();

    var lvmohan_payload = {
      lvmohan_user: lvmohan_el.username.value.trim(),
      lvmohan_password: lvmohan_el.password.value,
      lvmohan_host: lvmohan_el.host.value.trim(),
      lvmohan_database: lvmohan_el.database.value.trim()
    };

    if (!lvmohan_payload.lvmohan_user) {
      lvmohan_showResult(false, '请先输入数据库用户名');
      return;
    }

    console.log('[lvmohan] 发起数据库连接测试：', {
      lvmohan_user: lvmohan_payload.lvmohan_user,
      lvmohan_host: lvmohan_payload.lvmohan_host,
      lvmohan_database: lvmohan_payload.lvmohan_database
    });

    lvmohan_el.submitBtn.disabled = true;
    lvmohan_el.submitBtn.textContent = '连接中...';

    fetch(lvmohan_api.lvmohan_test, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lvmohan_payload)
    })
      .then(function (lvmohan_response) {
        return lvmohan_response.json();
      })
      .then(function (lvmohan_result) {
        lvmohan_showJson(lvmohan_result);

        if (lvmohan_result.code === 0) {
          console.log('[lvmohan] 数据库连接成功：', lvmohan_result);
          lvmohan_showResult(true, lvmohan_result.msg);
          lvmohan_el.resultMeta.style.display = 'grid';
          lvmohan_el.metaVersion.textContent = lvmohan_result.data.lvmohan_version || '-';
          lvmohan_el.metaDatabase.textContent = lvmohan_result.data.lvmohan_database || '-';
          lvmohan_el.metaTables.textContent = String(lvmohan_result.data.lvmohan_table_count);
        } else {
          console.error('[lvmohan] 数据库连接失败：', lvmohan_result.msg);
          lvmohan_showResult(false, lvmohan_result.msg);
          lvmohan_el.resultMeta.style.display = 'none';
        }
      })
      .catch(function (lvmohan_error) {
        console.error('[lvmohan] 请求数据库测试接口异常：', lvmohan_error);
        lvmohan_showResult(false, '请求失败，请确认后端服务是否已启动（端口 9119）');
        lvmohan_el.resultMeta.style.display = 'none';
      })
      .finally(function () {
        lvmohan_el.submitBtn.disabled = false;
        lvmohan_el.submitBtn.textContent = '测试连接';
      });
  }

  function lvmohan_init() {
    lvmohan_cacheElements();
    lvmohan_el.form.addEventListener('submit', lvmohan_submitTest);
    lvmohan_el.resetBtn.addEventListener('click', function () {
      lvmohan_el.result.className = 'lvmohan_result';
      lvmohan_el.resultMeta.style.display = 'none';
      lvmohan_el.json.className = 'lvmohan_code_block';
      lvmohan_el.stateDot.className = 'lvmohan_db_dot';
      lvmohan_el.stateText.textContent = '尚未测试';
      window.setTimeout(lvmohan_loadConfig, 0);
    });
    lvmohan_loadConfig();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', lvmohan_init);
  } else {
    lvmohan_init();
  }
})();
