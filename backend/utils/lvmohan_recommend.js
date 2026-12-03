/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：推荐算法核心库（纯函数，不依赖数据库，便于单元测试与报告讲解）
 *
 * 算法说明：
 *   本模块实现「混合推荐算法」，三个子模型加权融合：
 *   1）内容相似度模型（Content-Based）：把用户播放 / 点赞行为按分类聚合成口味向量，
 *      用余弦相似度衡量候选歌曲与用户口味的匹配程度；
 *   2）物品协同过滤模型（Item-CF）：用「同一用户听过 A 也听过 B」构造共现矩阵，
 *      按 sim(i,j) = |N(i)∩N(j)| / sqrt(|N(i)|·|N(j)|) 计算歌曲相似度；
 *   3）热度衰减模型（Hot-Decay）：score = (播放量 + 5×点赞量) × e^(-λt)，
 *      半衰期 30 天，越新的歌权重越高，避免老歌长期霸榜。
 *   最终得分 = 0.50×内容 + 0.35×协同 + 0.15×热度，冷启动（无行为）时退化为热度榜。
 */

// 自然对数 2，用于半衰期换算
const lvmohan_LN2 = Math.LN2;

/**
 * 指数时间衰减因子
 * @param {number} lvmohan_days 距今多少天
 * @param {number} lvmohan_halfLife 半衰期（天）
 * @returns {number} 0~1 之间的衰减系数
 */
function lvmohan_decay(lvmohan_days, lvmohan_halfLife) {
  const lvmohan_d = Math.max(0, Number(lvmohan_days) || 0);
  const lvmohan_hl = Math.max(0.5, Number(lvmohan_halfLife) || 7);
  return Math.exp((-lvmohan_LN2 * lvmohan_d) / lvmohan_hl);
}

/**
 * 余弦相似度
 * @param {Object} lvmohan_a 稀疏向量 { key: 值 }
 * @param {Object} lvmohan_b 稀疏向量 { key: 值 }
 * @returns {number} 0~1
 */
function lvmohan_cosine(lvmohan_a, lvmohan_b) {
  let lvmohan_dot = 0;
  let lvmohan_na = 0;
  let lvmohan_nb = 0;

  for (const lvmohan_k in lvmohan_a) {
    lvmohan_na += lvmohan_a[lvmohan_k] * lvmohan_a[lvmohan_k];
    if (lvmohan_b[lvmohan_k]) lvmohan_dot += lvmohan_a[lvmohan_k] * lvmohan_b[lvmohan_k];
  }
  for (const lvmohan_k in lvmohan_b) {
    lvmohan_nb += lvmohan_b[lvmohan_k] * lvmohan_b[lvmohan_k];
  }
  if (!lvmohan_na || !lvmohan_nb) return 0;
  return lvmohan_dot / (Math.sqrt(lvmohan_na) * Math.sqrt(lvmohan_nb));
}

/**
 * Jaccard 相似度（集合交集 / 并集）
 */
function lvmohan_jaccard(lvmohan_setA, lvmohan_setB) {
  if (!lvmohan_setA.size || !lvmohan_setB.size) return 0;
  let lvmohan_inter = 0;
  lvmohan_setA.forEach(function (lvmohan_v) {
    if (lvmohan_setB.has(lvmohan_v)) lvmohan_inter += 1;
  });
  const lvmohan_union = lvmohan_setA.size + lvmohan_setB.size - lvmohan_inter;
  return lvmohan_union ? lvmohan_inter / lvmohan_union : 0;
}

/**
 * 单曲热度得分（含上架时间衰减）
 * @param {Object} lvmohan_song 歌曲记录
 * @param {number} lvmohan_now 当前时间戳（毫秒）
 * @returns {number}
 */
function lvmohan_hotScore(lvmohan_song, lvmohan_now) {
  const lvmohan_play = Number(lvmohan_song.playCount) || 0;
  const lvmohan_like = Number(lvmohan_song.likeCount) || 0;
  const lvmohan_created = lvmohan_song.createdAt ? new Date(lvmohan_song.createdAt).getTime() : lvmohan_now;
  const lvmohan_days = (lvmohan_now - lvmohan_created) / 86400000;
  const lvmohan_weight = lvmohan_play + 5 * lvmohan_like + 1;
  return lvmohan_weight * lvmohan_decay(lvmohan_days, 30);
}

