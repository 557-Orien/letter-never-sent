/* ============================================================
   keywords.js — 02｜年度关键词 展厅（暗房手电筒展墙）
   · 进入：纸片依次浮现，光斑先停在年度主词上（未探索时整体更暗一档）
   · 鼠标移动 / 触摸滑动：光斑柔和跟随，照亮经过的纸片与红色铅笔线迹
   · 点击关键词：纸片浮到遮罩之上保持明亮（再点一次 / 点空白处关闭；点其他词直接切换）
   · 7 个词都被光照过之后：纸片轻微移动重组，线迹完整显现，出现「下一板块」
   · 开发参数：?preview&hall=keywords（零过渡直出）、&kwlit=47,40（指定光斑位置，%）、&kwfinal=1（终态）
   ============================================================ */
(function () {
  "use strict";

  var kw = document.getElementById("kw");
  if (!kw) return;

  var hall = document.getElementById("hall");
  var room = document.getElementById("kwRoom");
  var svg = document.getElementById("kwLines");
  var linesG = document.getElementById("kwLinesG");
  var shade = document.getElementById("kwShade");
  var beam = document.getElementById("kwBeam");
  var items = Array.prototype.slice.call(kw.querySelectorAll(".kwh__item"));
  var n = items.length;
  if (!n || !room || !svg || !linesG || !shade || !beam) return;

  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params;
  try { params = new URLSearchParams(window.location.search); } catch (e) {
    params = { has: function () { return false; }, get: function () { return null; } };
  }
  var preview = params.has("preview");

  var timers = [];
  function later(fn, ms) {
    var id = window.setTimeout(fn, reduce || preview ? 0 : ms);
    timers.push(id);
    return id;
  }
  function clearTimers() {
    timers.forEach(function (id) { window.clearTimeout(id); });
    timers = [];
  }

  /* ---------------- 状态 ---------------- */
  var active = false;
  var sel = null;
  var seen = {};
  var seenCount = 0;
  var finalDone = false;
  var idle = true;
  var interacted = false;
  var touchMode = false;
  var pinnedPct = null;

  var W = 0, H = 0;
  var centers = [];
  var lx = 0, ly = 0, tx = 0, ty = 0, raf = 0, frames = 0;

  var downX = 0, downY = 0, dragging = false, suppressUntil = 0;

  /* ---------------- 红色铅笔线：一根线穿过纸片，在纸片之间随手绕几个小圈 ---------------- */
  function rand(seed) {
    var x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
    return x - Math.floor(x);
  }

  /* 词语顺序：0 成长 1 挫折 2 探索 3 拓展 4 独立 5 丰富 6 和解
     一根线从「成长」底下出发，依次穿到 挫折 → 探索 → 拓展 → 丰富 → 和解 → 独立，
     最后绕回「成长」底下（想改路线改这里） */
  var ROUTE = [0, 1, 2, 3, 5, 6, 4, 0];
  /* 哪几段的半路要绕个小圈（段序号 → 圈所在位置 0~1），可增删 */
  var LOOPS = { 0: [0.55], 1: [0.42, 0.74], 3: [0.6], 4: [0.5], 6: [0.58] };

  var lineMain = null, lineGrain = null;

  function buildLines() {
    linesG.innerHTML =
      '<path class="kwh__line kwh__line--main"></path>' +
      '<path class="kwh__line kwh__line--grain"></path>';
    lineMain = linesG.querySelector(".kwh__line--main");
    lineGrain = linesG.querySelector(".kwh__line--grain");
  }

  /* 从纸片中心沿 (dx,dy) 方向碰到矩形边缘，再往纸里缩 inset —— 线头压在纸片下面，
     看起来像从纸边底下钻出来；off 用来错开同一张纸上的两个线头 */
  function rimAnchor(c, dx, dy, off, inset) {
    var ax = Math.abs(dx), ay = Math.abs(dy);
    var t = Math.min(ax > 1e-4 ? c.hw / ax : 1e9, ay > 1e-4 ? c.hh / ay : 1e9);
    return { x: c.x + dx * (t - inset) - dy * off, y: c.y + dy * (t - inset) + dx * off };
  }

  /* 采样点 → 平滑三次贝塞尔（Catmull-Rom） */
  function catmull(pts) {
    if (pts.length < 2) return "";
    var out = "M " + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[i - 1] || pts[i];
      var p1 = pts[i];
      var p2 = pts[i + 1];
      var p3 = pts[i + 2] || p2;
      var c1x = p1[0] + (p2[0] - p0[0]) / 6;
      var c1y = p1[1] + (p2[1] - p0[1]) / 6;
      var c2x = p2[0] - (p3[0] - p1[0]) / 6;
      var c2y = p2[1] - (p3[1] - p1[1]) / 6;
      out += " C " + c1x.toFixed(1) + " " + c1y.toFixed(1) +
        ", " + c2x.toFixed(1) + " " + c2y.toFixed(1) +
        ", " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return out;
  }

  /* 一根线：依次穿过每张纸，段与段之间是松散的手绘弧，途中绕 1~2 个小圈 */
  function threadPath() {
    if (centers.length < n) return "";
    var rBase = Math.max(11, Math.min(23, Math.min(W, H) * 0.023));
    var pts = [];
    var segs = ROUTE.length - 1;

    for (var s = 0; s < segs; s++) {
      var a = centers[ROUTE[s]], b = centers[ROUTE[s + 1]];
      var dx = b.x - a.x, dy = b.y - a.y;
      var len = Math.hypot(dx, dy) || 1;
      var ux = dx / len, uy = dy / len;
      var nx = -uy, ny = ux;

      /* 线头从纸边底下钻出来 / 钻回去，两个线头略微错开 */
      var offA = (rand(s * 6.3 + 1.7) - 0.5) * Math.min(34, len * 0.18);
      var offB = (rand(s * 8.1 + 4.3) - 0.5) * Math.min(34, len * 0.18);
      var A = rimAnchor(a, ux, uy, offA, 14);
      var B = rimAnchor(b, -ux, -uy, offB, 14);

      /* 一条很松的手绘弧（别把线拉直） */
      var bow = (rand(s * 5.3 + 2.7) - 0.5) * 0.34 * len;
      var c1x = A.x + (B.x - A.x) * 0.32 + nx * bow * 1.1;
      var c1y = A.y + (B.y - A.y) * 0.32 + ny * bow * 1.1;
      var c2x = A.x + (B.x - A.x) * 0.68 + nx * bow * 0.82;
      var c2y = A.y + (B.y - A.y) * 0.68 + ny * bow * 0.82;

      function baseAt(u) {
        var m = 1 - u;
        var b0 = m * m * m, b1 = 3 * m * m * u, b2 = 3 * m * u * u, b3 = u * u * u;
        var tx = 3 * m * m * (c1x - A.x) + 6 * m * u * (c2x - c1x) + 3 * u * u * (B.x - c2x);
        var ty = 3 * m * m * (c1y - A.y) + 6 * m * u * (c2y - c1y) + 3 * u * u * (B.y - c2y);
        var tl = Math.hypot(tx, ty) || 1;
        var wob = (Math.sin(u * 8.3 + s * 2.1) * 2.4 + Math.sin(u * 19.7 + s * 4.3) * 1.2) * (W < 760 ? 0.55 : 1);
        return {
          x: b0 * A.x + b1 * c1x + b2 * c2x + b3 * B.x - (ty / tl) * wob,
          y: b0 * A.y + b1 * c1y + b2 * c2y + b3 * B.y + (tx / tl) * wob,
          tx: tx / tl, ty: ty / tl
        };
      }

      /* 在 u0 处绕一个小圈：顺着切线继续往前走，同时朝一侧绕满一圈再回到线上 */
      function pushLoop(u0, r, side) {
        var p = baseAt(u0);
        var cx = p.x - p.ty * side * r;
        var cy = p.y + p.tx * side * r;
        var a0 = Math.atan2(p.y - cy, p.x - cx);
        var steps = 16;
        for (var j = 0; j <= steps; j++) {
          var k = j / steps;
          var ang = a0 + side * Math.PI * 2 * k;
          var rr = r * (0.9 + 0.1 * Math.sin(ang * 2.3 + s) + 0.06 * k);
          pts.push([cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr]);
        }
      }

      var M = Math.max(14, Math.round(len / 26));
      /* 手机上只保留每段的第一个圈，免得上半墙的圈挤在一起 */
      var loops = (LOOPS[s] || []).slice(W < 760 ? 0 : 0, W < 760 ? 1 : 9).sort(function (x, y) { return x - y; });
      var li = 0;
      for (var i = 0; i <= M; i++) {
        var u = i / M;
        while (li < loops.length && u >= loops[li]) {
          var lp = loops[li];
          var r = rBase * (0.78 + rand(s * 3.9 + lp * 7.1 + 2.3) * 0.5);
          var side = rand(s * 2.7 + lp * 5.3 + 1.9) > 0.5 ? 1 : -1;
          pushLoop(lp, r, side);
          li++;
        }
        var q = baseAt(u);
        pts.push([q.x, q.y]);
      }
    }
    return catmull(pts);
  }

  function drawLines() {
    if (centers.length < n || !lineMain) return;
    var d = threadPath();
    if (!d) return;
    lineMain.setAttribute("d", d);
    lineGrain.setAttribute("d", d);
  }

  function measure() {
    var rr = room.getBoundingClientRect();
    if (!rr.width || !rr.height) return;
    W = Math.round(rr.width); H = Math.round(rr.height);
    svg.setAttribute("width", W);
    svg.setAttribute("height", H);
    var disp = linesG.parentNode.querySelector("#kwPencil feDisplacementMap");
    if (disp) disp.setAttribute("scale", W < 760 ? 0.9 : 1.5);
    centers = items.map(function (el) {
      var r = el.getBoundingClientRect();
      return {
        x: r.left - rr.left + r.width / 2,
        y: r.top - rr.top + r.height / 2,
        hw: r.width / 2,
        hh: r.height / 2
      };
    });
    drawLines();
  }

  /* 重组时：纸片在 CSS 过渡里移动，隔帧重新量位置并重画线迹 */
  function trackMove(ms) {
    var start = performance.now(), f = 0;
    function step(now) {
      if (!active) return;
      if (++f % 2 === 0) measure();
      if (now - start < ms) window.requestAnimationFrame(step);
      else measure();
    }
    window.requestAnimationFrame(step);
  }

  /* ---------------- 光照 ---------------- */
  function applyLight() {
    var xs = lx.toFixed(1) + "px", ys = ly.toFixed(1) + "px";
    shade.style.setProperty("--lx", xs);
    shade.style.setProperty("--ly", ys);
    beam.style.setProperty("--lx", xs);
    beam.style.setProperty("--ly", ys);
  }

  function kick() {
    if (raf) return;
    raf = window.requestAnimationFrame(tick);
  }

  function tick() {
    raf = 0;
    if (!active) return;
    var k = touchMode ? 0.3 : 0.16;
    lx += (tx - lx) * k;
    ly += (ty - ly) * k;
    if (Math.abs(tx - lx) < 0.4 && Math.abs(ty - ly) < 0.4) {
      lx = tx; ly = ty;
      applyLight();
      checkSeen();
      return;
    }
    applyLight();
    if (++frames % 3 === 0) checkSeen();
    raf = window.requestAnimationFrame(tick);
  }

  function setLight(x, y, immediate) {
    tx = Math.max(0, Math.min(W, x));
    ty = Math.max(0, Math.min(H, y));
    if (immediate || reduce || preview) {
      lx = tx; ly = ty;
      applyLight();
      checkSeen();
    } else {
      kick();
    }
  }

  function wake() {
    if (!idle) return;
    idle = false;
    kw.classList.add("is-awake");
  }

  /* ---------------- 照亮过哪些词 ---------------- */
  function checkSeen() {
    if (!active || finalDone || centers.length < n) return;
    for (var i = 0; i < n; i++) {
      if (seen[i]) continue;
      var c = centers[i];
      var dx = (lx - c.x) / (c.hw + 30);
      var dy = (ly - c.y) / (c.hh + 30);
      if (dx * dx + dy * dy <= 1) {
        seen[i] = true;
        seenCount++;
        items[i].classList.add("is-seen");
        if (seenCount === n) later(finalize, 820);
      }
    }
  }

  function finalize() {
    if (finalDone || !active) return;
    finalDone = true;
    kw.classList.add("is-awake", "is-final");
    idle = false;
    if (reduce || preview) { measure(); return; }
    trackMove(2050);
    later(measure, 2200);
  }

  /* ---------------- 点击聚焦（不加释义，只让当前词更明确地被照明） ---------------- */
  function clearSel() {
    if (sel === null) return;
    items[sel].classList.remove("is-sel");
    items[sel].setAttribute("aria-pressed", "false");
    sel = null;
    kw.classList.remove("has-sel");
  }

  function select(i) {
    if (sel === i) { clearSel(); return; }
    if (sel !== null) {
      items[sel].classList.remove("is-sel");
      items[sel].setAttribute("aria-pressed", "false");
    }
    sel = i;
    items[i].classList.add("is-sel");
    items[i].setAttribute("aria-pressed", "true");
    kw.classList.add("has-sel", "is-awake");
    idle = false;
    if (!seen[i]) {
      seen[i] = true; seenCount++;
      items[i].classList.add("is-seen");
      if (seenCount === n) later(finalize, 820);
    }
  }

  /* ---------------- 指针 / 触摸 ---------------- */
  function localPos(e) {
    var r = room.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  function onMove(e) {
    if (!active) return;
    touchMode = e.pointerType === "touch";
    var p = localPos(e);
    interacted = true;
    wake();
    setLight(p.x, p.y, false);
  }

  room.addEventListener("pointerdown", function (e) {
    if (!active) return;
    downX = e.clientX; downY = e.clientY; dragging = false;
    onMove(e);
  }, { passive: true });

  room.addEventListener("pointermove", function (e) {
    if (!active) return;
    if (e.buttons || e.pointerType === "touch") {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 12) dragging = true;
    }
    onMove(e);
  }, { passive: true });

  room.addEventListener("pointerup", function () {
    if (dragging) suppressUntil = performance.now() + 380;
  }, { passive: true });

  room.addEventListener("pointercancel", function () {
    suppressUntil = performance.now() + 380;
  }, { passive: true });

  room.addEventListener("pointerleave", function (e) {
    if (e.pointerType !== "touch") touchMode = false;
  }, { passive: true });

  items.forEach(function (item, i) {
    item.setAttribute("aria-pressed", "false");
    item.addEventListener("click", function (e) {
      e.stopPropagation();
      if (performance.now() < suppressUntil) return;
      if (!active) return;
      wake();
      select(i);
    });
  });

  room.addEventListener("click", function (e) {
    if (performance.now() < suppressUntil) return;
    if (!e.target || !e.target.closest || !e.target.closest(".kwh__item")) clearSel();
  });

  /* Esc：先收掉当前聚焦，再让外层关展厅 */
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && active && sel !== null) {
      e.stopPropagation();
      e.preventDefault();
      clearSel();
    }
  }, true);

  window.addEventListener("resize", function () {
    if (!active) return;
    measure();
    if (pinnedPct) {
      lx = tx = W * pinnedPct.x / 100;
      ly = ty = H * pinnedPct.y / 100;
      applyLight();
    } else if (!interacted && centers.length) {
      var c = centers[0];
      setLight(c.x, c.y, true);
    }
  });

  /* ---------------- 进厅 / 离厅 ---------------- */
  function reset() {
    clearTimers();
    if (raf) { window.cancelAnimationFrame(raf); raf = 0; }
    finalDone = false; idle = true; interacted = false; touchMode = false; pinnedPct = null;
    seen = {}; seenCount = 0;
    sel = null;
    items.forEach(function (el) {
      el.classList.remove("is-sel", "is-seen");
      el.setAttribute("aria-pressed", "false");
    });
    kw.classList.remove("is-in", "is-awake", "is-final", "has-sel", "is-hint-dim");
  }

  function enter() {
    reset();
    active = true;
    window.requestAnimationFrame(function () {
      measure();
      var main = centers[0] || { x: W * 0.48, y: H * 0.4 };
      lx = tx = main.x; ly = ty = main.y;
      applyLight();

      /* 开发参数：指定光斑位置 / 直接终态 */
      var lit = params.get("kwlit");
      if (lit) {
        var xy = lit.split(",");
        var px = parseFloat(xy[0]), py = parseFloat(xy[1]);
        if (isFinite(px) && isFinite(py)) {
          pinnedPct = { x: px, y: py };
          interacted = true;
          lx = tx = W * px / 100; ly = ty = H * py / 100;
          applyLight();
        }
      }
      if (lit || params.has("kwfinal")) { idle = false; kw.classList.add("is-awake"); }

      kw.classList.add("is-in");

      if (params.has("kwfinal")) {
        items.forEach(function (el, i) { seen[i] = true; el.classList.add("is-seen"); });
        seenCount = n;
        finalDone = true;
        kw.classList.add("is-final");
        later(measure, 60);
      }

      later(measure, 1500);
      later(measure, 2450);
      later(function () { if (active && idle) kw.classList.add("is-hint-dim"); }, 7600);
    });
  }

  function leave() {
    active = false;
    reset();
  }

  window.addEventListener("hall:open", function (e) {
    if (e.detail && e.detail.id === "keywords") enter();
  });
  window.addEventListener("hall:close", function (e) {
    if (e.detail && e.detail.id === "keywords") leave();
  });

  /* 返回桌面 */
  Array.prototype.forEach.call(kw.querySelectorAll("[data-back]"), function (btn) {
    btn.addEventListener("click", function () {
      if (window.__room && window.__room.closeHall) window.__room.closeHall();
    });
  });

  /* 终态后的「下一板块」：切到 03 年度之最 */
  var nextBtn = kw.querySelector("[data-next]");
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      var entry = document.querySelector('.entry[data-hall="best"]');
      if (entry && window.__room && window.__room.openHall) window.__room.openHall(entry);
    });
  }

  buildLines();
})();
