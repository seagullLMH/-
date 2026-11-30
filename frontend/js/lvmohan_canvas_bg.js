/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Canvas 粒子连线背景动画（原生实现，无第三方库）
 */

(function () {
  'use strict';

  function lvmohan_initCanvasBg() {
    var lvmohan_canvas = document.getElementById('lvmohan_bg_canvas');
    if (!lvmohan_canvas || !lvmohan_canvas.getContext) {
      return;
    }

    var lvmohan_ctx = lvmohan_canvas.getContext('2d');
    var lvmohan_dpr = window.devicePixelRatio || 1;
    var lvmohan_dots = [];
    var lvmohan_width = 0;
    var lvmohan_height = 0;
    var lvmohan_mouse = { x: -9999, y: -9999 };
    var lvmohan_linkDistance = 130;
    var lvmohan_mouseDistance = 170;

    function lvmohan_createDots() {
      var lvmohan_count = Math.min(130, Math.max(40, Math.round((lvmohan_width * lvmohan_height) / 14500)));
      lvmohan_dots = [];
      for (var lvmohan_i = 0; lvmohan_i < lvmohan_count; lvmohan_i++) {
        lvmohan_dots.push({
          lvmohan_x: Math.random() * lvmohan_width,
          lvmohan_y: Math.random() * lvmohan_height,
          lvmohan_vx: (Math.random() - 0.5) * 0.55,
          lvmohan_vy: (Math.random() - 0.5) * 0.55,
          lvmohan_r: Math.random() * 1.7 + 0.9,
          lvmohan_hue: Math.random() > 0.5 ? 208 : 252
        });
      }
    }

    function lvmohan_resize() {
      lvmohan_width = window.innerWidth;
      lvmohan_height = window.innerHeight;
      lvmohan_canvas.width = Math.round(lvmohan_width * lvmohan_dpr);
      lvmohan_canvas.height = Math.round(lvmohan_height * lvmohan_dpr);
      lvmohan_canvas.style.width = lvmohan_width + 'px';
      lvmohan_canvas.style.height = lvmohan_height + 'px';
      lvmohan_ctx.setTransform(lvmohan_dpr, 0, 0, lvmohan_dpr, 0, 0);
      lvmohan_createDots();
    }

    function lvmohan_draw() {
      lvmohan_ctx.clearRect(0, 0, lvmohan_width, lvmohan_height);

      var lvmohan_total = lvmohan_dots.length;
      var lvmohan_i;
      var lvmohan_j;
      var lvmohan_dot;
      var lvmohan_other;
      var lvmohan_dx;
      var lvmohan_dy;
      var lvmohan_distance;
      var lvmohan_opacity;

      for (lvmohan_i = 0; lvmohan_i < lvmohan_total; lvmohan_i++) {
        lvmohan_dot = lvmohan_dots[lvmohan_i];

        // 移动与边界反弹
        lvmohan_dot.lvmohan_x += lvmohan_dot.lvmohan_vx;
        lvmohan_dot.lvmohan_y += lvmohan_dot.lvmohan_vy;
        if (lvmohan_dot.lvmohan_x < 0 || lvmohan_dot.lvmohan_x > lvmohan_width) {
          lvmohan_dot.lvmohan_vx = -lvmohan_dot.lvmohan_vx;
        }
        if (lvmohan_dot.lvmohan_y < 0 || lvmohan_dot.lvmohan_y > lvmohan_height) {
          lvmohan_dot.lvmohan_vy = -lvmohan_dot.lvmohan_vy;
        }

        // 粒子之间的连线
        for (lvmohan_j = lvmohan_i + 1; lvmohan_j < lvmohan_total; lvmohan_j++) {
          lvmohan_other = lvmohan_dots[lvmohan_j];
          lvmohan_dx = lvmohan_dot.lvmohan_x - lvmohan_other.lvmohan_x;
          lvmohan_dy = lvmohan_dot.lvmohan_y - lvmohan_other.lvmohan_y;
          lvmohan_distance = Math.sqrt(lvmohan_dx * lvmohan_dx + lvmohan_dy * lvmohan_dy);

          if (lvmohan_distance < lvmohan_linkDistance) {
            lvmohan_opacity = (1 - lvmohan_distance / lvmohan_linkDistance) * 0.42;
            lvmohan_ctx.beginPath();
            lvmohan_ctx.strokeStyle = 'rgba(96, 158, 255, ' + lvmohan_opacity.toFixed(3) + ')';
            lvmohan_ctx.lineWidth = 1;
            lvmohan_ctx.moveTo(lvmohan_dot.lvmohan_x, lvmohan_dot.lvmohan_y);
            lvmohan_ctx.lineTo(lvmohan_other.lvmohan_x, lvmohan_other.lvmohan_y);
            lvmohan_ctx.stroke();
          }
        }

        // 鼠标附近的高亮连线
        lvmohan_dx = lvmohan_dot.lvmohan_x - lvmohan_mouse.x;
        lvmohan_dy = lvmohan_dot.lvmohan_y - lvmohan_mouse.y;
        lvmohan_distance = Math.sqrt(lvmohan_dx * lvmohan_dx + lvmohan_dy * lvmohan_dy);
        if (lvmohan_distance < lvmohan_mouseDistance) {
          lvmohan_opacity = (1 - lvmohan_distance / lvmohan_mouseDistance) * 0.55;
          lvmohan_ctx.beginPath();
          lvmohan_ctx.strokeStyle = 'rgba(139, 123, 255, ' + lvmohan_opacity.toFixed(3) + ')';
          lvmohan_ctx.lineWidth = 1.2;
          lvmohan_ctx.moveTo(lvmohan_dot.lvmohan_x, lvmohan_dot.lvmohan_y);
          lvmohan_ctx.lineTo(lvmohan_mouse.x, lvmohan_mouse.y);
          lvmohan_ctx.stroke();
        }

        // 粒子本体
        lvmohan_ctx.beginPath();
        lvmohan_ctx.fillStyle = 'hsla(' + lvmohan_dot.lvmohan_hue + ', 92%, 72%, 0.85)';
        lvmohan_ctx.arc(lvmohan_dot.lvmohan_x, lvmohan_dot.lvmohan_y, lvmohan_dot.lvmohan_r, 0, Math.PI * 2);
        lvmohan_ctx.fill();
      }

      window.requestAnimationFrame(lvmohan_draw);
    }

    window.addEventListener('resize', lvmohan_resize);
    window.addEventListener('mousemove', function (lvmohan_event) {
      lvmohan_mouse.x = lvmohan_event.clientX;
      lvmohan_mouse.y = lvmohan_event.clientY;
    });
    window.addEventListener('mouseout', function () {
      lvmohan_mouse.x = -9999;
      lvmohan_mouse.y = -9999;
    });

    lvmohan_resize();
    lvmohan_draw();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', lvmohan_initCanvasBg);
  } else {
    lvmohan_initCanvasBg();
  }
})();