/**
 * 由行为事件构造「用户-歌曲」行为矩阵
 * @param {Array} lvmohan_events [{ userId, songId, weight, at }]
 * @returns {Map} userId -> Map(songId -> weight)
 */
function lvmohan_buildUserSongs(lvmohan_events) {
  const lvmohan_map = new Map();
  lvmohan_events.forEach(function (lvmohan_e) {
    const lvmohan_uid = String(lvmohan_e.userId);
    if (!lvmohan_map.has(lvmohan_uid)) lvmohan_map.set(lvmohan_uid, new Map());
    const lvmohan_bucket = lvmohan_map.get(lvmohan_uid);
    const lvmohan_old = lvmohan_bucket.get(lvmohan_e.songId) || 0;
    lvmohan_bucket.set(lvmohan_e.songId, lvmohan_old + (Number(lvmohan_e.weight) || 1));
  });
  return lvmohan_map;
}

/**
 * 构造物品共现矩阵（Item-CF 的核心）
 * @param {Map} lvmohan_userSongs userId -> Map(songId -> weight)
 * @returns {Object} { lvmohan_cooc: Map("i|j" -> 共现次数), lvmohan_counts: Map(songId -> 用户数), lvmohan_sims: Map("i|j" -> 相似度) }
 */
function lvmohan_buildCooccurrence(lvmohan_userSongs) {
  const lvmohan_cooc = new Map();
  const lvmohan_counts = new Map();

  lvmohan_userSongs.forEach(function (lvmohan_bucket) {
    const lvmohan_ids = Array.from(lvmohan_bucket.keys());
    lvmohan_ids.forEach(function (lvmohan_id) {
      lvmohan_counts.set(lvmohan_id, (lvmohan_counts.get(lvmohan_id) || 0) + 1);
    });
    // 同一用户听过的歌曲两两共现
    for (let lvmohan_i = 0; lvmohan_i < lvmohan_ids.length; lvmohan_i += 1) {
      for (let lvmohan_j = lvmohan_i + 1; lvmohan_j < lvmohan_ids.length; lvmohan_j += 1) {
        const lvmohan_a = lvmohan_ids[lvmohan_i];
        const lvmohan_b = lvmohan_ids[lvmohan_j];
        const lvmohan_key = lvmohan_a < lvmohan_b ? lvmohan_a + '|' + lvmohan_b : lvmohan_b + '|' + lvmohan_a;
        lvmohan_cooc.set(lvmohan_key, (lvmohan_cooc.get(lvmohan_key) || 0) + 1);
      }
    }
  });

  // 预先算出物品相似度，避免推荐时重复计算
  const lvmohan_sims = new Map();
  lvmohan_cooc.forEach(function (lvmohan_v, lvmohan_key) {
    const lvmohan_pair = lvmohan_key.split('|');
    const lvmohan_ca = lvmohan_counts.get(Number(lvmohan_pair[0])) || 0;
    const lvmohan_cb = lvmohan_counts.get(Number(lvmohan_pair[1])) || 0;
    const lvmohan_den = Math.sqrt(lvmohan_ca * lvmohan_cb);
    if (lvmohan_den > 0) lvmohan_sims.set(lvmohan_key, lvmohan_v / lvmohan_den);
  });

  return { lvmohan_cooc, lvmohan_counts, lvmohan_sims };
}

/**
 * 读取物品相似度（无共现则为 0）
 */
function lvmohan_itemSim(lvmohan_sims, lvmohan_a, lvmohan_b) {
  if (lvmohan_a === lvmohan_b) return 0;
  const lvmohan_key = lvmohan_a < lvmohan_b ? lvmohan_a + '|' + lvmohan_b : lvmohan_b + '|' + lvmohan_a;
  return lvmohan_sims.get(lvmohan_key) || 0;
}

/**
 * 由用户行为构造分类口味向量（带时间衰减，已归一化）
 * @param {Array} lvmohan_userEvents 该用户的事件
 * @param {Map} lvmohan_songMap songId -> song
 * @returns {Object} { 分类: 权重 }
 */
