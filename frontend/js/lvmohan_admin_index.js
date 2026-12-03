/**
 * 姓名：【吕墨涵】 | 学号：【24005240119】
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台数据看板逻辑（统计卡片、ECharts 折线/饼图、热门歌曲榜、最新评论列表）
 */

(function () {
  var lvmohan_admin = window.lvmohan_admin;

  document.addEventListener('DOMContentLoaded', function () {
    if (!lvmohan_admin.requireLogin()) return;
    lvmohan_admin.renderSide('index');
    lvmohan_load();
  });

  function lvmohan_renderCards(lvmohan_summary) {
    var lvmohan_items = [
      { lvmohan_label: '注册用户', lvmohan_value: lvmohan_summary.lvmohan_user_total },
      { lvmohan_label: '歌曲总数', lvmohan_value: lvmohan_summary.lvmohan_song_total },
      { lvmohan_label: '歌单总数', lvmohan_value: lvmohan_summary.lvmohan_playlist_total },
      { lvmohan_label: '评论总数', lvmohan_value: lvmohan_summary.lvmohan_comment_total },
      {
        lvmohan_label: '累计播放',
        lvmohan_value: lvmohan_admin.formatCount(lvmohan_summary.lvmohan_play_total),
        lvmohan_accent: true
      }
    ];

    document.getElementById('lvmohan_admin_cards').innerHTML = lvmohan_items
      .map(function (lvmohan_item) {
        return (
          '<div class="lvmohan_admin__card' + (lvmohan_item.lvmohan_accent ? ' lvmohan_admin__card--accent' : '') + '">' +
          '<div class="lvmohan_admin__card-label">' + lvmohan_item.lvmohan_label + '</div>' +
          '<div class="lvmohan_admin__card-value">' + lvmohan_item.lvmohan_value + '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function lvmohan_renderTrend(lvmohan_trend) {
    var lvmohan_chart = echarts.init(document.getElementById('lvmohan_admin_trend'));
    lvmohan_chart.setOption({
      grid: { left: 40, right: 18, top: 24, bottom: 30 },
      tooltip: { trigger: 'axis' },
      xAxis: {
        type: 'category',
        data: lvmohan_trend.map(function (lvmohan_item) {
          return lvmohan_item.lvmohan_date;
        }),
        axisLine: { lineStyle: { color: '#e6e7ee' } },
        axisLabel: { color: '#8a8c98' }
      },
      yAxis: {
        type: 'value',
        splitLine: { lineStyle: { color: '#f1f2f6' } },
        axisLabel: { color: '#8a8c98' }
      },
      series: [
        {
          name: '播放次数',
          type: 'line',
          smooth: true,
          symbolSize: 7,
          data: lvmohan_trend.map(function (lvmohan_item) {
            return lvmohan_item.lvmohan_count;
          }),
          itemStyle: { color: '#ec4141' },
          lineStyle: { width: 3, color: '#ec4141' },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(236,65,65,0.35)' },
              { offset: 1, color: 'rgba(236,65,65,0.02)' }
            ])
          }
        }
      ]
    });
    window.addEventListener('resize', function () {
      lvmohan_chart.resize();
    });
  }

  function lvmohan_renderCategory(lvmohan_category) {
    var lvmohan_chart = echarts.init(document.getElementById('lvmohan_admin_category'));
    lvmohan_chart.setOption({
      tooltip: { trigger: 'item', formatter: '{b}：{c} 首（{d}%）' },
      legend: { bottom: 0, icon: 'circle', textStyle: { color: '#6b6d78', fontSize: 11 } },
      color: ['#ec4141', '#f2a33c', '#4a7cf5', '#38b06b', '#9b6bff', '#f26d9b', '#38b9c9'],
      series: [
        {
          name: '分类分布',
          type: 'pie',
          radius: ['42%', '68%'],
          center: ['50%', '44%'],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          data: lvmohan_category.map(function (lvmohan_item) {
            return { name: lvmohan_item.lvmohan_name, value: lvmohan_item.lvmohan_count };
          })
        }
      ]
    });
    window.addEventListener('resize', function () {
      lvmohan_chart.resize();
    });
  }

  function lvmohan_renderTop(lvmohan_list) {
    var lvmohan_body = document.getElementById('lvmohan_admin_top');
    if (!lvmohan_list.length) {
      lvmohan_body.innerHTML = '<tr><td colspan="3" class="lvmohan_admin__empty">暂无数据</td></tr>';
      return;
    }
    lvmohan_body.innerHTML = lvmohan_list
      .map(function (lvmohan_song, lvmohan_index) {
        return (
          '<tr><td><span class="lvmohan_admin__tag' + (lvmohan_index > 2 ? ' lvmohan_admin__tag--gray' : '') + '">' +
          (lvmohan_index + 1) + '</span></td>' +
          '<td>' + lvmohan_admin.escape(lvmohan_song.lvmohan_name) + '</td>' +
          '<td>' + lvmohan_admin.formatCount(lvmohan_song.lvmohan_play_count) + '</td></tr>'
        );
      })
      .join('');
  }

  function lvmohan_renderComments(lvmohan_list) {
    var lvmohan_node = document.getElementById('lvmohan_admin_comments');
    if (!lvmohan_list.length) {
      lvmohan_node.innerHTML = '<p class="lvmohan_admin__empty">暂无评论</p>';
      return;
    }
    lvmohan_node.innerHTML = lvmohan_list
      .map(function (lvmohan_item) {
        return (
          '<div style="display:flex;gap:10px;padding:10px 0;border-bottom:1px solid #f2f3f7">' +
          '<img src="' + (lvmohan_item.lvmohan_avatar || '../images/avatars/lvmohan_avatar_01.jpg') +
          '" style="width:32px;height:32px;border-radius:50%;object-fit:cover" alt="">' +
          '<div style="flex:1;min-width:0">' +
          '<div style="font-size:12px;color:#6b6d78">' +
          lvmohan_admin.escape(lvmohan_item.lvmohan_nickname || '用户') + ' · ' +
          lvmohan_admin.formatTime(lvmohan_item.lvmohan_created_at) + '</div>' +
          '<div style="margin-top:3px;font-size:13px;line-height:1.6;color:#24252a">' +
          lvmohan_admin.escape(lvmohan_item.lvmohan_content) + '</div>' +
          '</div></div>'
        );
      })
      .join('');
  }

  function lvmohan_load() {
    lvmohan_admin
      .api('/stats')
      .then(function (lvmohan_data) {
        lvmohan_renderCards(lvmohan_data.lvmohan_summary || {});
        lvmohan_renderTrend(lvmohan_data.lvmohan_trend || []);
        lvmohan_renderCategory(lvmohan_data.lvmohan_category || []);
        lvmohan_renderTop(lvmohan_data.lvmohan_top_songs || []);
        lvmohan_renderComments(lvmohan_data.lvmohan_latest_comments || []);
      })
      .catch(function (lvmohan_err) {
        console.error('[lvmohan][admin-index] 看板加载失败', lvmohan_err);
        lvmohan_admin.toast(lvmohan_err.msg || '看板数据加载失败');
      });
  }
})();
