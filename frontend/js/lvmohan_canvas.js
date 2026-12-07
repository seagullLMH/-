/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash
 * 说明：Canvas 动画模块。提供 4 种可复用的高性能动画：
 *       1) aurora  流动极光（歌单详情头图、每日推荐头部）
 *       2) stars   粒子星轨 + 近邻连线 + 指针斥力（关于页、搜索页）
 *       3) bars    数据条形生长动画（排行榜热度）
 *       4) ripple  同心涟漪（搜索输入反馈）
 *       全部支持 devicePixelRatio 自适应、尺寸变化重建、页面隐藏暂停、减少动效降级。
 */

(function () {
  var lvmohan_raf = window.requestAnimationFrame || function (lvmohan_cb) {
    return setTimeout(function () {
      lvmohan_cb(Date.now());
    }, 16);
  };

  var lvmohan_reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /** 初始化画布：处理 DPR、尺寸与重绘 */
  function lvmohan_setup(lvmohan_canvas, lvmohan_draw) {
    var lvmohan_ctx = lvmohan_canvas.getContext('2d');
    var lvmohan_state = { w: 0, h: 0, dpr: 1, alive: true };

    function lvmohan_resize() {
      var lvmohan_rect = lvmohan_canvas.getBoundingClientRect();
      var lvmohan_dpr = Math.min(window.devicePixelRatio || 1, 2);
      lvmohan_state.w = Math.max(1, Math.round(lvmohan_rect.width));
      lvmohan_state.h = Math.max(1, Math.round(lvmohan_rect.height));
      lvmohan_state.dpr = lvmohan_dpr;
      lvmohan_canvas.width = Math.round(lvmohan_state.w * lvmohan_dpr);
      lvmohan_canvas.height = Math.round(lvmohan_state.h * lvmohan_dpr);
      lvmohan_ctx.setTransform(lvmohan_dpr, 0, 0, lvmohan_dpr, 0, 0);
    }

    lvmohan_resize();

    var lvmohan_ro = null;
    if (window.ResizeObserver) {
      lvmohan_ro = new ResizeObserver(function () {
        lvmohan_resize();
      });
      lvmohan_ro.observe(lvmohan_canvas);
    } else {
      window.addEventListener('resize', lvmohan_resize);
    }

    var lvmohan_tick = lvmohan_draw(lvmohan_ctx, lvmohan_state);

    function lvmohan_loop(lvmohan_time) {
      if (!lvmohan_state.alive) return;
      if (!document.hidden) lvmohan_tick(lvmohan_time || 0);
      lvmohan_raf(lvmohan_loop);
    }
    lvmohan_loop(0);

    return {
      lvmohan_destroy: function () {
        lvmohan_state.alive = false;
        if (lvmohan_ro) lvmohan_ro.disconnect();
        else window.removeEventListener('resize', lvmohan_resize);
      },
      lvmohan_resize: lvmohan_resize
    };
  }

  /** 十六进制转 rgba 字符串 */
  function lvmohan_rgba(lvmohan_hex, lvmohan_alpha) {
    var lvmohan_h = lvmohan_hex.replace('#', '');
    if (lvmohan_h.length === 3) {
      lvmohan_h = lvmohan_h[0] + lvmohan_h[0] + lvmohan_h[1] + lvmohan_h[1] + lvmohan_h[2] + lvmohan_h[2];
    }
    var lvmohan_num = parseInt(lvmohan_h, 16);
    return 'rgba(' + ((lvmohan_num >> 16) & 255) + ',' + ((lvmohan_num >> 8) & 255) + ',' + (lvmohan_num & 255) + ',' + lvmohan_alpha + ')';
  }

  /* ---------------- 1. 流动极光 ---------------- */
  function lvmohan_aurora(lvmohan_canvas, lvmohan_options) {
    var lvmohan_opt = lvmohan_options || {};
    var lvmohan_colors = lvmohan_opt.lvmohan_colors || ['#f23b3b', '#7a1fa2', '#2b6cff'];
    var lvmohan_count = lvmohan_opt.lvmohan_count || 5;

    return lvmohan_setup(lvmohan_canvas, function (lvmohan_ctx, lvmohan_state) {
      var lvmohan_blobs = [];
      for (var lvmohan_i = 0; lvmohan_i < lvmohan_count; lvmohan_i++) {
        lvmohan_blobs.push({
          lvmohan_x: Math.random(),
          lvmohan_y: Math.random() * 0.7,
          lvmohan_r: 0.32 + Math.random() * 0.34,
          lvmohan_speed: 0.00006 + Math.random() * 0.0001,
          lvmohan_phase: Math.random() * Math.PI * 2,
          lvmohan_color: lvmohan_colors[lvmohan_i % lvmohan_colors.length]
        });
      }

      return function (lvmohan_time) {
        var lvmohan_w = lvmohan_state.w;
        var lvmohan_h = lvmohan_state.h;
        lvmohan_ctx.clearRect(0, 0, lvmohan_w, lvmohan_h);

        // 底色
        lvmohan_ctx.fillStyle = '#0e0d12';
        lvmohan_ctx.fillRect(0, 0, lvmohan_w, lvmohan_h);

        lvmohan_ctx.globalCompositeOperation = 'lighter';
        lvmohan_blobs.forEach(function (lvmohan_b, lvmohan_idx) {
          var lvmohan_t = lvmohan_time * lvmohan_b.lvmohan_speed;
          var lvmohan_cx = lvmohan_w * (0.5 + 0.42 * Math.sin(lvmohan_t + lvmohan_b.lvmohan_phase) * (0.6 + lvmohan_idx * 0.12));
          var lvmohan_cy = lvmohan_h * (0.42 + 0.34 * Math.cos(lvmohan_t * 1.3 + lvmohan_b.lvmohan_phase));
          var lvmohan_radius = Math.min(lvmohan_w, lvmohan_h) * lvmohan_b.lvmohan_r * (1 + 0.14 * Math.sin(lvmohan_t * 2.2));

          var lvmohan_grad = lvmohan_ctx.createRadialGradient(lvmohan_cx, lvmohan_cy, 0, lvmohan_cx, lvmohan_cy, lvmohan_radius);
          lvmohan_grad.addColorStop(0, lvmohan_rgba(lvmohan_b.lvmohan_color, 0.5));
          lvmohan_grad.addColorStop(0.45, lvmohan_rgba(lvmohan_b.lvmohan_color, 0.18));
          lvmohan_grad.addColorStop(1, lvmohan_rgba(lvmohan_b.lvmohan_color, 0));
          lvmohan_ctx.fillStyle = lvmohan_grad;
          lvmohan_ctx.beginPath();
          lvmohan_ctx.arc(lvmohan_cx, lvmohan_cy, lvmohan_radius, 0, Math.PI * 2);
          lvmohan_ctx.fill();
        });
        lvmohan_ctx.globalCompositeOperation = 'source-over';
      };
    });
  }

  /* ---------------- 2. 粒子星轨 + 近邻连线 ---------------- */
  function lvmohan_stars(lvmohan_canvas, lvmohan_options) {
    var lvmohan_opt = lvmohan_options || {};
    var lvmohan_density = lvmohan_opt.lvmohan_density || 0.00012;
    var lvmohan_link = lvmohan_opt.lvmohan_link || 92;
    var lvmohan_color = lvmohan_opt.lvmohan_color || '255, 255, 255';

    return lvmohan_setup(lvmohan_canvas, function (lvmohan_ctx, lvmohan_state) {
      var lvmohan_nodes = [];
      var lvmohan_pointer = { x: -999, y: -999 };

      function lvmohan_build() {
        var lvmohan_total = Math.min(120, Math.max(28, Math.round(lvmohan_state.w * lvmohan_state.h * lvmohan_density)));
        lvmohan_nodes = [];
        for (var lvmohan_i = 0; lvmohan_i < lvmohan_total; lvmohan_i++) {
          lvmohan_nodes.push({
            lvmohan_x: Math.random() * lvmohan_state.w,
            lvmohan_y: Math.random() * lvmohan_state.h,
            lvmohan_vx: (Math.random() - 0.5) * 0.24,
            lvmohan_vy: (Math.random() - 0.5) * 0.24,
            lvmohan_r: 0.8 + Math.random() * 1.6
          });
        }
      }
      lvmohan_build();

      lvmohan_canvas.addEventListener('pointermove', function (lvmohan_event) {
        var lvmohan_rect = lvmohan_canvas.getBoundingClientRect();
        lvmohan_pointer.x = lvmohan_event.clientX - lvmohan_rect.left;
        lvmohan_pointer.y = lvmohan_event.clientY - lvmohan_rect.top;
      });
      lvmohan_canvas.addEventListener('pointerleave', function () {
        lvmohan_pointer.x = -999;
        lvmohan_pointer.y = -999;
      });

      var lvmohan_lastW = 0;
      return function () {
        if (lvmohan_lastW !== lvmohan_state.w) {
          lvmohan_lastW = lvmohan_state.w;
          lvmohan_build();
        }
        lvmohan_ctx.clearRect(0, 0, lvmohan_state.w, lvmohan_state.h);

        var lvmohan_i;
        var lvmohan_j;

        for (lvmohan_i = 0; lvmohan_i < lvmohan_nodes.length; lvmohan_i++) {
          var lvmohan_n = lvmohan_nodes[lvmohan_i];
          lvmohan_n.lvmohan_x += lvmohan_n.lvmohan_vx;
          lvmohan_n.lvmohan_y += lvmohan_n.lvmohan_vy;

          // 指针斥力
          var lvmohan_dx = lvmohan_n.lvmohan_x - lvmohan_pointer.x;
          var lvmohan_dy = lvmohan_n.lvmohan_y - lvmohan_pointer.y;
          var lvmohan_dist2 = lvmohan_dx * lvmohan_dx + lvmohan_dy * lvmohan_dy;
          if (lvmohan_dist2 < 8100 && lvmohan_dist2 > 1) {
            var lvmohan_force = (1 - Math.sqrt(lvmohan_dist2) / 90) * 0.5;
            var lvmohan_len = Math.sqrt(lvmohan_dist2);
            lvmohan_n.lvmohan_x += (lvmohan_dx / lvmohan_len) * lvmohan_force;
            lvmohan_n.lvmohan_y += (lvmohan_dy / lvmohan_len) * lvmohan_force;
          }

          if (lvmohan_n.lvmohan_x < 0 || lvmohan_n.lvmohan_x > lvmohan_state.w) lvmohan_n.lvmohan_vx *= -1;
          if (lvmohan_n.lvmohan_y < 0 || lvmohan_n.lvmohan_y > lvmohan_state.h) lvmohan_n.lvmohan_vy *= -1;
        }

        // 近邻连线
        for (lvmohan_i = 0; lvmohan_i < lvmohan_nodes.length; lvmohan_i++) {
          for (lvmohan_j = lvmohan_i + 1; lvmohan_j < lvmohan_nodes.length; lvmohan_j++) {
            var lvmohan_a = lvmohan_nodes[lvmohan_i];
            var lvmohan_b = lvmohan_nodes[lvmohan_j];
            var lvmohan_gx = lvmohan_a.lvmohan_x - lvmohan_b.lvmohan_x;
            var lvmohan_gy = lvmohan_a.lvmohan_y - lvmohan_b.lvmohan_y;
            var lvmohan_d2 = lvmohan_gx * lvmohan_gx + lvmohan_gy * lvmohan_gy;
            if (lvmohan_d2 > lvmohan_link * lvmohan_link) continue;
            var lvmohan_alpha = (1 - Math.sqrt(lvmohan_d2) / lvmohan_link) * 0.16;
            lvmohan_ctx.strokeStyle = 'rgba(' + lvmohan_color + ',' + lvmohan_alpha.toFixed(3) + ')';
            lvmohan_ctx.lineWidth = 0.7;
            lvmohan_ctx.beginPath();
            lvmohan_ctx.moveTo(lvmohan_a.lvmohan_x, lvmohan_a.lvmohan_y);
            lvmohan_ctx.lineTo(lvmohan_b.lvmohan_x, lvmohan_b.lvmohan_y);
            lvmohan_ctx.stroke();
          }
        }

        // 粒子
        for (lvmohan_i = 0; lvmohan_i < lvmohan_nodes.length; lvmohan_i++) {
          var lvmohan_p = lvmohan_nodes[lvmohan_i];
          lvmohan_ctx.fillStyle = 'rgba(' + lvmohan_color + ',0.55)';
          lvmohan_ctx.beginPath();
          lvmohan_ctx.arc(lvmohan_p.lvmohan_x, lvmohan_p.lvmohan_y, lvmohan_p.lvmohan_r, 0, Math.PI * 2);
          lvmohan_ctx.fill();
        }
      };
    });
  }

  /* ---------------- 3. 数据条形生长动画 ---------------- */
  function lvmohan_bars(lvmohan_canvas, lvmohan_options) {
    var lvmohan_opt = lvmohan_options || {};
    var lvmohan_data = lvmohan_opt.lvmohan_data || [];
    var lvmohan_accent = lvmohan_opt.lvmohan_accent || '#f23b3b';

    return lvmohan_setup(lvmohan_canvas, function (lvmohan_ctx, lvmohan_state) {
      var lvmohan_start = null;
      var lvmohan_max = Math.max.apply(null, lvmohan_data.concat([1]));

      return function (lvmohan_time) {
        // 注意：首帧时间戳可能为 0，不能用 !lvmohan_start 判断，否则会被反复重置
        if (lvmohan_start === null) lvmohan_start = lvmohan_time;
        var lvmohan_elapsed = lvmohan_time - lvmohan_start;
        var lvmohan_progress = Math.min(1, lvmohan_elapsed / 900);
        // easeOutCubic
        var lvmohan_ease = 1 - Math.pow(1 - lvmohan_progress, 3);

        var lvmohan_w = lvmohan_state.w;
        var lvmohan_h = lvmohan_state.h;
        lvmohan_ctx.clearRect(0, 0, lvmohan_w, lvmohan_h);

        var lvmohan_n = lvmohan_data.length;
        if (!lvmohan_n) return;

        var lvmohan_gap = 6;
        var lvmohan_barW = Math.max(4, (lvmohan_w - lvmohan_gap * (lvmohan_n - 1)) / lvmohan_n);
        var lvmohan_baseY = lvmohan_h - 2;

        for (var lvmohan_i = 0; lvmohan_i < lvmohan_n; lvmohan_i++) {
          var lvmohan_ratio = lvmohan_data[lvmohan_i] / lvmohan_max;
          // 每根柱子依次生长，形成瀑布节奏
          var lvmohan_local = Math.min(1, Math.max(0, (lvmohan_ease - lvmohan_i * 0.035) / 0.7));
          var lvmohan_hgt = Math.max(3, (lvmohan_h - 8) * lvmohan_ratio * lvmohan_local);
          var lvmohan_x = lvmohan_i * (lvmohan_barW + lvmohan_gap);
          var lvmohan_y = lvmohan_baseY - lvmohan_hgt;

          var lvmohan_grad = lvmohan_ctx.createLinearGradient(0, lvmohan_y, 0, lvmohan_baseY);
          lvmohan_grad.addColorStop(0, lvmohan_rgba(lvmohan_accent, 0.95));
          lvmohan_grad.addColorStop(1, lvmohan_rgba(lvmohan_accent, 0.12));
          lvmohan_ctx.fillStyle = lvmohan_grad;

          var lvmohan_radius = Math.min(3, lvmohan_barW / 2);
          lvmohan_ctx.beginPath();
          if (lvmohan_ctx.roundRect) {
            lvmohan_ctx.roundRect(lvmohan_x, lvmohan_y, lvmohan_barW, lvmohan_hgt, [lvmohan_radius, lvmohan_radius, 0, 0]);
          } else {
            lvmohan_ctx.rect(lvmohan_x, lvmohan_y, lvmohan_barW, lvmohan_hgt);
          }
          lvmohan_ctx.fill();

          // 顶端流动高光
          var lvmohan_glow = (Math.sin(lvmohan_time / 420 + lvmohan_i * 0.7) + 1) / 2;
          lvmohan_ctx.fillStyle = 'rgba(255,255,255,' + (0.06 + lvmohan_glow * 0.3).toFixed(3) + ')';
          lvmohan_ctx.fillRect(lvmohan_x, lvmohan_y, lvmohan_barW, 1.6);
        }
      };
    });
  }

  /* ---------------- 4. 同心涟漪 ---------------- */
  function lvmohan_ripple(lvmohan_canvas, lvmohan_options) {
    var lvmohan_opt = lvmohan_options || {};
    var lvmohan_color = lvmohan_opt.lvmohan_color || '242, 59, 59';

    return lvmohan_setup(lvmohan_canvas, function (lvmohan_ctx, lvmohan_state) {
      var lvmohan_rings = [];

      function lvmohan_push(lvmohan_x, lvmohan_y) {
        lvmohan_rings.push({ lvmohan_x: lvmohan_x, lvmohan_y: lvmohan_y, lvmohan_t: 0 });
        if (lvmohan_rings.length > 6) lvmohan_rings.shift();
      }

      lvmohan_canvas.addEventListener('pointerdown', function (lvmohan_event) {
        var lvmohan_rect = lvmohan_canvas.getBoundingClientRect();
        lvmohan_push(lvmohan_event.clientX - lvmohan_rect.left, lvmohan_event.clientY - lvmohan_rect.top);
      });

      return function () {
        lvmohan_ctx.clearRect(0, 0, lvmohan_state.w, lvmohan_state.h);
        for (var lvmohan_i = lvmohan_rings.length - 1; lvmohan_i >= 0; lvmohan_i--) {
          var lvmohan_ring = lvmohan_rings[lvmohan_i];
          lvmohan_ring.lvmohan_t += 0.016;
          var lvmohan_p = lvmohan_ring.lvmohan_t;
          if (lvmohan_p > 1.6) {
            lvmohan_rings.splice(lvmohan_i, 1);
            continue;
          }
          for (var lvmohan_k = 0; lvmohan_k < 3; lvmohan_k++) {
            var lvmohan_pp = lvmohan_p - lvmohan_k * 0.16;
            if (lvmohan_pp <= 0) continue;
            var lvmohan_radius = lvmohan_pp * 130;
            var lvmohan_alpha = Math.max(0, (1 - lvmohan_pp / 1.6) * (0.3 - lvmohan_k * 0.08));
            lvmohan_ctx.strokeStyle = 'rgba(' + lvmohan_color + ',' + lvmohan_alpha.toFixed(3) + ')';
            lvmohan_ctx.lineWidth = 1.2;
            lvmohan_ctx.beginPath();
            lvmohan_ctx.arc(lvmohan_ring.lvmohan_x, lvmohan_ring.lvmohan_y, lvmohan_radius, 0, Math.PI * 2);
            lvmohan_ctx.stroke();
          }
        }
      };
    });
  }

  window.lvmohan_canvas = {
    aurora: lvmohan_aurora,
    stars: lvmohan_stars,
    bars: lvmohan_bars,
    ripple: lvmohan_ripple,
    reduced: lvmohan_reduced
  };
})();
