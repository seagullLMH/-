/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：大模型调用封装（OpenAI 兼容协议，密钥只存在于后端 .env，前端不可见）
 *
 * 支持任意 OpenAI 兼容服务：DeepSeek、通义千问、硅基流动、月之暗面等，
 * 只需在 backend/.env 中配置 LLM_API_KEY / LLM_BASE_URL / LLM_MODEL 三个变量。
 */

const path = require('path');

require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const lvmohan_LLM_KEY = process.env.LLM_API_KEY || '';
const lvmohan_LLM_BASE = (process.env.LLM_BASE_URL || 'https://api.deepseek.com/v1').replace(/\/+$/, '');
const lvmohan_LLM_MODEL = process.env.LLM_MODEL || 'deepseek-chat';

/**
 * 是否已配置密钥
 */
function lvmohan_hasKey() {
  return Boolean(lvmohan_LLM_KEY);
}

/**
 * 调用大模型对话接口
 * @param {Array} lvmohan_messages [{ role, content }]
 * @param {Object} lvmohan_options { temperature, maxTokens, timeout }
 * @returns {Promise<string>} 模型回复文本
 */
async function lvmohan_chat(lvmohan_messages, lvmohan_options) {
  if (!lvmohan_hasKey()) {
    const lvmohan_err = new Error('未配置 LLM_API_KEY');
    lvmohan_err.lvmohan_code = 'NO_KEY';
    throw lvmohan_err;
  }

  const lvmohan_opts = lvmohan_options || {};
  const lvmohan_timeout = lvmohan_opts.timeout || 30000;
  const lvmohan_controller = new AbortController();
  const lvmohan_timer = setTimeout(function () {
    lvmohan_controller.abort();
  }, lvmohan_timeout);

  try {
    const lvmohan_response = await fetch(lvmohan_LLM_BASE + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + lvmohan_LLM_KEY
      },
      body: JSON.stringify({
        model: lvmohan_LLM_MODEL,
        messages: lvmohan_messages,
        temperature: lvmohan_opts.temperature === undefined ? 0.8 : lvmohan_opts.temperature,
        max_tokens: lvmohan_opts.maxTokens || 500,
        stream: false
      }),
      signal: lvmohan_controller.signal
    });

    if (!lvmohan_response.ok) {
      const lvmohan_text = await lvmohan_response.text();
      throw new Error('大模型接口返回 ' + lvmohan_response.status + '：' + lvmohan_text.slice(0, 200));
    }

    const lvmohan_json = await lvmohan_response.json();
    const lvmohan_content =
      lvmohan_json && lvmohan_json.choices && lvmohan_json.choices[0] && lvmohan_json.choices[0].message
        ? lvmohan_json.choices[0].message.content
        : '';

    if (!lvmohan_content) {
      throw new Error('大模型返回内容为空');
    }
    return String(lvmohan_content).trim();
  } finally {
    clearTimeout(lvmohan_timer);
  }
}

/**
 * 调用大模型并要求返回 JSON，自动容错解析
 * @param {Array} lvmohan_messages
 * @returns {Promise<Object>}
 */
async function lvmohan_chatJSON(lvmohan_messages, lvmohan_options) {
  const lvmohan_text = await lvmohan_chat(lvmohan_messages, lvmohan_options);
  if (process.env.LLM_DEBUG === '1') {
    console.log('[lvmohan][LLM RAW]', lvmohan_text.replace(/\n/g, ' '));
  }
  const lvmohan_match = lvmohan_text.match(/\{[\s\S]*\}/);
  if (!lvmohan_match) {
    throw new Error('大模型未返回合法 JSON：' + lvmohan_text.slice(0, 120));
  }
  return JSON.parse(lvmohan_match[0]);
}

module.exports = {
  lvmohan_LLM_MODEL,
  lvmohan_hasKey,
  lvmohan_chat,
  lvmohan_chatJSON
};
