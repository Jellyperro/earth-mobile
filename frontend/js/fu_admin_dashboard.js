/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 管理端仪表盘脚本：数据总览、分类分布柱状图、近 7 天新增影像折线图、最新影像
 */

(function (fuWindow) {
  'use strict';

  var fuCharts = [];
  var fuEls = {};
  var fuPalette = {
    fuAccent: '#d9a45b',
    fuCool: '#8fb3c9',
    fuText: '#e9ecf1',
    fuMuted: '#9aa7b4',
    fuLine: 'rgba(143, 179, 201, 0.14)',
    fuAxis: 'rgba(143, 179, 201, 0.3)'
  };

  function fu_cache_els() {
    fuEls.alert = document.getElementById('fu_dash_alert');
    fuEls.images = document.getElementById('fu_dash_images');
    fuEls.stories = document.getElementById('fu_dash_stories');
    fuEls.users = document.getElementById('fu_dash_users');
    fuEls.favorites = document.getElementById('fu_dash_favorites');
    fuEls.views = document.getElementById('fu_dash_views');
    fuEls.latestBody = document.getElementById('fu_dash_latest_body');
    fuEls.chartCategory = document.getElementById('fu_dash_chart_category');
    fuEls.chartRecent = document.getElementById('fu_dash_chart_recent');
  }

  function fu_set_value(fuEl, fuValue) {
    if (fuEl) {
      fuEl.textContent = fu_format_number(fuValue || 0);
    }
  }

  function fu_show_alert(fuMessage) {
    if (!fuEls.alert) {
      return;
    }
    fuEls.alert.innerHTML = '<div class="fu_alert fu_alert_error">' + fu_escape(fuMessage) + '</div>';
  }

  /**
   * 在图表容器内显示错误提示
   * @param {string} fuContainerId
   * @param {string} fuMessage
   */
  function fu_chart_error(fuContainerId, fuMessage) {
    var fuContainer = document.getElementById(fuContainerId);
    if (fuContainer) {
      fuContainer.innerHTML = '<div class="fu_chart_error">' + fu_escape(fuMessage) + '</div>';
    }
  }

  function fu_dispose_charts() {
    fuCharts.forEach(function (fuChart) {
      try {
        fuChart.dispose();
      } catch (fuErr) {
        console.error('[仪表盘] 销毁图表失败', fuErr);
      }
    });
    fuCharts = [];
  }

  /**
   * 渲染两个图表，数据完全来自接口
   * @param {object} fuData
   */
  function fu_render_charts(fuData) {
    if (!fuWindow.echarts) {
      fu_chart_error('fu_dash_chart_category', '图表库加载失败，请检查 ../vendor/echarts.min.js 是否存在');
      fu_chart_error('fu_dash_chart_recent', '图表库加载失败，请检查 ../vendor/echarts.min.js 是否存在');
      return;
    }

    fu_dispose_charts();

    var fuDistribution = fuData.fu_category_distribution || [];
    var fuRecentDays = fuData.fu_recent_days || [];

    if (!fuDistribution.length) {
      fu_chart_error('fu_dash_chart_category', '暂无分类分布数据');
    } else if (fuEls.chartCategory) {
      try {
        fuEls.chartCategory.innerHTML = '';
        var fuCategoryChart = fuWindow.echarts.init(fuEls.chartCategory);
        fuCategoryChart.setOption({
          backgroundColor: 'transparent',
          textStyle: { fontFamily: '-apple-system, "Microsoft YaHei", sans-serif' },
          grid: { left: 8, right: 18, top: 24, bottom: 8, containLabel: true },
          tooltip: {
            trigger: 'axis',
            axisPointer: { type: 'shadow' },
            backgroundColor: '#11171f',
            borderColor: 'rgba(143, 179, 201, 0.3)',
            textStyle: { color: fuPalette.fuText, fontSize: 12 }
          },
          xAxis: {
            type: 'category',
            data: fuDistribution.map(function (fuItem) { return fuItem.fu_name; }),
            axisLine: { lineStyle: { color: fuPalette.fuAxis } },
            axisTick: { show: false },
            axisLabel: {
              color: fuPalette.fuMuted,
              fontSize: 11,
              interval: 0,
              rotate: fuDistribution.length > 5 ? 32 : 0
            }
          },
          yAxis: {
            type: 'value',
            minInterval: 1,
            axisLabel: { color: fuPalette.fuMuted, fontSize: 11 },
            splitLine: { lineStyle: { color: fuPalette.fuLine } }
          },
          series: [{
            name: '影像数量',
            type: 'bar',
            barMaxWidth: 34,
            data: fuDistribution.map(function (fuItem) { return Number(fuItem.fu_value) || 0; }),
            itemStyle: {
              borderRadius: [6, 6, 0, 0],
              color: new fuWindow.echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: '#e6b675' },
                { offset: 1, color: 'rgba(217, 164, 91, 0.32)' }
              ])
            }
          }]
        });
        fuCharts.push(fuCategoryChart);
      } catch (fuErr) {
        console.error('[仪表盘] 分类分布图表初始化失败', fuErr);
        fu_chart_error('fu_dash_chart_category', '分类分布图表渲染失败：' + (fuErr.message || '未知错误'));
      }
    }

    if (!fuRecentDays.length) {
      fu_chart_error('fu_dash_chart_recent', '暂无近 7 天新增影像数据');
    } else if (fuEls.chartRecent) {
      try {
        fuEls.chartRecent.innerHTML = '';
        var fuRecentChart = fuWindow.echarts.init(fuEls.chartRecent);
        fuRecentChart.setOption({
          backgroundColor: 'transparent',
          textStyle: { fontFamily: '-apple-system, "Microsoft YaHei", sans-serif' },
          grid: { left: 8, right: 18, top: 24, bottom: 8, containLabel: true },
          tooltip: {
            trigger: 'axis',
            backgroundColor: '#11171f',
            borderColor: 'rgba(143, 179, 201, 0.3)',
            textStyle: { color: fuPalette.fuText, fontSize: 12 }
          },
          xAxis: {
            type: 'category',
            boundaryGap: false,
            data: fuRecentDays.map(function (fuItem) { return fuItem.fu_date; }),
            axisLine: { lineStyle: { color: fuPalette.fuAxis } },
            axisTick: { show: false },
            axisLabel: { color: fuPalette.fuMuted, fontSize: 11 }
          },
          yAxis: {
            type: 'value',
            minInterval: 1,
            axisLabel: { color: fuPalette.fuMuted, fontSize: 11 },
            splitLine: { lineStyle: { color: fuPalette.fuLine } }
          },
          series: [{
            name: '新增影像',
            type: 'line',
            smooth: true,
            symbol: 'circle',
            symbolSize: 7,
            data: fuRecentDays.map(function (fuItem) { return Number(fuItem.fu_count) || 0; }),
            lineStyle: { color: fuPalette.fuAccent, width: 2 },
            itemStyle: { color: fuPalette.fuAccent },
            areaStyle: {
              color: new fuWindow.echarts.graphic.LinearGradient(0, 0, 0, 1, [
                { offset: 0, color: 'rgba(217, 164, 91, 0.28)' },
                { offset: 1, color: 'rgba(217, 164, 91, 0.02)' }
              ])
            }
          }]
        });
        fuCharts.push(fuRecentChart);
      } catch (fuErr) {
        console.error('[仪表盘] 近 7 天图表初始化失败', fuErr);
        fu_chart_error('fu_dash_chart_recent', '近 7 天图表渲染失败：' + (fuErr.message || '未知错误'));
      }
    }
  }

  async function fu_load_overview() {
    try {
      var fuData = await fu_admin_request('/api/admin/stats/overview');
      console.log('[仪表盘] 数据总览接口返回', fuData);
      fu_set_value(fuEls.images, fuData.fu_image_total);
      fu_set_value(fuEls.stories, fuData.fu_story_total);
      fu_set_value(fuEls.users, fuData.fu_user_total);
      fu_set_value(fuEls.favorites, fuData.fu_favorite_total);
      fu_set_value(fuEls.views, fuData.fu_image_view_total);
      fu_render_charts(fuData);
    } catch (fuErr) {
      console.error('[仪表盘] 数据总览加载失败', fuErr);
      fu_show_alert('数据总览加载失败：' + (fuErr.message || '请稍后重试'));
      fu_chart_error('fu_dash_chart_category', '数据加载失败，无法绘制分类分布图');
      fu_chart_error('fu_dash_chart_recent', '数据加载失败，无法绘制近 7 天图表');
    }
  }

  function fu_render_latest(fuList) {
    if (!fuEls.latestBody) {
      return;
    }
    if (!fuList.length) {
      fuEls.latestBody.innerHTML = fu_admin_empty_row(6, '暂无影像数据');
      return;
    }
    fuEls.latestBody.innerHTML = fuList.map(function (fuItem) {
      return '<tr>' +
        '<td>' + fu_admin_thumb(fuItem.fu_image, fuItem.fu_title) + '</td>' +
        '<td><strong>' + fu_escape(fuItem.fu_title) + '</strong></td>' +
        '<td>' + fu_escape(fuItem.fu_category_name || '—') + '</td>' +
        '<td>' + fu_escape(fuItem.fu_satellite || '—') + '</td>' +
        '<td>' + fu_format_date(fuItem.fu_captured_at) + '</td>' +
        '<td>' + fu_admin_status_badge(fuItem.fu_status) + '</td>' +
      '</tr>';
    }).join('');
  }

  async function fu_load_latest() {
    try {
      var fuData = await fu_admin_request('/api/admin/images?page=1&pageSize=5');
      console.log('[仪表盘] 最新影像接口返回', fuData);
      fu_render_latest((fuData && fuData.fu_list) || []);
    } catch (fuErr) {
      console.error('[仪表盘] 最新影像加载失败', fuErr);
      if (fuEls.latestBody) {
        fuEls.latestBody.innerHTML = fu_admin_error_row(6, '最新影像加载失败：' + (fuErr.message || '请稍后重试'));
      }
    }
  }

  function fu_on_resize() {
    fuCharts.forEach(function (fuChart) {
      fuChart.resize();
    });
  }

  function fu_init(user) {
    console.log('[仪表盘] 管理员信息', user);
    fu_cache_els();
    fu_load_overview();
    fu_load_latest();
    fuWindow.addEventListener('resize', fu_on_resize);
  }

  document.addEventListener('DOMContentLoaded', function () {
    fu_admin_boot({ fuActive: 'dashboard', fuTitle: '仪表盘', fuReady: fu_init });
  });

})(window);
