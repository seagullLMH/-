/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页交互脚本
 */

(function () {
  'use strict';

  function lvmohan_initIndex() {
    var lvmohan_cards = document.querySelectorAll('#lvmohan_nav_grid .lvmohan_nav_card');
    console.log('[lvmohan] 首页加载完成，可导航页面数量：' + lvmohan_cards.length);

    var lvmohan_i;
    for (lvmohan_i = 0; lvmohan_i < lvmohan_cards.length; lvmohan_i++) {
      lvmohan_cards[lvmohan_i].style.animation = 'lvmohan_fade_up 0.6s ease both';
      lvmohan_cards[lvmohan_i].style.animationDelay = (0.08 * lvmohan_i + 0.15).toFixed(2) + 's';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', lvmohan_initIndex);
  } else {
    lvmohan_initIndex();
  }
})();