function lvmohan_buildTaste(lvmohan_userEvents, lvmohan_songMap, lvmohan_now) {
  const lvmohan_taste = {};
  let lvmohan_max = 0;

  lvmohan_userEvents.forEach(function (lvmohan_e) {
    const lvmohan_song = lvmohan_songMap.get(lvmohan_e.songId);
    if (!lvmohan_song || !lvmohan_song.category) return;
    const lvmohan_days = (lvmohan_now - new Date(lvmohan_e.at).getTime()) / 86400000;
    const lvmohan_v = (Number(lvmohan_e.weight) || 1) * lvmohan_decay(lvmohan_days, 7);
    lvmohan_taste[lvmohan_song.category] = (lvmohan_taste[lvmohan_song.category] || 0) + lvmohan_v;
    if (lvmohan_taste[lvmohan_song.category] > lvmohan_max) lvmohan_max = lvmohan_taste[lvmohan_song.category];
  });

  if (lvmohan_max > 0) {
    for (const lvmohan_k in lvmohan_taste) {
      lvmohan_taste[lvmohan_k] = lvmohan_taste[lvmohan_k] / lvmohan_max;
    }
  }
  return lvmohan_taste;
}

/**
 * 混合推荐主函数
 * @param {Object} lvmohan_input
 *   - lvmohan_songs   全量候选歌曲 [{ id, name, artistId, category, playCount, likeCount, createdAt }]
 *   - lvmohan_events  全量行为事件 [{ userId, songId, weight, at }]
 *   - lvmohan_userId  目标用户（可为空，空则热度兜底）
 *   - lvmohan_limit   推荐条数
 *   - lvmohan_exclude 需要排除的歌曲 id 数组（如最近已播放）
 * @returns {Array} [{ ...song, lvmohan_score, lvmohan_reason, lvmohan_detail }]
 */
function lvmohan_recommend(lvmohan_input) {
  const lvmohan_now = Date.now();
  const lvmohan_limit = Math.max(1, Number(lvmohan_input.lvmohan_limit) || 10);
  const lvmohan_songs = lvmohan_input.lvmohan_songs || [];
  const lvmohan_events = lvmohan_input.lvmohan_events || [];
  const lvmohan_exclude = new Set(lvmohan_input.lvmohan_exclude || []);

  const lvmohan_songMap = new Map();
  lvmohan_songs.forEach(function (lvmohan_s) {
    lvmohan_songMap.set(Number(lvmohan_s.id), lvmohan_s);
  });

  const lvmohan_userSongs = lvmohan_buildUserSongs(lvmohan_events);
  const lvmohan_cf = lvmohan_buildCooccurrence(lvmohan_userSongs);

  // 目标用户行为；没有则冷启动
  const lvmohan_uid = lvmohan_input.lvmohan_userId ? String(lvmohan_input.lvmohan_userId) : '';
  const lvmohan_userEvents = lvmohan_uid
    ? lvmohan_events.filter(function (lvmohan_e) {
        return String(lvmohan_e.userId) === lvmohan_uid;
      })
    : [];
  const lvmohan_played = lvmohan_userSongs.get(lvmohan_uid) || new Map();
  const lvmohan_coldStart = lvmohan_played.size === 0;

  const lvmohan_taste = lvmohan_buildTaste(lvmohan_userEvents, lvmohan_songMap, lvmohan_now);

  // 热度归一化基数
  let lvmohan_hotMax = 0;
  const lvmohan_hotMap = new Map();
  lvmohan_songs.forEach(function (lvmohan_s) {
    const lvmohan_h = lvmohan_hotScore(lvmohan_s, lvmohan_now);
    lvmohan_hotMap.set(Number(lvmohan_s.id), lvmohan_h);
    if (lvmohan_h > lvmohan_hotMax) lvmohan_hotMax = lvmohan_h;
  });

  // 协同过滤归一化基数
  const lvmohan_playedIds = Array.from(lvmohan_played.keys()).map(Number);
  let lvmohan_cfMax = 0;
  const lvmohan_cfMap = new Map();
  lvmohan_songs.forEach(function (lvmohan_s) {
    let lvmohan_sum = 0;
    lvmohan_playedIds.forEach(function (lvmohan_pid) {
      lvmohan_sum += lvmohan_itemSim(lvmohan_cf.lvmohan_sims, lvmohan_pid, Number(lvmohan_s.id));
    });
    lvmohan_cfMap.set(Number(lvmohan_s.id), lvmohan_sum);
    if (lvmohan_sum > lvmohan_cfMax) lvmohan_cfMax = lvmohan_sum;
  });

  const lvmohan_result = lvmohan_songs
    .filter(function (lvmohan_s) {
      return !lvmohan_exclude.has(Number(lvmohan_s.id)) && !lvmohan_played.has(Number(lvmohan_s.id));
    })
    .map(function (lvmohan_s) {
      const lvmohan_id = Number(lvmohan_s.id);
      const lvmohan_content = lvmohan_taste[lvmohan_s.category] || 0;
      const lvmohan_cfNorm = lvmohan_cfMax > 0 ? lvmohan_cfMap.get(lvmohan_id) / lvmohan_cfMax : 0;
      const lvmohan_hotNorm = lvmohan_hotMax > 0 ? lvmohan_hotMap.get(lvmohan_id) / lvmohan_hotMax : 0;

      // 冷启动：只按热度排序
      const lvmohan_score = lvmohan_coldStart
        ? lvmohan_hotNorm
        : 0.5 * lvmohan_content + 0.35 * lvmohan_cfNorm + 0.15 * lvmohan_hotNorm;

      // 生成可解释的推荐理由
      let lvmohan_reason = '近期热度较高';
      if (!lvmohan_coldStart) {
        if (lvmohan_content >= lvmohan_cfNorm && lvmohan_content > 0) {
          lvmohan_reason = '你常听「' + lvmohan_s.category + '」，为你推荐同类';
        } else if (lvmohan_cfNorm > 0) {
          lvmohan_reason = '听过相似歌曲的人也常听这首';
        }
      }

      return Object.assign({}, lvmohan_s, {
        lvmohan_score: Number(lvmohan_score.toFixed(4)),
        lvmohan_reason: lvmohan_reason,
        lvmohan_detail: {
          lvmohan_content: Number(lvmohan_content.toFixed(4)),
          lvmohan_collaborative: Number(lvmohan_cfNorm.toFixed(4)),
          lvmohan_hot: Number(lvmohan_hotNorm.toFixed(4))
        }
      });
    })
    .sort(function (lvmohan_a, lvmohan_b) {
      return lvmohan_b.lvmohan_score - lvmohan_a.lvmohan_score;
    })
    .slice(0, lvmohan_limit);

  return {
    lvmohan_cold_start: lvmohan_coldStart,
    lvmohan_taste: lvmohan_taste,
    lvmohan_list: lvmohan_result
  };
}

