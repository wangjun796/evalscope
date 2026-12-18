// qwen4-35b stress report charts
(function() {
  var style = getComputedStyle(document.documentElement);
  var accent = style.getPropertyValue('--accent').trim();
  var accent2 = style.getPropertyValue('--accent2').trim();
  var warn = style.getPropertyValue('--warn').trim();
  var bad = style.getPropertyValue('--bad').trim();
  var ink = style.getPropertyValue('--ink').trim();
  var muted = style.getPropertyValue('--muted').trim();
  var rule = style.getPropertyValue('--rule').trim();
  var bg2 = style.getPropertyValue('--bg2').trim();

  var PAL = { k8: accent, k16: accent2, k32: warn, k64: '#8a97a8', k128: bad };
  var NAME = { k8: '8K', k16: '16K', k32: '32K', k64: '64K(随机均值)', k128: '128K' };
  var baseAxis = {
    axisLine: { lineStyle: { color: rule } },
    axisLabel: { color: muted, fontSize: 11, fontFamily: 'JetBrains Mono' },
    splitLine: { lineStyle: { color: rule, type: 'dashed' } }
  };
  function mkAxis() { return JSON.parse(JSON.stringify(baseAxis)); }
  function mkTooltip(extra) {
    return Object.assign({ trigger: 'item', appendToBody: true, backgroundColor: bg2, borderColor: rule, textStyle: { color: ink, fontSize: 12 } }, extra || {});
  }

  // ---------- data (RPS mode) ----------
  var D = {
    k8:   { x:[1,2,3,5,9,16,17,18,19,20,21,24], speed:[94.2,75.7,48.7,53.0,52.7,38.9,38.2,34.5,36.3,41.7,33.9,35.0], thr:[89.9,143.4,145.4,251.5,412.1,588.0,659.2,691.5,642.0,723.5,673.3,731.0] },
    k16:  { x:[1,2,3,5,9,10,11,12,13,16,17,24], speed:[72.4,69.4,62.3,58.5,41.6,27.4,44.2,31.5,38.9,23.2,15.7,25.4], thr:[68.3,125.0,167.5,251.4,334.7,363.2,405.4,416.8,420.0,454.8,346.0,545.7] },
    k32:  { x:[1,2,3,5,9,12,13,14,15,16,17,24], speed:[85.7,55.6,53.2,47.5,34.4,28.1,18.2,35.3,24.9,26.9,21.9,16.1], thr:[74.5,95.1,132.5,190.4,244.5,291.8,303.0,364.1,369.7,328.0,295.8,364.7] },
    k64:  { x:[1,2,3,5,9,16,17,18,19,20,21,24], speed:[73.8,48.2,50.8,40.0,27.6,15.2,14.3,16.1,13.9,15.9,8.4,10.5], thr:[60.5,78.9,123.0,148.0,178.5,211.3,225.7,219.1,226.3,237.1,170.4,222.2] },
    k128: { x:[1,2,3,5,9,16,17,20,21,22,23,24], speed:[72.3,66.2,64.8,46.1,33.9,15.8,18.9,14.2,15.6,12.8,13.9,6.3], thr:[57.7,91.9,133.1,155.5,198.1,206.0,223.6,194.1,233.4,234.1,237.4,116.0] }
  };
  function lines(seriesKey, yKey, yName) {
    return ['k8','k16','k32','k64','k128'].map(function(k) {
      var d = D[k];
      return {
        name: NAME[k], type: 'line', smooth: true, symbolSize: 5,
        data: d.x.map(function(x, i) { return [x, d[yKey][i]]; }),
        lineStyle: { width: 2, color: PAL[k] }, itemStyle: { color: PAL[k] },
        connectNulls: true, animation: false
      };
    });
  }

  // ---------- Chart 1: user speed vs concurrency ----------
  var c1 = echarts.init(document.getElementById('chart-userspeed'), null, { renderer: 'svg' });
  c1.setOption({
    animation: false, color: [PAL.k8, PAL.k16, PAL.k32, PAL.k64, PAL.k128],
    tooltip: mkTooltip({ trigger: 'axis' }),
    legend: { top: 0, textStyle: { color: muted, fontSize: 11.5 } },
    grid: { left: 48, right: 28, top: 36, bottom: 36 },
    xAxis: Object.assign(mkAxis(), { type: 'value', name: '并发数', nameTextStyle: { color: muted }, min: 0, max: 24, interval: 4 }),
    yAxis: Object.assign(mkAxis(), { type: 'value', name: '单用户速度 tok/s', nameTextStyle: { color: muted } }),
    series: lines(null, 'speed').concat([{
      name: '流畅线 40', type: 'line', data: [], markLine: {
        silent: true, symbol: 'none',
        data: [
          { yAxis: 40, lineStyle: { color: accent2, type: 'dashed', width: 1.5 }, label: { formatter: '流畅线 40 tok/s', color: accent2, position: 'insideEndTop', fontSize: 11 } },
          { yAxis: 22, lineStyle: { color: muted, type: 'dotted', width: 1.2 }, label: { formatter: '原版安全线 22', color: muted, position: 'insideEndBottom', fontSize: 11 } }
        ]
      }
    }])
  });
  window.addEventListener('resize', function() { c1.resize(); });

  // ---------- Chart 2: SLA selection ----------
  var slaLabels = ['随机①RPS','8K②RPS','16K⑤RPS','32K④RPS','128K③RPS','随机⑥TPS','8K⑦TPS','16K⑧TPS','32K⑨TPS','128K⑩TPS'];
  var slaConc   = [20, 20, 24, 24, 23, 19, 24, 24, 24, 16];
  var slaSpeed  = [15.9, 41.7, 25.4, 16.1, 13.9, 16.6, 29.2, 22.5, 21.5, 17.1];
  var c2 = echarts.init(document.getElementById('chart-sla'), null, { renderer: 'svg' });
  c2.setOption({
    animation: false,
    tooltip: mkTooltip({ trigger: 'axis' }),
    legend: { top: 0, textStyle: { color: muted, fontSize: 11.5 } },
    grid: { left: 48, right: 52, top: 36, bottom: 56 },
    xAxis: Object.assign(mkAxis(), { type: 'category', data: slaLabels, axisLabel: { color: muted, fontSize: 10.5, rotate: 32, fontFamily: 'JetBrains Mono' } }),
    yAxis: [
      Object.assign(mkAxis(), { type: 'value', name: '选中并发', nameTextStyle: { color: muted }, min: 0, max: 28 }),
      Object.assign(mkAxis(), { type: 'value', name: '单用户速度 tok/s', nameTextStyle: { color: muted }, min: 0, max: 48, splitLine: { show: false } })
    ],
    series: [
      { name: 'SLA 选中并发', type: 'bar', barWidth: '45%', data: slaConc, itemStyle: { color: accent, borderRadius: [3, 3, 0, 0], opacity: 0.85 }, animation: false },
      { name: '该点单用户速度', type: 'line', yAxisIndex: 1, data: slaSpeed, symbolSize: 7, lineStyle: { width: 2.5, color: warn }, itemStyle: { color: warn }, animation: false,
        markLine: { silent: true, symbol: 'none', data: [{ yAxis: 40, lineStyle: { color: accent2, type: 'dashed', width: 1.5 }, label: { formatter: '流畅线 40', color: accent2, fontSize: 11, position: 'insideEndTop' } }] } }
    ]
  });
  window.addEventListener('resize', function() { c2.resize(); });

  // ---------- Chart 3: throughput vs concurrency ----------
  var c3 = echarts.init(document.getElementById('chart-throughput'), null, { renderer: 'svg' });
  c3.setOption({
    animation: false, color: [PAL.k8, PAL.k16, PAL.k32, PAL.k64, PAL.k128],
    tooltip: mkTooltip({ trigger: 'axis' }),
    legend: { top: 0, textStyle: { color: muted, fontSize: 11.5 } },
    grid: { left: 56, right: 28, top: 36, bottom: 36 },
    xAxis: Object.assign(mkAxis(), { type: 'value', name: '并发数', nameTextStyle: { color: muted }, min: 0, max: 24, interval: 4 }),
    yAxis: Object.assign(mkAxis(), { type: 'value', name: '系统吞吐 tok/s（输出）', nameTextStyle: { color: muted } }),
    series: lines(null, 'thr')
  });
  window.addEventListener('resize', function() { c3.resize(); });

  // ---------- Chart 4: peak throughput RPS vs TPS ----------
  var c4 = echarts.init(document.getElementById('chart-peak'), null, { renderer: 'svg' });
  c4.setOption({
    animation: false,
    tooltip: mkTooltip({ trigger: 'axis' }),
    legend: { top: 0, textStyle: { color: muted, fontSize: 11.5 } },
    grid: { left: 56, right: 28, top: 36, bottom: 36 },
    xAxis: Object.assign(mkAxis(), { type: 'category', data: ['8K', '16K', '32K', '64K(随机)', '128K'], axisLabel: { color: muted, fontSize: 12, fontFamily: 'JetBrains Mono' } }),
    yAxis: Object.assign(mkAxis(), { type: 'value', name: '吞吐峰值 tok/s', nameTextStyle: { color: muted } }),
    series: [
      { name: 'RPS 轮峰值', type: 'bar', barWidth: '30%', data: [731, 546, 365, 237, 237], itemStyle: { color: accent, borderRadius: [3, 3, 0, 0] },
        label: { show: true, position: 'top', color: ink, fontSize: 11, fontFamily: 'JetBrains Mono' }, animation: false },
      { name: 'TPS 轮峰值', type: 'bar', barWidth: '30%', data: [695, 534, 392, 247, 199], itemStyle: { color: accent2, borderRadius: [3, 3, 0, 0], opacity: 0.85 },
        label: { show: true, position: 'top', color: ink, fontSize: 11, fontFamily: 'JetBrains Mono' }, animation: false }
    ]
  });
  window.addEventListener('resize', function() { c4.resize(); });

  // ---------- Chart 5: TTFT vs input length, this test vs original report ----------
  var c5 = echarts.init(document.getElementById('chart-ttft-len'), null, { renderer: 'svg' });
  c5.setOption({
    animation: false,
    tooltip: mkTooltip({ trigger: 'axis' }),
    legend: { top: 0, textStyle: { color: muted, fontSize: 11.5 } },
    grid: { left: 56, right: 28, top: 36, bottom: 36 },
    xAxis: Object.assign(mkAxis(), { type: 'category', data: ['8K', '16K', '32K', '64K', '128K'], axisLabel: { color: muted, fontSize: 12, fontFamily: 'JetBrains Mono' } }),
    yAxis: Object.assign(mkAxis(), { type: 'value', name: '首字等待 TTFT（秒）', nameTextStyle: { color: muted } }),
    series: [
      { name: '本次实测（并发9 · 均值）', type: 'bar', barWidth: '30%', data: [4.74, 7.92, 16.04, 29.49, 64.66], itemStyle: { color: accent, borderRadius: [3, 3, 0, 0] },
        label: { show: true, position: 'top', color: ink, fontSize: 11, fontFamily: 'JetBrains Mono', formatter: function(p) { return p.value + 's'; } }, animation: false },
      { name: '原版报告（并发8 · 最差1%）', type: 'bar', barWidth: '30%', data: [4.3, 7.2, 14.1, 29.2, 59.8], itemStyle: { color: accent2, borderRadius: [3, 3, 0, 0], opacity: 0.85 },
        label: { show: true, position: 'top', color: ink, fontSize: 11, fontFamily: 'JetBrains Mono', formatter: function(p) { return p.value + 's'; } }, animation: false }
    ]
  });
  window.addEventListener('resize', function() { c5.resize(); });
})();
