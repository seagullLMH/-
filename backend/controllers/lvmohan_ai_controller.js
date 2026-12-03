/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：大模型（LLM）能力接口
 *       1）AI 乐评：根据歌曲信息与真实评论，生成一段乐评文案
 *       2）AI 找歌：把自然语言（如「适合下雨天听的歌」）识别成分类与关键词，再回查数据库
 *       未配置密钥时自动降级为本地规则生成，保证功能可运行（响应中会标明 lvmohan_source）
 */

const { lvmohan_pool } = require('../config/lvmohan_db');
const { lvmohan_ok, lvmohan_fail } = require('../utils/lvmohan_response');
const lvmohan_llm = require('../utils/lvmohan_llm');

const lvmohan_CATEGORIES = ['流行', '摇滚', '民谣', '治愈', '独立', '电子', '说唱'];

// 本地降级用：关键词 → 分类 的词典
const lvmohan_MOOD_WORDS = {
  治愈: ['治愈', '难过', '失恋', '深夜', '安静', '孤独', 'emo', '失眠'],
  民谣: ['民谣', '吉他', '家乡', '远方', '故事'],
  摇滚: ['摇滚', '燃', '热血', '嘶吼', 'live'],
  电子: ['电子', '节奏', 'dj', '夜店', '蹦迪'],
  说唱: ['说唱', 'rap', '嘻哈', 'flow'],
  独立: ['独立', '小众', '文艺'],
  流行: ['流行', '好听', '热门', '榜单']
};

/**
 * 检查 LLM 是否可用
 * GET /api/lvmohan/ai/status
 */
function lvmohan_status(lvmohan_req, lvmohan_res) {
  lvmohan_ok(lvmohan_res, '获取 AI 服务状态成功', {
    lvmohan_configured: lvmohan_llm.lvmohan_hasKey(),
    lvmohan_model: lvmohan_llm.lvmohan_LLM_MODEL,
    lvmohan_features: ['ai_review', 'ai_search']
  });
}

/**
 * 读取歌曲基础信息 + 热门评论
 */
async function lvmohan_loadSongContext(lvmohan_songId) {
  const [lvmohan_songs] = await lvmohan_pool.query(
    `SELECT s.lvmohan_id, s.lvmohan_name, s.lvmohan_category, s.lvmohan_play_count,
            a.lvmohan_name AS lvmohan_artist_name, al.lvmohan_name AS lvmohan_album_name
     FROM lvmohan_song s
     LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
     LEFT JOIN lvmohan_album al ON al.lvmohan_id = s.lvmohan_album_id
     WHERE s.lvmohan_id = ?`,
    [lvmohan_songId]
  );
  if (!lvmohan_songs.length) return null;

  const [lvmohan_comments] = await lvmohan_pool.query(
    `SELECT lvmohan_content FROM lvmohan_comment
     WHERE lvmohan_song_id = ? AND lvmohan_status = 1
     ORDER BY lvmohan_like_count DESC LIMIT 3`,
    [lvmohan_songId]
  );

  return {
    lvmohan_song: lvmohan_songs[0],
    lvmohan_comments: lvmohan_comments.map(function (lvmohan_c) {
      return lvmohan_c.lvmohan_content;
    })
  };
}

/**
 * 降级乐评（无密钥时）：模板化生成，保证接口永远可用
 */
function lvmohan_localReview(lvmohan_ctx) {
  const lvmohan_song = lvmohan_ctx.lvmohan_song;
  const lvmohan_cat = lvmohan_song.lvmohan_category || '流行';
  const lvmohan_parts = [
    `《${lvmohan_song.lvmohan_name}》是 ${lvmohan_song.lvmohan_artist_name || '这位歌手'} 的一首${lvmohan_cat}作品。`,
    `前奏一起，情绪就被拉进它设定好的场景里，副歌部分的旋律线条干净利落，听两遍就能跟着哼。`,
    lvmohan_ctx.lvmohan_comments.length
      ? `有听众写道「${lvmohan_ctx.lvmohan_comments[0].slice(0, 40)}」，这大概就是这首歌最准确的注脚。`
      : '它不急着讨好谁，只是把一段情绪完整地交给你。',
    '戴上耳机，音量调到刚刚好，让它陪你走完这一小段路。'
  ];
  return lvmohan_parts.join('');
}

/**
 * AI 乐评
 * POST /api/lvmohan/ai/review   body: { lvmohan_song_id }
 */
