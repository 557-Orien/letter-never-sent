/* ============================================================
   books.js — 05｜书籍 · 书墙（桌面）/ 纸垫 + 书堆（手机）
   · A 面（桌面端 > 900px）：灰石墙上手撕奶油纸搁板上的 11 本书，封面朝外；点任意一本可翻开
   · A 面（手机竖屏 / 平板竖屏 ≤ 900px）：灰石面上一张大纸垫，上面随意摞着 11 本书
     （书脊印书名，封面用漫画颗粒版 assets/img/books/comic/*.webp，平面拼贴质感）；点书堆抽出一本
   · 翻开：抽出的《鳄鱼手记》飞到眼前 → 封面绕书脊翻开 → 竖屏单页阅读
   · 内页：六则问答按原话收录，一页一个问题（共 6 页）；每页问答下附一段手记，杂志排版（文字为主、封面为辅）
   · 点右侧翻页；末页再点一下合上飞回原处，随后出现「下一板块 · 电影 · 放映厅」
   · 开发参数：?preview&hall=books&books=top|cover|p1|p2|p3|p4|p5|p6|done
   ============================================================ */
(function () {
  "use strict";

  var root = document.getElementById("books");
  if (!root) return;

  var scrollEl = document.getElementById("booksScroll");
  var stage = document.getElementById("bwStage");
  var rowsEl = document.getElementById("bwRows");
  var pileEl = document.getElementById("bwPile");
  var nextBtn = root.querySelector("[data-next]");
  var backBtn = root.querySelector("[data-back]");

  var reader = document.getElementById("breader");
  var rbook = document.getElementById("rbook");
  var rpages = document.getElementById("rpages");
  var rNext = document.getElementById("rNext");
  var rPrev = document.getElementById("rPrev");
  var rHint = document.getElementById("rHint");
  var rDots = document.getElementById("rDots");
  var rClose = document.getElementById("readerX");
  var pageEls = reader ? Array.prototype.slice.call(reader.querySelectorAll(".rpage")) : [];
  var PAGE_N = pageEls.length;

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params;
  try { params = new URLSearchParams(window.location.search); }
  catch (e) { params = { has: function () { return false; }, get: function () { return null; } }; }
  var still = params.has("preview");

  /* 每本封面的实际宽高比（assets/img/books/*.webp 统一压到 900 宽） */
  var AR = {
    b01: "900 / 1295", b02: "900 / 1167", b03: "900 / 1255",
    b04: "900 / 1279", b05: "900 / 1243", b06: "900 / 1299",
    b07: "900 / 1253", b08: "900 / 1282", b09: "900 / 1177",
    b10: "900 / 1267", b11: "900 / 1099"
  };
  var TITLES = {
    b01: "孽子", b02: "被讨厌的勇气", b03: "窄门", b04: "乡土中国",
    b05: "鳄鱼手记", b06: "女儿红", b07: "雨季不再来", b08: "悉达多",
    b09: "霍乱时期的爱情", b10: "房思琪的初恋乐园", b11: "蒙马特遗书"
  };

  /* ---------------- 桌面端：书墙 ---------------- */
  function b(id, w, rot, gap, ry, extra) {
    var o = { id: id, w: w, rot: rot, gap: gap || 0, ry: ry || 0 };
    if (extra) { for (var k in extra) o[k] = extra[k]; }
    return o;
  }

  /* 桌面 1440×880：三层浅橡木搁板（上 4 本 + 黄铜书挡 / 中 4 本 / 下 横叠三本 + 3 本） */
  var ROWS_D = [
    { pad: 60, items: [
      b("b05", 164, -1.1, 0, -7, { ribbon: 1, rx: 1.6, z: 2 }),
      b("b06", 152, 0.6, 44, 3, { z: 1 }),
      b("b02", 164, -0.5, 42, -3, { z: 2 }),
      b("b10", 162, 0.9, 42, 4, { z: 1 }),
      { prop: "bookend", gap: 16 }
    ]},
    { pad: 60, items: [
      b("b01", 159, 0.7, 0, -5, { z: 1 }),
      b("b03", 150, -0.7, 46, 3, { z: 2 }),
      b("b09", 166, 0.4, 40, -2, { z: 1 }),
      b("b07", 150, -0.5, 40, 3, { z: 2 })
    ]},
    { pad: 60, items: [
      { prop: "stack", gap: 0 },
      b("b08", 160, -0.5, 0, -3, { z: 1 }),
      b("b04", 160, 0.7, 42, 2, { z: 2 }),
      b("b11", 158, -0.9, 40, -4, { z: 1 })
    ]}
  ];

  /* ---------------- 窄屏（手机竖屏）：一堆书 ---------------- */
  /* 每本书：id、书名 t、作者 au、书脊宽 W、厚 T、封面纵深 D、
     错位 dx、倾角 rot、斜退方向 k（正：往后向右退；负：往后向左退）、
     俯视压缩 ky（越大越像从上往下看）、
     光影：tb 封面明度 / gl 封面受光 / gs 封面暗部 / ga 光的角度 /
           hl 书脊高光 / hlx 高光位置 / shl,shr 书脊左右暗部 / sha 投影浓度 / sb2 书页明度 */
  function pk(id, t, au, W, T, D, dx, rot, k, ky, L, C) {
    return {
      id: id, t: t, au: au, W: W, T: T, D: D, dx: dx, rot: rot, k: k, ky: ky,
      tb: L[0], gl: L[1], gs: L[2], ga: L[3], hl: L[4], hlx: L[5], shl: L[6], shr: L[7], sha: L[8], sb2: L[9],
      c1: C[0], c2: C[1], ink: C[2], acc: C[3]
    };
  }

  /* 自下而上 11 本：越靠下越暗、被上层压住；越靠上越亮、受光越足 */
  var PILE_M = [
    pk("b04", "乡土中国", "费孝通", 218, 34, 152, 4, -5.2, 0.28, 0.60,
      [0.68, 0.06, 0.54, 96, 0.04, 20, 0.46, 0.34, 0.72, 0.74], ["#bb9e76", "#9a7c55", "#fbf3e1", "#b33826"]),
    pk("b09", "霍乱时期的爱情", "马尔克斯", 230, 36, 150, -20, 6.8, -0.26, 0.48,
      [0.86, 0.20, 0.44, 134, 0.10, 68, 0.16, 0.58, 0.64, 0.80], ["#7f2329", "#5f161e", "#f1d7a4", "#d8b46e"]),
    pk("b07", "雨季不再来", "三毛", 210, 32, 148, 26, -7.2, 0.18, 0.66,
      [0.72, 0.36, 0.46, 104, 0.22, 26, 0.46, 0.24, 0.66, 0.78], ["#407c46", "#2e5c35", "#f7efd9", "#e8c56b"]),
    pk("b01", "孽子", "白先勇", 222, 30, 154, -30, 5.6, -0.32, 0.54,
      [1.00, 0.18, 0.42, 142, 0.12, 62, 0.12, 0.54, 0.58, 0.88], ["#c2b2d6", "#9f8bb8", "#2b2033", "#6f5b8e"]),
    pk("b10", "房思琪的初恋乐园", "林奕含", 240, 34, 146, 8, -3.6, 0.34, 0.44,
      [0.78, 0.12, 0.52, 102, 0.10, 30, 0.46, 0.30, 0.64, 0.80], ["#1f2e50", "#131c33", "#f4cdd2", "#f2b8c0"]),
    pk("b08", "悉达多", "赫尔曼·黑塞", 216, 32, 152, -32, -7.4, -0.14, 0.62,
      [1.06, 0.48, 0.34, 118, 0.36, 56, 0.12, 0.46, 0.58, 0.92], ["#dccfab", "#bfae84", "#2c2418", "#8a6a3a"]),
    pk("b02", "被讨厌的勇气", "岸见一郎", 226, 34, 146, 30, 6.6, 0.24, 0.52,
      [0.90, 0.22, 0.42, 110, 0.20, 26, 0.38, 0.34, 0.56, 0.88], ["#2f7098", "#225577", "#f3f8fb", "#9fd0e8"]),
    pk("b03", "窄门", "安德烈·纪德", 210, 30, 150, -18, -6.2, -0.30, 0.56,
      [1.10, 0.28, 0.30, 132, 0.24, 60, 0.14, 0.50, 0.54, 0.94], ["#efe6d5", "#d6c9b0", "#221b15", "#241d17"]),
    pk("b11", "蒙马特遗书", "邱妙津", 216, 32, 148, 22, 4.8, 0.12, 0.64,
      [1.02, 0.46, 0.38, 102, 0.38, 28, 0.40, 0.28, 0.54, 0.90], ["#1d2a54", "#121b3a", "#e3e9f6", "#8ea2d8"]),
    pk("b06", "女儿红", "简媜", 224, 32, 152, -26, -6.6, -0.22, 0.50,
      [1.12, 0.52, 0.26, 126, 0.42, 58, 0.10, 0.52, 0.50, 0.94], ["#d6583f", "#b23e2c", "#fdf1de", "#f6d7a0"]),
    pk("b05", "鳄鱼手记", "邱妙津", 228, 36, 158, 14, 4.2, 0.28, 0.56,
      [1.16, 0.54, 0.30, 108, 0.46, 24, 0.26, 0.44, 0.44, 0.96], ["#26121d", "#160810", "#a9d88e", "#6fa36a"])
  ];

  /* 书桌版：书堆要落在 390×800 舞台的桌面上、且整体留在招牌之下 —— 等比收一点 */
  function scalePile(list, sw, st, sd, sx, sr) {
    return list.map(function (bk) {
      var o = {};
      for (var k in bk) o[k] = bk[k];
      o.W = Math.round(bk.W * sw);
      o.T = Math.round(bk.T * st);
      o.D = Math.round(bk.D * sd);
      o.dx = Math.round(bk.dx * sx);
      o.rot = Math.round(bk.rot * sr * 10) / 10;
      return o;
    });
  }
  var PILE_DESK = scalePile(PILE_M, 0.72, 0.75, 0.68, 0.70, 0.78);

  var active = false;
  var layoutKey = "";
  var timers = [];
  var reading = false;
  var opened = false;
  var flipping = false;
  var finished = false;
  var page = 0;
  var lastSrcEl = null;

  function later(fn, ms) {
    var id = window.setTimeout(fn, reduce ? Math.min(ms, 30) : ms);
    timers.push(id);
    return id;
  }
  function clearTimers() {
    timers.forEach(function (id) { window.clearTimeout(id); });
    timers = [];
  }
  function r1(v) { return Math.round(v * 10) / 10; }
  function r2(v) { return Math.round(v * 100) / 100; }
  function pad2(n) { return (n < 10 ? "0" : "") + n; }

  /* ---------------- 书墙（桌面端） ---------------- */
  function wallNarrow() { return window.innerWidth <= 900; }

  function itemHtml(it) {
    if (it.prop === "bookend") {
      return '<span class="bw__prop bw__bookend" style="margin-left:' + it.gap + 'px" aria-hidden="true"></span>';
    }
    if (it.prop === "stack") {
      return '<span class="bw__prop bw__stack" aria-hidden="true"><i></i><i></i><i></i></span>';
    }
    return '<button class="bw__bk" type="button" aria-label="翻开阅读手账 · 书墙上的《' + (TITLES[it.id] || "书") + '》"' +
      ' style="--w:' + it.w + 'px;--r:' + it.rot + 'deg;--g:' + it.gap +
      'px;--ar:' + AR[it.id] + ';--ry:' + it.ry + 'deg;--rx:' + (it.rx != null ? it.rx : 1.2) + 'deg;--z:' + (it.z || 1) + '">' +
      '<span class="bw__bk-in">' +
        '<span class="bw__bk-shadow" aria-hidden="true"></span>' +
        '<span class="bw__bk-cover">' +
          '<img src="assets/img/books/' + it.id + '.webp" alt="" draggable="false">' +
          '<i class="bw__bk-spine" aria-hidden="true"></i>' +
          '<i class="bw__bk-edge" aria-hidden="true"></i>' +
          '<i class="bw__bk-sheen" aria-hidden="true"></i>' +
        '</span>' +
        (it.ribbon ? '<i class="bw__ribbon" aria-hidden="true"></i>' : '') +
      '</span>' +
    '</button>';
  }

  function rowHtml(items, pad, top, h) {
    return '<div class="bw__row" style="top:' + top + 'px;height:' + h + 'px;--pad:' + pad + 'px">' +
      '<div class="bw__items">' + items.map(itemHtml).join('') + '</div>' +
      '<i class="bw__plank"></i></div>';
  }

  /* ---------------- 书堆（手机竖屏） ---------------- */
  /* 书脊上的字号：让「书名 + 作者」刚好排进这一本的书脊里 */
  function spineFs(bk) {
    var inner = bk.W - 26;
    var titleW = bk.t.length * 1.06;
    var authorW = bk.au.length * 0.5 * 1.08;
    var fit = Math.floor(inner / (titleW + authorW + 0.4));
    return Math.max(13, Math.min(fit, Math.floor(bk.T * 0.78), 28));
  }

  function pileHtml(list) {
    var y = 0;
    var out = ['<div class="pile">'];
    list.forEach(function (bk) {
      var fs = spineFs(bk);
      var sx = r1(bk.rot * 1.3);
      var sy = r1(6 + Math.abs(bk.rot) * 0.7);
      var sb = r1(5 + Math.abs(bk.rot) * 0.5);
      var sd = r2(Math.max(0, (1 - bk.tb) * 0.95));
      var ex = bk.k > 0 ? bk.W + bk.k * bk.D : bk.k * bk.D;
      /* 顶面 / 书页切口的斜投影矩阵（JS 算好写进自定义属性） */
      var mt = 'matrix(1,0,' + r2(-bk.k) + ',' + bk.ky + ',' + r2(bk.k * bk.D) + ',0)';
      var ms = 'matrix(' + r2(-bk.k) + ',' + bk.ky + ',0,1,' + r2(ex) + ',0)';
      out.push(
        '<div class="pbook" role="button" tabindex="0" aria-label="抽出《' + bk.t + '》，翻开阅读手账" style="--W:' + bk.W + 'px;--T:' + bk.T + 'px;--D:' + bk.D + 'px;--y:' + y + 'px;--dx:' + bk.dx +
          'px;--rot:' + bk.rot + 'deg;--k:' + bk.k + ';--ky:' + bk.ky + ';--fs:' + fs +
          'px;--c1:' + bk.c1 + ';--c2:' + bk.c2 + ';--ink:' + bk.ink + ';--acc:' + bk.acc +
          ';--tb:' + bk.tb + ';--sd:' + sd + ';--gl:' + bk.gl + ';--gs:' + bk.gs + ';--ga:' + bk.ga + 'deg;--hl:' + bk.hl +
          ';--hlx:' + bk.hlx + '%;--shl:' + bk.shl + ';--shr:' + bk.shr + ';--sha:' + bk.sha + ';--sb2:' + bk.sb2 +
          ';--sx:' + sx + 'px;--sy:' + sy + 'px;--sb:' + sb + 'px;--cre:' + r1(0.24 + (1 - bk.tb) * 0.5) +
          ';--mt:' + mt + ';--ms:' + ms + '">' +
          '<span class="pbook__side" aria-hidden="true"></span>' +
          '<span class="pbook__top" aria-hidden="true"><img src="assets/img/books/comic/' + bk.id + '.webp" alt="" draggable="false"></span>' +
          '<span class="pbook__spine">' +
            '<i class="pbook__band" aria-hidden="true"></i>' +
            '<span class="pbook__t">' + bk.t + '</span>' +
            '<span class="pbook__a">' + bk.au + '</span>' +
          '</span>' +
        '</div>'
      );
      y += bk.T + r1(2 + (bk.W / 2) * Math.sin(Math.abs(bk.rot) * Math.PI / 180) * 0.58);
    });
    out.push('</div>');
    return out.join('');
  }

  /* ---------------- 按屏宽决定画书墙还是书桌书堆 ---------------- */
  function buildWall(force) {
    if (!rowsEl || !pileEl || !stage) return;
    var mob = wallNarrow();
    var key = mob ? "mob" : "desk";
    if (!force && key === layoutKey) return;
    layoutKey = key;

    if (mob) {
      stage.style.setProperty("--sw", "390px");
      stage.style.setProperty("--sh", "800px");
      rowsEl.innerHTML = "";
      pileEl.innerHTML = pileHtml(PILE_DESK);
      stage.classList.add("is-pile");
    } else {
      stage.style.setProperty("--sw", "1440px");
      stage.style.setProperty("--sh", "880px");
      stage.style.setProperty("--plankH", "20px");
      pileEl.innerHTML = "";
      stage.classList.remove("is-pile");
      var topD = 84;
      var rhD = 250;
      rowsEl.innerHTML = ROWS_D.map(function (row, i) {
        return rowHtml(row.items, row.pad, topD + i * rhD, rhD);
      }).join('');
    }
  }

  /* ---------------- 让整面书墙 / 书桌书堆完整落在视口内（按设计稿等比缩放） ---------------- */
  function fit() {
    if (!stage) return;
    var mob = wallNarrow();
    var sw = mob ? 390 : 1440;
    var sh = mob ? 800 : 880;
    /* 底部给「轻点…」提示留一点余量，不压到桌沿 / 最下一层搁板 */
    var availH = window.innerHeight - (mob ? 48 : 86);
    var s = Math.min(window.innerWidth / sw, availH / sh);
    if (!isFinite(s) || s <= 0) s = 0.8;
    s = Math.max(0.28, Math.min(s, 1.55));
    stage.style.setProperty("--bs", s.toFixed(4));
  }

  /* ---------------- 阅读手账 ---------------- */
  function clearLeaves() {
    if (!rpages) return;
    Array.prototype.slice.call(rpages.querySelectorAll(".rleaf")).forEach(function (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
  }

  function pageClone(i) {
    var c = pageEls[i].cloneNode(true);
    c.classList.add("is-on");
    c.setAttribute("aria-hidden", "true");
    return c;
  }

  function syncUI() {
    if (rDots) {
      Array.prototype.forEach.call(rDots.children, function (d, i) {
        d.classList.toggle("on", i === page);
      });
    }
    var last = page === PAGE_N - 1;
    if (rHint) {
      rHint.textContent = !opened ? "轻点书本 · 翻开"
        : last ? "已读完 · 再点一下合上书本"
        : "轻点右侧 · 翻到下一页";
    }
    if (rNext) rNext.setAttribute("aria-label", !opened ? "翻开书本" : last ? "合上书本" : "翻到下一页");
    if (rPrev) rPrev.setAttribute("aria-label", page === 0 ? "合上书本" : "上一页");
  }

  function setPage(i) {
    page = i;
    pageEls.forEach(function (el, idx) { el.classList.toggle("is-on", idx === i); });
    syncUI();
  }

  function isShown(el) {
    return !!(el && el.getClientRects().length);
  }

  function sourceRect(el) {
    var node = el;
    if (!node || !isShown(node)) {
      node = pileEl && pileEl.querySelector(".pbook:last-child .pbook__spine");
      if (!node || !isShown(node)) node = rowsEl && rowsEl.querySelector(".bw__bk");
    }
    return isShown(node) ? node.getBoundingClientRect() : null;
  }

  function openCover() {
    if (opened || !reading) return;
    opened = true;
    reader.classList.add("is-open");
    syncUI();
  }

  function openReader(srcEl) {
    if (!reader || reading || !active) return;
    clearLeaves();
    reading = true;
    opened = false;
    flipping = false;
    page = 0;
    lastSrcEl = srcEl || null;
    if (scrollEl) scrollEl.scrollTop = 0;

    pageEls.forEach(function (el, i) { el.classList.toggle("is-on", i === 0); });
    rbook.style.transition = "none";
    rbook.style.transform = "none";
    reader.hidden = false;
    reader.classList.remove("is-open", "is-still");
    reader.classList.add("is-on");
    root.classList.add("is-reading");
    syncUI();

    var src = sourceRect(srcEl);
    if (!still && !reduce && src) {
      var dst = rbook.getBoundingClientRect();
      var sc = Math.max(0.16, Math.min(1.15, src.width / dst.width));
      var dx = (src.left + src.width / 2) - (dst.left + dst.width / 2);
      var dy = (src.top + src.height / 2) - (dst.top + dst.height / 2);
      rbook.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + sc.toFixed(3) + ") rotate(-5deg)";
      void rbook.offsetWidth;
      rbook.style.transition = "";
      window.requestAnimationFrame(function () {
        window.requestAnimationFrame(function () {
          rbook.style.transform = "translate(0px,0px) scale(1) rotate(0deg)";
        });
      });
      later(openCover, 360);
    } else {
      rbook.style.transition = "";
      openCover();
    }
    later(function () {
      if (reading && rNext) { try { rNext.focus({ preventScroll: true }); } catch (e) { rNext.focus(); } }
    }, 420);
  }

  /* 翻一页：dir = +1 往后翻 / -1 往回翻（单页，书页绕左侧书脊翻过去） */
  function go(dir) {
    if (!reading || flipping) return;
    if (!opened) { openCover(); return; }
    var target = page + dir;
    if (target > PAGE_N - 1) { closeReader(true); return; }
    if (target < 0) return;
    if (reduce || still) { setPage(target); return; }

    flipping = true;
    var leaf = document.createElement("div");
    leaf.className = "rleaf " + (dir > 0 ? "rleaf--fwd" : "rleaf--back");
    var f = document.createElement("div");
    f.className = "rface rface--f";
    var bk = document.createElement("div");
    bk.className = "rface rface--b";

    if (dir > 0) {
      f.appendChild(pageClone(page));
      var blank = document.createElement("div");
      blank.className = "rback";
      blank.textContent = "· " + pad2(page + 1) + " ·";
      bk.appendChild(blank);
      /* 底下的书页先换成下一页，被翻起的这一张盖住它 */
      pageEls.forEach(function (el, i) { el.classList.toggle("is-on", i === target); });
    } else {
      f.appendChild(pageClone(target));
      bk.appendChild(pageClone(page));
    }
    leaf.appendChild(f);
    leaf.appendChild(bk);
    rpages.appendChild(leaf);

    var done = false;
    var finish = function () {
      if (done) return;
      done = true;
      if (leaf.parentNode) leaf.parentNode.removeChild(leaf);
      flipping = false;
      setPage(target);
    };
    leaf.addEventListener("animationend", finish);
    later(finish, 800);
  }

  function closeReader(done) {
    if (!reading) return;
    reading = false;
    opened = false;
    flipping = false;
    clearLeaves();
    reader.classList.remove("is-open");
    root.classList.remove("is-reading");
    if (done) finished = true;

    var src = sourceRect(lastSrcEl);
    var finishClose = function () {
      reader.hidden = true;
      reader.classList.remove("is-on", "is-still");
      rbook.style.transition = "none";
      rbook.style.transform = "none";
      void rbook.offsetWidth;
      rbook.style.transition = "";
      setPage(0);
      if (done) {
        root.classList.add("is-end");
        if (nextBtn) nextBtn.hidden = false;
      }
      if (lastSrcEl && lastSrcEl.tagName === "BUTTON" && isShown(lastSrcEl)) {
        try { lastSrcEl.focus({ preventScroll: true }); } catch (e) {}
      }
      lastSrcEl = null;
    };

    if (reduce) { finishClose(); return; }

    var run = function () {
      var r = rbook.getBoundingClientRect();
      if (src && r.width) {
        var sc = Math.max(0.16, Math.min(1, src.width / r.width));
        var dx = (src.left + src.width / 2) - (r.left + r.width / 2);
        var dy = (src.top + src.height / 2) - (r.top + r.height / 2);
        rbook.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + sc.toFixed(3) + ") rotate(-4deg)";
      } else {
        rbook.style.transform = "scale(0.55)";
      }
      reader.classList.remove("is-on");
      later(finishClose, 560);
    };
    /* 末页合上：先让封面合拢，再飞回书堆 */
    if (done) later(run, 230);
    else run();
  }

  function previewReader(kind) {
    if (!reader) return;
    clearLeaves();
    var m = /^p([1-6])$/.exec(kind || "");
    var idx = m ? Math.min(PAGE_N - 1, Math.max(0, parseInt(m[1], 10) - 1)) : 0;
    reading = true;
    opened = kind !== "cover";
    flipping = false;
    page = idx;
    reader.hidden = false;
    reader.classList.add("is-on", "is-still");
    reader.classList.toggle("is-open", opened);
    root.classList.add("is-reading");
    pageEls.forEach(function (el, i) { el.classList.toggle("is-on", i === idx); });
    rbook.style.transition = "none";
    rbook.style.transform = "none";
    syncUI();
  }

  /* ---------------- 进入 / 离开 ---------------- */
  function reset() {
    clearTimers();
    reading = false;
    opened = false;
    flipping = false;
    finished = false;
    page = 0;
    lastSrcEl = null;
    root.classList.remove("is-in", "is-anim", "is-end", "is-reading");
    if (nextBtn) nextBtn.hidden = true;
    if (scrollEl) scrollEl.scrollTop = 0;
    clearLeaves();
    if (reader) {
      reader.hidden = true;
      reader.classList.remove("is-on", "is-open", "is-still");
    }
    if (rbook) {
      rbook.style.transition = "none";
      rbook.style.transform = "none";
      void rbook.offsetWidth;
      rbook.style.transition = "";
    }
    pageEls.forEach(function (el, i) { el.classList.toggle("is-on", i === 0); });
    syncUI();
  }

  function previewPos() {
    if (!still || !active) return;
    var key = params.get("books") || "top";
    if (key === "done") {
      root.classList.add("is-end");
      if (nextBtn) nextBtn.hidden = false;
      return;
    }
    if (key === "top" || key === "diary") return;
    if (key === "cover" || /^p[1-6]$/.test(key)) previewReader(key);
  }

  function enter() {
    reset();
    active = true;
    buildWall(true);
    fit();
    if (scrollEl) scrollEl.scrollTop = 0;
    later(function () {
      if (!active) return;
      root.classList.add("is-in");
    }, 60);
    if (still) {
      later(previewPos, 120);
      later(previewPos, 700);
    }
  }

  function leave() {
    active = false;
    reset();
  }

  /* ---------------- 事件 ---------------- */
  if (backBtn) {
    backBtn.addEventListener("click", function () {
      if (reading) { closeReader(false); return; }
      if (window.__room && window.__room.closeHall) window.__room.closeHall();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      var entry = document.querySelector('.entry[data-hall="films"]');
      if (entry && window.__room && window.__room.openHall) window.__room.openHall(entry);
    });
  }

  /* 点书堆：抽出最上面那本（或点到的那本） */
  if (pileEl) {
    pileEl.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest(".pbook") : null;
      if (!t) return;
      var sp = t.querySelector(".pbook__spine");
      openReader(sp || t);
    });
    pileEl.addEventListener("keydown", function (e) {
      if (e.key !== "Enter" && e.key !== " " && e.key !== "Spacebar") return;
      var t = e.target && e.target.closest ? e.target.closest(".pbook") : null;
      if (!t) return;
      e.preventDefault();
      openReader(t.querySelector(".pbook__spine") || t);
    });
  }
  /* 点书墙任意一本 */
  if (rowsEl) {
    rowsEl.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest(".bw__bk") : null;
      if (t) openReader(t);
    });
  }

  if (rNext) {
    rNext.addEventListener("click", function () {
      if (!reading) return;
      if (!opened) openCover();
      else go(1);
    });
  }
  if (rPrev) {
    rPrev.addEventListener("click", function () {
      if (!reading || flipping) return;
      if (!opened) { openCover(); return; }
      if (page === 0 && !opened) return;
      if (page === 0) { closeReader(false); return; }
      go(-1);
    });
  }
  if (rClose) {
    rClose.addEventListener("click", function () { closeReader(false); });
  }

  /* 捕获阶段拦下键盘：正在看书时 Esc 只合上书本，不让它冒泡到大厅的「Esc 退出展厅」 */
  window.addEventListener("keydown", function (e) {
    if (!active || !reading) return;
    var k = e.key;
    if (k === "Escape" || k === "Esc") {
      e.preventDefault();
      e.stopPropagation();
      closeReader(false);
    } else if (k === "ArrowRight" || k === " " || k === "Spacebar" || k === "PageDown") {
      e.preventDefault();
      e.stopPropagation();
      if (!opened) openCover(); else go(1);
    } else if (k === "ArrowLeft" || k === "PageUp") {
      e.preventDefault();
      e.stopPropagation();
      if (opened) {
        if (page === 0) closeReader(false); else go(-1);
      }
    }
  }, true);

  var rz = 0;
  function onResize() {
    if (!active) return;
    window.clearTimeout(rz);
    rz = window.setTimeout(function () {
      if (!active) return;
      buildWall(false);
      fit();
      if (reading) { if (rbook) rbook.style.transform = ""; }
    }, 80);
  }
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", function () {
    if (active) window.setTimeout(function () { buildWall(false); fit(); }, 220);
  });

  window.addEventListener("hall:open", function (e) {
    if (e.detail && e.detail.id === "books") enter();
  });
  window.addEventListener("hall:close", function (e) {
    if (e.detail && e.detail.id === "books") leave();
  });

  /* 预览初始态：未进入书厅也先把页面状态摆好，避免截图空白 */
  syncUI();
})();