/**
 * 相似歌曲（Item-CF + 同分类 / 同歌手兜底）
 */
function lvmohan_similar(lvmohan_input) {
  const lvmohan_songs = lvmohan_input.lvmohan_songs || [];
  const lvmohan_events = lvmohan_input.lvmohan_events || [];
  const lvmohan_targetId = Number(lvmohan_input.lvmohan_songId);
  const lvmohan_limit = Math.max(1, Number(lvmohan_input.lvmohan_limit) || 6);

  const lvmohan_target = lvmohan_songs.find(function (lvmohan_s) {
    return Number(lvmohan_s.id) === lvmohan_targetId;
  });
  if (!lvmohan_target) return [];

  const lvmohan_cf = lvmohan_buildCooccurrence(lvmohan_buildUserSongs(lvmohan_events));

  return lvmohan_songs
    .filter(function (lvmohan_s) {
      return Number(lvmohan_s.id) !== lvmohan_targetId;
    })
    .map(function (lvmohan_s) {
      const lvmohan_cfSim = lvmohan_itemSim(lvmohan_cf.lvmohan_sims, lvmohan_targetId, Number(lvmohan_s.id));
      const lvmohan_catSim = lvmohan_s.category && lvmohan_s.category === lvmohan_target.category ? 1 : 0;
      const lvmohan_artistSim =
        lvmohan_s.artistId && String(lvmohan_s.artistId) === String(lvmohan_target.artistId) ? 1 : 0;

      const lvmohan_score = 0.5 * lvmohan_cfSim + 0.3 * lvmohan_catSim + 0.2 * lvmohan_artistSim;
      return Object.assign({}, lvmohan_s, {
        lvmohan_score: Number(lvmohan_score.toFixed(4)),
        lvmohan_reason: lvmohan_artistSim
          ? '同一位歌手的作品'
          : lvmohan_catSim
            ? '同属「' + lvmohan_s.category + '」'
            : '听众重合度高'
      });
    })
    .sort(function (lvmohan_a, lvmohan_b) {
      return lvmohan_b.lvmohan_score - lvmohan_a.lvmohan_score;
    })
    .slice(0, lvmohan_limit);
}

module.exports = {
  lvmohan_decay,
  lvmohan_cosine,
  lvmohan_jaccard,
  lvmohan_hotScore,
  lvmohan_buildUserSongs,
  lvmohan_buildCooccurrence,
  lvmohan_buildTaste,
  lvmohan_recommend,
  lvmohan_similar
};