async function lvmohan_review(lvmohan_req, lvmohan_res) {
  const lvmohan_songId = parseInt(
    (lvmohan_req.body && lvmohan_req.body.lvmohan_song_id) || lvmohan_req.query.lvmohan_song_id,
    10
  );
  if (!lvmohan_songId) {
    return lvmohan_fail(lvmohan_res, '请传入歌曲 id（lvmohan_song_id）');
  }

  const lvmohan_ctx = await lvmohan_loadSongContext(lvmohan_songId);
  if (!lvmohan_ctx) {
    return lvmohan_fail(lvmohan_res, '歌曲不存在');
  }

  const lvmohan_song = lvmohan_ctx.lvmohan_song;
  let lvmohan_text = '';
  let lvmohan_source = 'llm';

  try {
    lvmohan_text = await lvmohan_llm.lvmohan_chat(
      [
        {
          role: 'system',
          content:
            '你是一位资深音乐乐评人，为音乐 App 写「歌曲热评」。要求：中文，100~140 字，语气真诚有画面感，不要标题、不要分点、不要表情符号，只输出正文。'
        },
        {
          role: 'user',
          content:
            `歌曲：《${lvmohan_song.lvmohan_name}》\n` +
            `歌手：${lvmohan_song.lvmohan_artist_name || '未知'}\n` +
            `专辑：${lvmohan_song.lvmohan_album_name || '未知'}\n` +
            `分类：${lvmohan_song.lvmohan_category || '流行'}\n` +
            `播放量：${lvmohan_song.lvmohan_play_count}\n` +
            (lvmohan_ctx.lvmohan_comments.length
              ? `真实用户评论参考：\n- ${lvmohan_ctx.lvmohan_comments.join('\n- ')}\n`
              : '') +
            '请为这首歌写一段乐评。'
        }
      ],
      { temperature: 0.9, maxTokens: 800 }
    );
  } catch (lvmohan_err) {
    console.error('[lvmohan] AI 乐评调用失败，降级为本地生成：', lvmohan_err.message);
    lvmohan_text = lvmohan_localReview(lvmohan_ctx);
    lvmohan_source = 'local';
  }

  lvmohan_ok(lvmohan_res, lvmohan_source === 'llm' ? 'AI 乐评生成成功' : 'AI 未配置，已使用本地文案', {
    lvmohan_song_id: lvmohan_songId,
    lvmohan_song_name: lvmohan_song.lvmohan_name,
    lvmohan_source: lvmohan_source,
    lvmohan_model: lvmohan_llm.lvmohan_LLM_MODEL,
    lvmohan_review: lvmohan_text
  });
}

/**
 * 降级找歌（无密钥时）：关键词 → 分类
 */
function lvmohan_localIntent(lvmohan_keyword) {
  const lvmohan_kw = lvmohan_keyword.toLowerCase();
  let lvmohan_category = '';
  for (const lvmohan_cat in lvmohan_MOOD_WORDS) {
    const lvmohan_hit = lvmohan_MOOD_WORDS[lvmohan_cat].some(function (lvmohan_w) {
      return lvmohan_kw.indexOf(lvmohan_w.toLowerCase()) >= 0;
    });
    if (lvmohan_hit) {
      lvmohan_category = lvmohan_cat;
      break;
    }
  }
  return {
    lvmohan_category: lvmohan_category,
    lvmohan_keywords: [lvmohan_keyword],
    lvmohan_mood: '',
    lvmohan_reason: lvmohan_category ? `关键词命中「${lvmohan_category}」分类` : '未识别到明确情绪，按关键词检索'
  };
}

/**
 * AI 找歌（搜索意图识别 + 检索）
 * POST /api/lvmohan/ai/search   body: { lvmohan_keyword }
 */
