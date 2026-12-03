/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：AI 音乐助手逻辑（服务状态、AI 乐评打字机效果、AI 找歌意图解析与结果渲染）
 */

(function () {
  var lvmohan_ui = window.lvmohan_ui;
  var lvmohan_api = window.lvmohan_api;

  var lvmohan_hotSongs = [];
  var lvmohan_selectedId = 0;
  var lvmohan_typingTimer = null;

  var lvmohan_el = {
    status: document.getElementById('lvmohan_ai_status'),
    foot: document.getElementById('lvmohan_ai_foot'),
    songs: document.getElementById('lvmohan_ai_songs'),
    reviewBtn: document.getElementById('lvmohan_ai_review_btn'),
    reviewOutput: document.getElementById('lvmohan_ai_review_output'),
    searchBtn: document.getElementById('lvmohan_ai_search_btn'),
    input: document.getElementById('lvmohan_ai_input'),
    examples: document.getElementById('lvmohan_ai_examples'),
    intent: document.getElementById('lvmohan_ai_intent'),
    result: document.getElementById('lvmohan_ai_result'),
    panelReview: document.getElementById('lvmohan_ai_panel_review'),
    panelSearch: document.getElementById('lvmohan_ai_panel_search')
  };

  /* ===== 服务状态 ===== */
  function lvmohan_loadStatus() {
    lvmohan_api
      .request('/ai/status')
      .then(function (lvmohan_data) {
        var lvmohan_ok = Boolean(lvmohan_data.lvmohan_configured);
        lvmohan_el.status.textContent = lvmohan_ok ? '已接入大模型' : '本地降级模式';
        lvmohan_el.status.classList.toggle('lvmohan_ai-status--ok', lvmohan_ok);
        lvmohan_el.foot.textContent = '大模型服务：硅基流动 · ' + (lvmohan_data.lvmohan_model || 'DeepSeek-V4.1-Flash');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][ai] 状态获取失败', lvmohan_err);
        lvmohan_el.status.textContent = '服务异常';
      });
  }

  /* ===== 歌曲选择器 ===== */
  function lvmohan_loadSongs() {
    lvmohan_api
      .request('/songs/hot?lvmohan_limit=6')
      .then(function (lvmohan_data) {
        lvmohan_hotSongs = lvmohan_data.lvmohan_list || [];
        if (!lvmohan_hotSongs.length) {
          lvmohan_el.songs.innerHTML = '<p class="lvmohan_ai-tip">暂无歌曲数据</p>';
          return;
        }
        lvmohan_selectedId = Number(lvmohan_hotSongs[0].lvmohan_id);
        lvmohan_el.songs.innerHTML = lvmohan_hotSongs
          .map(function (lvmohan_song) {
            return (
              '<button class="lvmohan_ai-song' +
              (Number(lvmohan_song.lvmohan_id) === lvmohan_selectedId ? ' lvmohan_ai-song--active' : '') +
              '" data-lvmohan-ai-song="' + lvmohan_song.lvmohan_id + '">' +
              '<img src="' + (lvmohan_song.lvmohan_cover || '') + '" alt="">' +
              '<span class="lvmohan_ai-song__name">' + lvmohan_ui.escape(lvmohan_song.lvmohan_name) + '</span>' +
              '</button>'
            );
          })
          .join('');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][ai] 歌曲加载失败', lvmohan_err);
        lvmohan_el.songs.innerHTML = '<p class="lvmohan_ai-tip">歌曲加载失败</p>';
      });
  }

  /* ===== 打字机效果 ===== */
  function lvmohan_typeText(lvmohan_text, lvmohan_metaText) {
    clearInterval(lvmohan_typingTimer);
    lvmohan_el.reviewOutput.innerHTML = '<span id="lvmohan_ai_typing"></span>';
    var lvmohan_typing = document.getElementById('lvmohan_ai_typing');
    lvmohan_typing.classList.add('lvmohan_ai-cursor');

    var lvmohan_index = 0;
    var lvmohan_full = String(lvmohan_text || '');
    lvmohan_typingTimer = setInterval(function () {
      lvmohan_index += 2;
      lvmohan_typing.textContent = lvmohan_full.slice(0, lvmohan_index);
      if (lvmohan_index >= lvmohan_full.length) {
        clearInterval(lvmohan_typingTimer);
        lvmohan_typing.classList.remove('lvmohan_ai-cursor');
        if (lvmohan_metaText) {
          lvmohan_el.reviewOutput.insertAdjacentHTML(
            'beforeend',
            '<span class="lvmohan_ai-meta">' + lvmohan_ui.escape(lvmohan_metaText) + '</span>'
          );
        }
      }
    }, 28);
  }

  /* ===== AI 乐评 ===== */
  function lvmohan_generateReview() {
    if (!lvmohan_selectedId) {
      lvmohan_ui.toast('请先选择一首歌');
      return;
    }
    lvmohan_el.reviewBtn.disabled = true;
    lvmohan_el.reviewOutput.innerHTML = '<p class="lvmohan_ai-placeholder lvmohan_breath">AI 正在戴上耳机认真听歌…</p>';

    lvmohan_api
      .request('/ai/review', { method: 'POST', body: { lvmohan_song_id: lvmohan_selectedId } })
      .then(function (lvmohan_data) {
        lvmohan_typeText(
          lvmohan_data.lvmohan_review || 'AI 暂时没有写出乐评',
          '《' + lvmohan_data.lvmohan_song_name + '》· ' + (lvmohan_data.lvmohan_model || '') +
            ' · ' + (lvmohan_data.lvmohan_source === 'llm' ? '大模型实时生成' : '本地模板')
        );
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][ai] 乐评生成失败', lvmohan_err);
        lvmohan_el.reviewOutput.innerHTML =
          '<p class="lvmohan_ai-placeholder">' + lvmohan_ui.escape(lvmohan_err.msg || 'AI 乐评生成失败') + '</p>';
      })
      .then(function () {
        lvmohan_el.reviewBtn.disabled = false;
      });
  }

  /* ===== AI 找歌 ===== */
  function lvmohan_renderIntent(lvmohan_intent, lvmohan_meta) {
    if (!lvmohan_intent) {
      lvmohan_el.intent.innerHTML = '';
      return;
    }
    lvmohan_el.intent.innerHTML =
      '<div class="lvmohan_ai-intent__card">' +
      '<div class="lvmohan_ai-intent__row"><span class="lvmohan_ai-intent__label">推荐分类</span>' +
      '<span class="lvmohan_ai-intent__value">' + lvmohan_ui.escape(lvmohan_intent.lvmohan_category || '综合') + '</span></div>' +
      '<div class="lvmohan_ai-intent__row"><span class="lvmohan_ai-intent__label">情绪氛围</span>' +
      '<span class="lvmohan_ai-intent__value">' + lvmohan_ui.escape(lvmohan_intent.lvmohan_mood || '—') + '</span></div>' +
      '<div class="lvmohan_ai-intent__row"><span class="lvmohan_ai-intent__label">关键词</span>' +
      '<span class="lvmohan_ai-intent__value">' +
      (lvmohan_intent.lvmohan_keywords || []).map(function (lvmohan_word) {
        return '<span class="lvmohan_tag" style="margin-right:6px">' + lvmohan_ui.escape(lvmohan_word) + '</span>';
      }).join('') + '</span></div>' +
      '<div class="lvmohan_ai-intent__row"><span class="lvmohan_ai-intent__label">理解依据</span>' +
      '<span class="lvmohan_ai-intent__value">' + lvmohan_ui.escape(lvmohan_intent.lvmohan_reason || '') + '</span></div>' +
      '<div class="lvmohan_ai-intent__row"><span class="lvmohan_ai-intent__label">解析来源</span>' +
      '<span class="lvmohan_ai-intent__value">' + lvmohan_ui.escape(lvmohan_meta) + '</span></div>' +
      '</div>';
  }

  function lvmohan_aiFind() {
    var lvmohan_keyword = lvmohan_el.input.value.trim();
    if (!lvmohan_keyword) {
      lvmohan_ui.toast('先用一句话描述你想听的歌');
      return;
    }
    lvmohan_el.searchBtn.disabled = true;
    lvmohan_el.intent.innerHTML = '';
    lvmohan_el.result.innerHTML = '<p class="lvmohan_ai-tip lvmohan_breath">AI 正在理解你的需求…</p>';

    lvmohan_api
      .request('/ai/search', { method: 'POST', body: { lvmohan_keyword: lvmohan_keyword } })
      .then(function (lvmohan_data) {
        lvmohan_renderIntent(
          lvmohan_data.lvmohan_intent,
          (lvmohan_data.lvmohan_source === 'llm' ? '大模型语义解析' : '本地关键词规则') +
            ' · ' + (lvmohan_data.lvmohan_model || '')
        );

        var lvmohan_list = lvmohan_data.lvmohan_list || [];
        if (!lvmohan_list.length) {
          lvmohan_el.result.innerHTML = lvmohan_ui.emptyHTML('没有找到匹配的歌曲，试试换个说法');
          return;
        }
        lvmohan_el.result.innerHTML = lvmohan_list
          .map(function (lvmohan_song) {
            return (
              '<div class="lvmohan_ai-songrow" data-lvmohan-ai-song-id="' + lvmohan_song.lvmohan_id + '">' +
              '<img src="' + (lvmohan_song.lvmohan_cover || '') + '" alt="">' +
              '<span class="lvmohan_ai-songrow__main">' +
              '<span class="lvmohan_ai-songrow__name">' + lvmohan_ui.escape(lvmohan_song.lvmohan_name) + '</span>' +
              '<span class="lvmohan_ai-songrow__meta">' +
              lvmohan_ui.escape(lvmohan_song.lvmohan_artist_name || '') + ' · ' +
              lvmohan_ui.escape(lvmohan_song.lvmohan_category || '') +
              '</span></span></div>'
            );
          })
          .join('');
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][ai] AI 找歌失败', lvmohan_err);
        lvmohan_el.result.innerHTML = lvmohan_ui.emptyHTML(lvmohan_err.msg || 'AI 找歌失败');
      })
      .then(function () {
        lvmohan_el.searchBtn.disabled = false;
      });
  }

  /* ===== 事件 ===== */
  lvmohan_el.songs.addEventListener('click', function (lvmohan_event) {
    var lvmohan_btn = lvmohan_event.target.closest('[data-lvmohan-ai-song]');
    if (!lvmohan_btn) return;
    lvmohan_selectedId = Number(lvmohan_btn.getAttribute('data-lvmohan-ai-song'));
    Array.prototype.forEach.call(lvmohan_el.songs.querySelectorAll('.lvmohan_ai-song'), function (lvmohan_node) {
      lvmohan_node.classList.toggle('lvmohan_ai-song--active', lvmohan_node === lvmohan_btn);
    });
  });

  lvmohan_el.reviewBtn.addEventListener('click', lvmohan_generateReview);
  lvmohan_el.searchBtn.addEventListener('click', lvmohan_aiFind);

  lvmohan_el.examples.addEventListener('click', function (lvmohan_event) {
    var lvmohan_btn = lvmohan_event.target.closest('[data-lvmohan-example]');
    if (!lvmohan_btn) return;
    lvmohan_el.input.value = lvmohan_btn.getAttribute('data-lvmohan-example');
    lvmohan_aiFind();
  });

  lvmohan_el.result.addEventListener('click', function (lvmohan_event) {
    var lvmohan_row = lvmohan_event.target.closest('[data-lvmohan-ai-song-id]');
    if (!lvmohan_row) return;
    location.href = 'song-detail.html?id=' + lvmohan_row.getAttribute('data-lvmohan-ai-song-id');
  });

  document.querySelector('.lvmohan_ai-tabs').addEventListener('click', function (lvmohan_event) {
    var lvmohan_btn = lvmohan_event.target.closest('[data-lvmohan-ai-tab]');
    if (!lvmohan_btn) return;
    var lvmohan_tab = lvmohan_btn.getAttribute('data-lvmohan-ai-tab');
    Array.prototype.forEach.call(document.querySelectorAll('.lvmohan_ai-tab'), function (lvmohan_node) {
      lvmohan_node.classList.toggle('lvmohan_ai-tab--active', lvmohan_node === lvmohan_btn);
    });
    lvmohan_el.panelReview.classList.toggle('lvmohan_ai-panel--hide', lvmohan_tab !== 'review');
    lvmohan_el.panelSearch.classList.toggle('lvmohan_ai-panel--hide', lvmohan_tab !== 'search');
    document.getElementById('lvmohan_main').scrollTop = 0;
  });

  document.addEventListener('DOMContentLoaded', function () {
    lvmohan_ui.renderTabbar('ai');
    lvmohan_loadStatus();
    lvmohan_loadSongs();
  });
})();
