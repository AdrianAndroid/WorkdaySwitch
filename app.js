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
    WDS.SCENES.forEach(function (sc, i) {
      var b = document.createElement('button');
      b.className = 'node';
      b.type = 'button';
      b.textContent = sc.tab;
      b.addEventListener('click', function () { jumpToScene(i); });
      nodesEl.appendChild(b);
      nodeEls.push(b);
    });
  }

  /* 给定分钟数反解 t（曲线单调递增，二分即可） */
  /* minutesAt 是匀速线性映射，反解就是一次除法 */
  function tFromMinutes(min) {
    return ((min % 1440) + 1440) % 1440 / 1440;
  }

  function jumpToScene(i) {
    var sc = WDS.SCENES[i];
    state.t = tFromMinutes(sc.from + 0.15);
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
    if (last.scene !== sc.id) {
      vScene.textContent = sc.name;
      last.scene = sc.id;
    }
    if (last.lens !== state.lensText) {
      vLens.textContent = state.lensText;
      last.lens = state.lensText;
    }
    var span = WDS.sceneSpan(state);
    if (last.span !== span) {
      vSpan.textContent = span;
      last.span = span;
    }
    if (last.sceneIndex !== state.sceneIndex) {
      nodeEls.forEach(function (el, i) {
        el.classList.toggle('is-active', i === state.sceneIndex);
      });
      last.sceneIndex = state.sceneIndex;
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
    var mins = dragStartMinutes + (dx / box.w) * (1440 / LENS_SPAN);
    mins = ((mins % 1440) + 1440) % 1440;
    state.t = tFromMinutes(mins);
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
  syncDom();
  btnLoop.querySelector('span').textContent = state.playing ? '暂停循环' : '继续循环';
  btnLoop.classList.toggle('is-off', !state.playing);
  raf = requestAnimationFrame(frame);

  /* 调试入口：?debug=1 在控制台暴露引擎 */
  if (params.get('debug') === '1') window.__wds = { state: state, renderer: renderer };
})();