async function lvmohan_search(lvmohan_req, lvmohan_res) {
  const lvmohan_keyword = String(
    (lvmohan_req.body && lvmohan_req.body.lvmohan_keyword) || lvmohan_req.query.lvmohan_keyword || ''
  ).trim();

  if (!lvmohan_keyword) {
    return lvmohan_fail(lvmohan_res, '请输入你想听的歌（lvmohan_keyword）');
  }

  let lvmohan_intent = null;
  let lvmohan_source = 'llm';

  try {
    const lvmohan_parsed = await lvmohan_llm.lvmohan_chatJSON(
      [
        {
          role: 'system',
          content:
            '你是音乐 App 的搜索意图识别模块。用户会用自然语言描述想听的歌，你要输出 JSON，' +
            '格式：{"category":"分类","keywords":["关键词"],"mood":"情绪","reason":"一句话说明"}。' +
            `category 只能从这些里选一个或留空字符串：${lvmohan_CATEGORIES.join('、')}。` +
            'keywords 给 1~3 个可用于数据库模糊匹配的中文词（歌名/歌手/风格）。只输出 JSON，不要其他文字。'
        },
        { role: 'user', content: '用户输入：' + lvmohan_keyword }
      ],
      { temperature: 0.3, maxTokens: 600 }
    );

    // 模型返回的是英文键名，统一映射成项目命名规范
    lvmohan_intent = {
      lvmohan_category: String(lvmohan_parsed.category || lvmohan_parsed.lvmohan_category || '').trim(),
      lvmohan_keywords: Array.isArray(lvmohan_parsed.keywords)
        ? lvmohan_parsed.keywords
        : Array.isArray(lvmohan_parsed.lvmohan_keywords)
          ? lvmohan_parsed.lvmohan_keywords
          : [],
      lvmohan_mood: String(lvmohan_parsed.mood || lvmohan_parsed.lvmohan_mood || '').trim(),
      lvmohan_reason: String(lvmohan_parsed.reason || lvmohan_parsed.lvmohan_reason || '').trim()
    };

    // 思考型模型的 reasoning 会占用 max_tokens，若返回内容退化为原句则改用本地规则
    const lvmohan_kwList = lvmohan_intent.lvmohan_keywords;
    const lvmohan_degraded =
      !lvmohan_intent.lvmohan_category && lvmohan_kwList.length <= 1 && String(lvmohan_kwList[0] || '') === lvmohan_keyword;
    if (lvmohan_degraded) {
      throw new Error('大模型输出退化，改用本地规则');
    }
  } catch (lvmohan_err) {
    console.error('[lvmohan] AI 找歌调用失败，降级为本地规则：', lvmohan_err.message);
    lvmohan_intent = lvmohan_localIntent(lvmohan_keyword);
    lvmohan_source = 'local';
  }

  const lvmohan_category = String(lvmohan_intent.lvmohan_category || '').trim();
  const lvmohan_keywords = Array.isArray(lvmohan_intent.lvmohan_keywords)
    ? lvmohan_intent.lvmohan_keywords.filter(Boolean).slice(0, 3)
    : [];
  if (!lvmohan_keywords.length) lvmohan_keywords.push(lvmohan_keyword);

  // 按识别结果回查数据库：分类与关键词之间取并集（OR），避免条件过严导致空结果
  const lvmohan_or = [];
  const lvmohan_params = [];
  if (lvmohan_category) {
    lvmohan_or.push('s.lvmohan_category = ?');
    lvmohan_params.push(lvmohan_category);
  }
  const lvmohan_likeSql = lvmohan_keywords
    .map(function () {
      return '(s.lvmohan_name LIKE ? OR a.lvmohan_name LIKE ?)';
    })
    .join(' OR ');
  lvmohan_keywords.forEach(function (lvmohan_kw) {
    lvmohan_params.push('%' + lvmohan_kw + '%', '%' + lvmohan_kw + '%');
  });
  lvmohan_or.push('(' + lvmohan_likeSql + ')');

  const lvmohan_sql =
    `SELECT s.lvmohan_id, s.lvmohan_name, s.lvmohan_cover, s.lvmohan_category, s.lvmohan_play_count,
            s.lvmohan_duration, a.lvmohan_name AS lvmohan_artist_name
     FROM lvmohan_song s LEFT JOIN lvmohan_artist a ON a.lvmohan_id = s.lvmohan_artist_id
     WHERE ` +
    lvmohan_or.join(' OR ') +
    ' ORDER BY s.lvmohan_play_count DESC LIMIT 20';

  const [lvmohan_rows] = await lvmohan_pool.query(lvmohan_sql, lvmohan_params);

  lvmohan_ok(lvmohan_res, lvmohan_rows.length ? '已理解你的需求' : '暂时没找到特别合适的歌', {
    lvmohan_keyword: lvmohan_keyword,
    lvmohan_source: lvmohan_source,
    lvmohan_model: lvmohan_llm.lvmohan_LLM_MODEL,
    lvmohan_intent: {
      lvmohan_category: lvmohan_category,
      lvmohan_keywords: lvmohan_keywords,
      lvmohan_mood: lvmohan_intent.lvmohan_mood || '',
      lvmohan_reason: lvmohan_intent.lvmohan_reason || ''
    },
    lvmohan_total: lvmohan_rows.length,
    lvmohan_list: lvmohan_rows
  });
}

module.exports = {
  lvmohan_status,
  lvmohan_review,
  lvmohan_search
};
