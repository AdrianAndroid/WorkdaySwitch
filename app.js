/* WorkdaySwitch · app.js —— 演示页外壳
 * 只做三件事：给引擎喂状态、把状态映射到 DOM、处理手势。
 */
(function () {
  'use strict';

  var RATIO = 0.3316;   /* 高 / 宽（实测 191/576） */
  var RING = 0.0269;    /* 外壳环厚 / 宽 */
  var DAY_SECONDS = 90; /* 一轮 24 小时的真实秒数（一拍 ≈ 1 小时 = 3.75 秒） */
  var LENS_SPAN = 0.7;  /* 球心可走区间 0.15–0.85，占内容宽的 70%，对应整天 24 小时 */
  var params = new URLSearchParams(location.search);

  var stage = document.getElementById('stage');
  var cv = document.getElementById('cv');
  var nodesEl = document.getElementById('nodes');
  var nodesNote = document.getElementById('nodes-note');
  var vTime = document.getElementById('v-time');
  var vScene = document.getElementById('v-scene');
  var vLens = document.getElementById('v-lens');
  var vSpan = document.getElementById('v-span');
  var btnLoop = document.getElementById('btn-loop');

  var ctx = cv.getContext('2d');
  var box = { x: 0, y: 0, w: 1, h: 1 };
  var dpr = 1;

  var renderer = WDS.createRenderer({
    makeCanvas: function (w, h) {
      var c = document.createElement('canvas');
      c.width = w; c.height = h;
      return c;
    }
  });

  /* ---------------- 阶段表（时间可改） ----------------
     持久化只存 {id, start}：场景、动作带仍来自 engine 的默认阶段表，
     这样以后加新阶段/改动作，用户存的老时间会自动套到新结构上。 */
  var SCHED_KEY = 'wds.schedule.v1';

  function readStored() {
    try {
      var raw = localStorage.getItem(SCHED_KEY);
      if (!raw) return null;
      var list = JSON.parse(raw);
      return Array.isArray(list) && list.length ? list : null;
    } catch (e) { return null; }
  }
  function writeStored(list) {
    try { localStorage.setItem(SCHED_KEY, JSON.stringify(list)); } catch (e) {}
  }
  /* starts 是 {阶段 id: 开始分钟}：按 id 套，不按顺序，改顺序也不会串 */
  function buildList(starts) {
    return WDS.DEFAULT_SCHEDULE.map(function (d) {
      return {
        id: d.id, name: d.name, scene: d.scene,
        start: (starts && starts[d.id] != null) ? starts[d.id] : d.start,
        lens: d.lens, bands: d.bands
      };
    });
  }
  function applyStarts(starts) {
    WDS.setSchedule(buildList(starts));   /* 抛错就保持旧表，调用方 catch */
    if (state) WDS.update(state);
  }
  function startsFromStored(list) {
    var m = {};
    list.forEach(function (o) { if (o && o.id != null) m[o.id] = o.start; });
    return m;
  }

  var stored = readStored();
  if (stored) {
    try { applyStarts(startsFromStored(stored)); } catch (e) { WDS.setSchedule(buildList(null)); }
  }
  /* 调试：?sched=06:00,07:30,09:00,12:00,13:30,18:00,19:30（按默认顺序） */
  var schedParam = params.get('sched');
  if (schedParam) {
    var sp = {};
    schedParam.split(',').forEach(function (x, i) {
      var p2 = x.split(':');
      var d = WDS.DEFAULT_SCHEDULE[i];
      if (d) sp[d.id] = (parseInt(p2[0], 10) || 0) * 60 + (parseInt(p2[1], 10) || 0);
    });
    try { applyStarts(sp); } catch (e) {}
  }

  var state = WDS.initialState();
  var lensX = state.lensTarget;
  var dragging = false;
  var dragStartX = 0;
  var dragStartMinutes = 0;

  var reduceMotion = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (params.get('stage') === 'static' || reduceMotion) state.playing = false;

  /* 调试：?t=0.42 定位到一天里的某一刻并停住（便于逐段验收）；加 &play=1 仍继续走 */
  var tParam = parseFloat(params.get('t'));
  if (!isNaN(tParam)) {
    state.t = Math.min(0.999, Math.max(0, tParam));
    WDS.update(state);
    lensX = state.lensTarget;
    if (params.get('play') !== '1') state.playing = false;
  }

  /* 调试：?clock=0.5 把动作定格在第 0.5 秒（8fps → 第 4 帧），用来逐帧验收主角动作 */
  var clockParam = parseFloat(params.get('clock'));
  if (!isNaN(clockParam)) state.animClock = clockParam;

  /* ---------------- 布局 ---------------- */
  function layout() {
    var W = Math.max(280, Math.min(window.innerWidth * 0.92, 720));
    var H = W * RATIO;
    var ring = W * RING;
    var cw = W - ring * 2;
    var ch = H - ring * 2;

    stage.style.width = W + 'px';
    stage.style.height = H + 'px';
    stage.style.borderRadius = H / 2 + 'px';
    stage.style.setProperty('--ring', ring + 'px');

    cv.style.left = ring + 'px';
    cv.style.top = ring + 'px';
    cv.style.width = cw + 'px';
    cv.style.height = ch + 'px';
    cv.style.borderRadius = ch / 2 + 'px';

    dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(cw * dpr);
    cv.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;

    box = { x: 0, y: 0, w: cw, h: ch };
  }

  /* ---------------- 节点条 ---------------- */
  var nodeEls = [];
  function buildNodes() {
    nodesEl.innerHTML = '';
    nodeEls = [];
    WDS.getSchedule().stages.forEach(function (st, i) {
      var b = document.createElement('button');
      b.className = 'node';
      b.type = 'button';
      b.innerHTML = '<b>' + st.name + '</b><i>' + WDS.clockText(st.from) + '</i>';
      b.title = st.name + ' · ' + WDS.clockText(st.from) + ' - ' + WDS.clockText(st.to);
      b.addEventListener('click', function () { jumpToStage(i); });
      nodesEl.appendChild(b);
      nodeEls.push(b);
    });

    /* 节点条下面那行小字：最后一段绕到次日，光看节点条的钟点会以为跟开头撞了，
       所以在这儿单独交代一次"跨夜 + 结束于次日起床" */
    var sch2 = WDS.getSchedule();
    var lastStage = sch2.stages[sch2.stages.length - 1];
    nodesNote.innerHTML = '<em>跨夜</em><span>' + lastStage.name + ' ' +
      WDS.clockText(lastStage.from) + ' → 次日 ' +
      WDS.clockText(sch2.stages[0].from) + ' 起床</span><i>›</i>';
    nodesNote.hidden = false;
    nodesNote.setAttribute('aria-label', '跳到' + lastStage.name);
    nodesNote.addEventListener('click', function () {
      jumpToStage(sch2.stages.length - 1);
    });
    last.stageIndex = -1;
  }

  /* 给定分钟数反解 t（曲线单调递增，二分即可） */
  /* 两幕映射的反解在引擎里（白天/夜里各自 0–100%） */
  function tFromMinutes(min) {
    return WDS.tAt(min);
  }

  function jumpToStage(i) {
    var st = WDS.getSchedule().stages[i];
    if (!st) return;
    /* 跳到阶段正中间：那时主角正好在镜子中央（舞台边缘会被镜沿切到） */
    state.t = tFromMinutes((st.from + st.to) / 2);
    WDS.update(state);
    lensX = state.lensTarget;
    syncDom();
  }

  /* ---------------- DOM 同步 ---------------- */
  var last = {};
  function syncDom() {
    var sc = WDS.SCENES[state.sceneIndex];

    if (document.body.dataset.theme !== state.theme) {
      document.body.dataset.theme = state.theme;
    }
    if (last.time !== state.clockText) {
      vTime.textContent = state.clockText;
      last.time = state.clockText;
    }
    var sceneLabel = state.stageName + ' · ' + sc.name;
    if (last.scene !== sceneLabel) {
      vScene.textContent = sceneLabel;
      last.scene = sceneLabel;
    }
    if (last.lens !== state.lensText) {
      vLens.textContent = state.lensText;
      last.lens = state.lensText;
    }
    var span = WDS.stageSpan(state.minutes);
    if (last.span !== span) {
      vSpan.textContent = span;
      last.span = span;
    }
    if (last.stageIndex !== state.stageIndex) {
      nodesNote.classList.toggle('is-active', state.stageIndex === WDS.getSchedule().stages.length - 1);
      nodeEls.forEach(function (el, i) {
        el.classList.toggle('is-active', i === state.stageIndex);
      });
      last.stageIndex = state.stageIndex;
    }
  }

  /* ---------------- 主循环 ---------------- */
  var prevTs = 0;
  var raf = 0;
  var reduced = reduceMotion;

  function frame(ts) {
    raf = requestAnimationFrame(frame);
    if (!prevTs) prevTs = ts;
    var dt = Math.min(80, ts - prevTs) / 1000;
    prevTs = ts;

    if (state.playing && !dragging && !reduced) {
      state.t = (state.t + dt / DAY_SECONDS) % 1;
    }
    /* 动作帧用真实时间推进，和 24 小时时间轴解耦；暂停/拖动时不走，定格当前帧 */
    if (state.playing && !dragging && !reduced) {
      state.animClock = (state.animClock || 0) + dt;
    }
    if (state.animClock == null) state.animClock = 0;
    WDS.update(state);

    /* 球位平滑：平时慢追随（本来就是匀速走），拖动时跟手。
       一天结束回到起点是一刀硬切，不让球倒着滑回去。 */
    if (Math.abs(state.lensTarget - lensX) > 0.4) {
      lensX = state.lensTarget;
    } else {
      var k = dragging ? 0.55 : Math.min(1, dt / 0.12);
      lensX += (state.lensTarget - lensX) * k;
      if (Math.abs(state.lensTarget - lensX) < 0.0004) lensX = state.lensTarget;
    }
    state.lensX = lensX;

    ctx.clearRect(0, 0, box.w, box.h);
    renderer.draw(ctx, state, box);
    syncDom();
  }

  /* ---------------- 拖动 ---------------- */
  function canvasPos(e) {
    var rect = cv.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  }

  cv.addEventListener('pointerdown', function (e) {
    var p = canvasPos(e);
    if (!renderer.lensHit(state, box, p.x, p.y)) return;
    dragging = true;
    dragStartX = e.clientX;
    dragStartMinutes = state.minutes;
    dragStartT = state.t;
    cv.setPointerCapture(e.pointerId);
    cv.style.cursor = 'grabbing';
    e.preventDefault();
  });

  cv.addEventListener('pointermove', function (e) {
    if (!dragging) {
      var p = canvasPos(e);
      cv.style.cursor = renderer.lensHit(state, box, p.x, p.y) ? 'grab' : 'default';
      return;
    }
    var dx = e.clientX - dragStartX;
    /* 球是时间指针：手指拖多远，时间就按横轴的刻度走多远（整条轨道 = 24 小时） */
    /* 屏幕横移一格 = 球走一格；球半轮走 70% 宽度，所以 Δt = Δx/宽 × (0.5/0.7)。
       拖动时锁在当幕里，不越过 0.5 那道翻页缝，免得球突然跳回左边。 */
    var half = dragStartT < 0.5 ? 0 : 0.5;
    var t = dragStartT + (dx / box.w) * (0.5 / LENS_SPAN);
    t = half + Math.max(0.0004, Math.min(0.4996, t - half));
    state.t = t;
    WDS.update(state);
    lensX = state.lensTarget;
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    cv.style.cursor = 'grab';
    if (e && e.pointerId != null && cv.hasPointerCapture && cv.hasPointerCapture(e.pointerId)) {
      cv.releasePointerCapture(e.pointerId);
    }
  }
  cv.addEventListener('pointerup', endDrag);
  cv.addEventListener('pointercancel', endDrag);

  /* ---------------- 按钮 ---------------- */
  btnLoop.addEventListener('click', function () {
    state.playing = !state.playing;
    btnLoop.querySelector('span').textContent = state.playing ? '暂停循环' : '继续循环';
    btnLoop.classList.toggle('is-off', !state.playing);
    prevTs = 0;
  });

  /* ---------------- 阶段时间面板 ---------------- */
  var btnSched = document.getElementById('btn-sched');
  var sheet = document.getElementById('sheet-sched');
  var rowsEl = document.getElementById('sched-rows');
  var errEl = document.getElementById('sched-err');

  function fmtClock(mins) {
    var m = ((Math.round(mins) % 1440) + 1440) % 1440;
    var h = Math.floor(m / 60), mm = m % 60;
    return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
  }

  function renderSchedRows() {
    var sch = WDS.getSchedule();
    rowsEl.innerHTML = '';
    sch.stages.forEach(function (st) {
      var row = document.createElement('div');
      row.className = 'srow';

      var name = document.createElement('span');
      name.className = 'sname';
      name.textContent = st.name;
      var isLast = st === sch.stages[sch.stages.length - 1];

      var inp = document.createElement('input');
      inp.type = 'time';
      inp.value = fmtClock(st.from + sch.dayStart);
      inp.dataset.id = st.id;
      inp.addEventListener('change', commitSched);

      var end = document.createElement('span');
      end.className = 'send';
      end.textContent = isLast
        ? '→ 次日 ' + fmtClock(sch.stages[0].from + sch.dayStart)
        : '→ ' + fmtClock(st.to + sch.dayStart);

      row.appendChild(name);
      row.appendChild(inp);
      row.appendChild(end);
      rowsEl.appendChild(row);
    });
  }

  function commitSched() {
    var next = {};
    var inputs = rowsEl.querySelectorAll('input[type="time"]');
    for (var i = 0; i < inputs.length; i++) {
      var v = inputs[i].value;
      if (!v) return;
      var p2 = v.split(':');
      next[inputs[i].dataset.id] = (parseInt(p2[0], 10) || 0) * 60 + (parseInt(p2[1], 10) || 0);
    }
    try {
      applyStarts(next);
      writeStored(WDS.scheduleConfig());
      buildNodes();
      renderSchedRows();
      errEl.textContent = '';
      syncDom();
    } catch (e) {
      renderSchedRows();                 /* 输入退回表里的真值 */
      errEl.textContent = e.message + '，已保留原来的时间';
    }
  }

  function openSched(open) {
    sheet.hidden = !open;
    btnSched.setAttribute('aria-expanded', open ? 'true' : 'false');
    btnSched.classList.toggle('is-on', open);
    if (open) renderSchedRows();
  }

  btnSched.addEventListener('click', function () { openSched(sheet.hidden); });
  document.getElementById('btn-sched-done').addEventListener('click', function () { openSched(false); });
  document.getElementById('btn-sched-reset').addEventListener('click', function () {
    try { localStorage.removeItem(SCHED_KEY); } catch (e) {}
    applyStarts(null);
    buildNodes();
    renderSchedRows();
    errEl.textContent = '';
    syncDom();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !sheet.hidden) openSched(false);
  });

  /* ---------------- 生命期 ---------------- */
  window.addEventListener('resize', function () {
    layout();
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      cancelAnimationFrame(raf);
      raf = 0;
    } else if (!raf) {
      prevTs = 0;
      raf = requestAnimationFrame(frame);
    }
  });

  /* ---------------- 启动 ---------------- */
  layout();
  buildNodes();
  renderSchedRows();
  syncDom();
  btnLoop.querySelector('span').textContent = state.playing ? '暂停循环' : '继续循环';
  btnLoop.classList.toggle('is-off', !state.playing);
  raf = requestAnimationFrame(frame);

  /* 调试：?panel=1 直接打开阶段时间面板（headless 截图用） */
  if (params.get('panel') === '1') openSched(true);

  /* 调试入口：?debug=1 在控制台暴露引擎 */
  if (params.get('debug') === '1') window.__wds = { state: state, renderer: renderer };
})();

