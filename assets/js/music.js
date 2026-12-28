/* ============================================================
   music.js — 04｜音乐厅 · 唱片墙
   · A 面：28 张真实专辑封面组成的整面唱片墙（纯静态陈列，不做点击交互）
   · 向下滚动自然进入 B 面：白色硫酸纸独立杂志；其中三张封面（王菲 / 陈绮贞 / 张悬）轻点可翻开曲目单
   · 配乐：进入时「吉他手」（唱片墙 + 年度最喜欢的歌手）；随滚动所在区段切歌——
       循环最多 → 鸟翼　· 年度最喜欢的专辑 → 王菲　· 宝藏乐队 → 黑裙子
       最喜欢的前奏 → 嫉妒　· 一个人听 → 绿日　· 如果今年是一张专辑（07）→ 喜欢（注脚延续）
     所有切换都由 audio.js 做 2 秒淡入淡出，不再有「唱片机」声音开关
   · 开发参数：?preview&hall=music&music=top|mag|singers|birds|album|bands|envy|night|dear|end
   ============================================================ */
(function () {
  "use strict";

  var root = document.getElementById("music");
  if (!root) return;

  var scrollEl = document.getElementById("musicScroll");
  var wall = document.getElementById("mw");
  var stage = document.getElementById("mwStage");
  var rowsEl = document.getElementById("mwRows");
  var nextBtn = root.querySelector("[data-next]");
  var backBtn = root.querySelector("[data-back]");
  var rvEls = Array.prototype.slice.call(root.querySelectorAll("[data-rv]"));

  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params;
  try { params = new URLSearchParams(window.location.search); }
  catch (e) { params = { has: function () { return false; }, get: function () { return null; } }; }
  var still = params.has("preview");

  /* ---------------- 唱片墙数据：[封面, 宽度, 旋转, 离板高度, 黑胶探出] ---------------- */
  function r(id, w, rot, lift, out) { return [id, w, rot, lift || 0, out || 0]; }

  var ROWS_D = [
    { pad: 46, items: [
      r("c12", 120, -1.4, 2), r("c05", 176, 0.8, 0), r("c03", 158, -0.6, 4), r("c01", 168, 1.2, 0),
      r("c25", 126, -0.8, 2), r("c19", 154, 1.6, 3, 1), r("c13", 136, -1.2, 0)
    ]},
    { pad: 42, items: [
      r("c14", 160, -1.2, 0), r("c07", 156, 0.8, 3), r("c15", 134, -0.6, 0, 1), r("c22", 176, 1.0, 1),
      r("c08", 110, -1.8, 4), r("c10", 152, 1.2, 0), r("c04", 168, -0.8, 2)
    ]},
    { pad: 50, items: [
      r("c02", 160, 1.0, 2), r("c17", 132, -1.6, 0), r("c09", 156, 0.8, 0, 1), r("c16", 146, -0.8, 3),
      r("wf-stranger", 124, 1.4, 0), r("c11", 152, -1.0, 4), r("c21", 160, 0.8, 0)
    ]},
    { pad: 40, items: [
      r("c06", 140, -1.0, 0), r("c20", 156, 0.8, 3), r("c23", 144, -0.6, 0), r("wf1997", 182, 1.0, 0, 1),
      r("c24", 168, -1.2, 2), r("carpenters", 150, 0.8, 0), r("c18", 166, -0.8, 3)
    ]}
  ];

  var ROWS_M = [
    [r("c05", 88, -1.5, 1), r("c03", 78, 0.8, 0), r("c01", 90, -0.6, 2), r("c19", 74, 1.2, 0)],
    [r("c14", 80, 1.0, 0), r("c15", 70, -1.2, 2), r("c22", 88, 0.6, 0), r("c10", 76, -0.8, 1)],
    [r("c02", 80, -0.8, 1), r("c17", 68, 1.4, 0), r("c09", 80, -0.6, 0), r("c16", 70, 1.0, 2)],
    [r("c07", 74, 1.0, 0), r("c20", 76, -0.8, 2), r("c21", 80, 0.8, 0), r("wf1997", 94, -0.8, 1)],
    [r("c06", 72, -1.0, 1), r("c23", 68, 1.2, 0), r("c24", 86, -0.6, 2), r("c18", 82, 0.8, 0)],
    [r("carpenters", 76, 0.8, 0), r("c12", 70, -1.2, 2), r("c25", 68, 1.0, 0), r("wf-stranger", 72, -0.8, 1)],
    [r("c04", 88, -1.0, 1), r("c08", 66, 1.4, 0), r("c11", 74, -0.8, 2), r("c13", 80, 0.8, 0)]
  ];

  /* ---------------- 三张可以在 B 面轻点翻开曲目单的封面（封面、歌手、专辑名与曲目按原样收录） ---------------- */
  var ALBUMS = {
    c05: {
      artist: "张悬", title: "亲爱的…我还不知道", cover: "assets/img/music/c05.webp", label: "#a8492f",
      tracks: ["毕竟", "嫁祸进行式", "喜欢", "亲爱的", "Gonna Stop", "儿歌", "模样", "讨人厌的字", "欲望把眼前的地板铺满", "Outro", "并不"]
    },
    wf1997: {
      artist: "王菲", title: "王菲（97同名专辑）", cover: "assets/img/music/wf1997.webp", label: "#b98a4e",
      tracks: ["麻醉", "你快乐所以我快乐", "闷", "娱乐场", "人间", "我也不想这样", "小题大做", "怀念", "扑火", "云端"]
    },
    c03: {
      artist: "陈绮贞", title: "Groupies 吉他手", cover: "assets/img/music/c03.webp", label: "#3c6c8a",
      tracks: ["我亲爱的偏执狂", "太聪明", "小步舞曲", "1234567", "随便说说", "躺在你的衣柜（Guitar Version）", "A Practice", "吉他手", "黑眼圈", "就算全世界与我为敌", "小尘埃", "不应该", "躺在你的衣柜（Piano Version）"]
    }
  };

  var active = false;
  var layoutKey = "";
  var endShown = false;
  var timers = [];

  function later(fn, ms) {
    var id = window.setTimeout(fn, reduce ? Math.min(ms, 30) : ms);
    timers.push(id);
    return id;
  }
  function clearTimers() {
    timers.forEach(function (id) { window.clearTimeout(id); });
    timers = [];
  }
  function audio() { return window.__room && window.__room.audio; }

  /* ---------------- 静态唱片墙 ---------------- */
  /* 平板竖屏（<=900）也走竖向重排的唱片墙，避免桌面墙被缩得太小 */
  function wallNarrow() { return window.innerWidth <= 900; }

  function buildWall(force) {
    if (!rowsEl || !stage) return;
    var mob = wallNarrow();
    var key = mob ? "mob" : "desk";
    if (!force && key === layoutKey) return;
    layoutKey = key;

    var sw = mob ? 390 : 1440;
    var sh = mob ? 812 : 880;
    stage.style.setProperty("--sw", sw + "px");
    stage.style.setProperty("--sh", sh + "px");
    stage.style.setProperty("--plankH", mob ? "9px" : "16px");
    if (wall) wall.setAttribute("data-layout", key);

    var top0 = mob ? 74 : 96;
    var rh = mob ? 104 : 196;
    var out = [];
    if (mob) {
      ROWS_M.forEach(function (items) {
        out.push(rowHtml(items, 14, top0 + out.length * rh, rh));
      });
    } else {
      ROWS_D.forEach(function (row) {
        out.push(rowHtml(row.items, row.pad, top0 + out.length * rh, rh));
      });
    }
    rowsEl.innerHTML = out.join("");
  }

  function rowHtml(items, pad, top, h) {
    var figs = items.map(function (it) {
      var id = it[0], w = it[1], rot = it[2], lift = it[3], peek = it[4];
      var inner = '<span class="mw__disc"></span>' +
        '<span class="cov"><img src="assets/img/music/' + id + '.webp" alt="" draggable="false"></span>';
      var style = '--w:' + w + 'px;--r:' + rot + 'deg;--lift:' + lift + 'px';
      return '<figure class="mw__rec' + (peek ? " mw__rec--out" : "") + '" style="' + style + '">' + inner + '</figure>';
    }).join("");
    return '<div class="mw__row" style="top:' + top + 'px;height:' + h + 'px;--pad:' + pad + 'px">' +
      '<div class="mw__items">' + figs + '</div><i class="mw__plank"></i></div>';
  }

  /* ---------------- 让整面墙完整落在视口内（按设计稿等比缩放） ---------------- */
  function fit() {
    if (!stage) return;
    var mob = wallNarrow();
    var sw = mob ? 390 : 1440;
    var sh = mob ? 812 : 880;
    /* 底部给「向下滚动」提示留出一条纸面，不让它压到最下一排封面 */
    var availH = window.innerHeight - (mob ? 96 : 134);
    var s = Math.min(window.innerWidth / sw, availH / sh);
    if (!isFinite(s) || s <= 0) s = 0.8;
    s = Math.max(0.28, Math.min(s, 1.55));
    stage.style.setProperty("--bs", s.toFixed(4));
  }

  /* ---------------- 滚动：淡入 + 页尾出现「下一板块」 ---------------- */
  function checkReveal(force) {
    if (force) {
      rvEls.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var vh = window.innerHeight;
    rvEls.forEach(function (el) {
      if (el.classList.contains("in")) return;
      var rc = el.getBoundingClientRect();
      if (rc.top < vh - 36) el.classList.add("in");
    });
  }

  function updateEnd() {
    var atEnd = scrollEl.scrollTop + scrollEl.clientHeight >= scrollEl.scrollHeight - 130;
    if (atEnd === endShown) return;
    endShown = atEnd;
    root.classList.toggle("is-end", endShown);
    if (nextBtn) nextBtn.hidden = !endShown;
  }

  /* ---------------- 配乐随区段切换（滚动时判断当前读到 B 面哪一篇） ---------------- */
  var TRACKS_BY_PANEL = [
    { el: "mz-e1", key: "guitar" },   /* 年度最喜欢的歌手 → 吉他手(1) */
    { el: "mz-e2", key: "birds" },    /* 年度循环次数最多的歌曲 → 鸟翼 */
    { el: "mz-e3", key: "wangfei" },  /* 年度最喜欢的专辑 → 王菲 */
    { el: "mz-e4", key: "skirt" },    /* 年度意外发现的宝藏乐队 → 黑裙子 */
    { el: "mz-e5", key: "envy" },     /* 年度最喜欢的前奏 → 嫉妒 */
    { el: "mz-e6", key: "greenday" }, /* 年度最适合一个人听的歌 → 绿日 */
    { el: "mz-e7", key: "love" }      /* 如果今年是一张专辑 → 喜欢（注脚延续这首） */
  ];
  var trackNow = "";

  function updateTrack() {
    if (!active || !scrollEl) return;
    var line = (window.innerHeight || 800) * 0.42;
    var key = "guitar";               /* A 面唱片墙 / 刊头 → 吉他手(1) */
    for (var i = 0; i < TRACKS_BY_PANEL.length; i++) {
      var el = document.getElementById(TRACKS_BY_PANEL[i].el);
      if (el && el.getBoundingClientRect().top <= line) key = TRACKS_BY_PANEL[i].key;
    }
    if (key === trackNow) return;
    trackNow = key;
    var a = audio();
    if (a && a.setTrack) {
      try { a.setTrack(key); } catch (e) {}
    }
  }

  function onScroll() {
    if (!active) return;
    checkReveal(false);
    updateEnd();
    updateTrack();
  }

  var ticking = false;
  if (scrollEl) {
    scrollEl.addEventListener("scroll", function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(function () {
        ticking = false;
        onScroll();
      });
    }, { passive: true });
  }

  /* ---------------- 唱片曲目单：点三张唱片，把唱片从封套里抽出来看曲目 ---------------- */
  var trkEl = document.getElementById("trk");
  var trkCard = document.getElementById("trkCard");
  var trkCov = document.getElementById("trkCov");
  var trkArtist = document.getElementById("trkArtist");
  var trkTitle = document.getElementById("trkTitle");
  var trkCount = document.getElementById("trkCount");
  var trkList = document.getElementById("trkList");
  var trkOpen = false;
  var trkFrom = null;
  var trkTimer = 0;

  function fillAlbum(a) {
    trkCov.src = a.cover;
    trkCov.alt = a.artist + "《" + a.title + "》专辑封面";
    trkArtist.textContent = a.artist;
    trkTitle.textContent = "《" + a.title + "》";
    trkCount.innerHTML = "<span>共 " + a.tracks.length + " 首</span><i>·</i><span>SIDE A</span><i>·</i><span>33⅓ RPM</span>";
    trkList.innerHTML = a.tracks.map(function (t, i) {
      return '<li><span class="trk__n" aria-hidden="true">' + (i < 9 ? "0" : "") + (i + 1) +
        '</span><span class="trk__t">' + t + '</span></li>';
    }).join("");
    trkEl.style.setProperty("--trk-label", a.label || "#a8492f");
  }

  function openAlbum(id, from) {
    var a = ALBUMS[id];
    if (!a || !trkEl || !active) return;
    window.clearTimeout(trkTimer);
    trkFrom = from || document.activeElement;
    fillAlbum(a);
    trkEl.hidden = false;
    trkEl.setAttribute("data-album", id);
    void trkEl.offsetWidth; /* 先把隐藏态落盘，再加 is-open 才会走出抽出动画 */
    trkEl.classList.add("is-open");
    trkOpen = true;
    if (trkCard) {
      try { trkCard.focus({ preventScroll: true }); } catch (e) { trkCard.focus(); }
    }
  }

  function shutAlbum() {
    trkOpen = false;
    trkFrom = null;
    window.clearTimeout(trkTimer);
    if (trkEl) {
      trkEl.classList.remove("is-open");
      trkEl.hidden = true;
    }
  }

  function closeAlbum(restore) {
    if (!trkEl || trkEl.hidden) return;
    trkOpen = false;
    trkEl.classList.remove("is-open");
    window.clearTimeout(trkTimer);
    trkTimer = window.setTimeout(function () {
      if (!trkOpen) trkEl.hidden = true;
    }, reduce ? 0 : 560);
    var back = trkFrom;
    trkFrom = null;
    if (restore && back && back.focus) {
      try { back.focus({ preventScroll: true }); } catch (e) {}
    }
  }

  /* ---------------- 进入 / 离开 ---------------- */
  function reset() {
    clearTimers();
    endShown = false;
    trackNow = "";
    root.classList.remove("is-in", "is-anim", "is-end");
    if (nextBtn) nextBtn.hidden = true;
    rvEls.forEach(function (el) { el.classList.remove("in"); });
    if (scrollEl) scrollEl.scrollTop = 0;
    shutAlbum();
  }

  function previewPos() {
    if (!still || !active) return;
    checkReveal(true);
    var key = params.get("music");
    if (!key || key === "top") return;
    if (key === "end") {
      scrollEl.scrollTop = scrollEl.scrollHeight;
      endShown = true;
      root.classList.add("is-end");
      if (nextBtn) nextBtn.hidden = false;
      updateTrack();
      return;
    }
    var map = {
      mag: ".mz", singers: "#mz-e1", birds: "#mz-e2", album: "#mz-e3",
      bands: "#mz-e4", envy: "#mz-e5", night: "#mz-e6", dear: "#mz-e7"
    };
    var el = root.querySelector(map[key] || "");
    if (!el) return;
    var base = scrollEl.getBoundingClientRect().top;
    var top = el.getBoundingClientRect().top - base + scrollEl.scrollTop;
    scrollEl.scrollTop = Math.max(0, top - (window.innerWidth <= 760 ? 0 : 6));
    checkReveal(true);
    updateEnd();
    updateTrack();
  }

  function enter() {
    reset();
    active = true;

    /* 进入音乐厅：从「吉他手(1)」开始（app.js 已按板块切换，这里按当前滚动位置再校准一次） */
    var a = audio();
    if (a && a.setTrack) { try { a.setTrack("guitar"); } catch (e) {} }
    trackNow = "guitar";

    buildWall(true);
    fit();
    if (scrollEl) scrollEl.scrollTop = 0;

    var anim = !still && !reduce;
    root.classList.toggle("is-anim", anim);
    if (!anim) checkReveal(true);

    later(function () {
      root.classList.add("is-in");
      checkReveal(false);
      updateEnd();
    }, 60);

    if (still) {
      later(previewPos, 120);
      later(previewPos, 700);
      var tk = params.get("trk");
      if (tk && ALBUMS[tk]) later(function () { openAlbum(tk, null); }, 320);
    }
  }

  function leave() {
    active = false;
    shutAlbum();
    clearTimers();
    endShown = false;
    trackNow = "";
    root.classList.remove("is-in", "is-anim", "is-end");
    if (nextBtn) nextBtn.hidden = true;
    /* 离开展厅后的配乐由 app.js 在下一次 applyHall 时按板块切换 */
  }

  /* ---------------- 事件 ---------------- */
  /* B 面三张封面：轻点翻开对应专辑的曲目单 */
  root.addEventListener("click", function (e) {
    var t = e.target;
    var btn = t && t.closest ? t.closest(".z-cover[data-album]") : null;
    if (btn && root.contains(btn)) openAlbum(btn.getAttribute("data-album"), btn);
  });
  if (trkEl) {
    trkEl.addEventListener("click", function (e) {
      var t = e.target;
      if (t === trkEl || (t && t.closest && t.closest("[data-trk-close]"))) closeAlbum(true);
    });
  }
  /* Esc / Tab 捕获阶段拦下：只收曲目单，不连带关掉音乐厅，也不让焦点跑到被遮住的墙上 */
  window.addEventListener("keydown", function (e) {
    if (!trkOpen) return;
    if (e.key === "Escape" || e.key === "Esc") {
      e.preventDefault();
      e.stopPropagation();
      closeAlbum(true);
    } else if (e.key === "Tab") {
      var x = trkEl && trkEl.querySelector(".trk__x");
      e.preventDefault();
      if (x) x.focus();
    }
  }, true);

  if (backBtn) {
    backBtn.addEventListener("click", function () {
      if (window.__room && window.__room.closeHall) window.__room.closeHall();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      var entry = document.querySelector('.entry[data-hall="books"]');
      if (entry && window.__room && window.__room.openHall) window.__room.openHall(entry);
    });
  }

  var rz = 0;
  function onResize() {
    if (!active) return;
    window.clearTimeout(rz);
    rz = window.setTimeout(function () {
      if (!active) return;
      buildWall(false);
      fit();
      checkReveal(false);
      updateTrack();
      /* 若正在预览滚动位置，保持相对位置 */
    }, 80);
  }
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", function () {
    if (active) window.setTimeout(function () { buildWall(false); fit(); }, 220);
  });

  window.addEventListener("hall:open", function (e) {
    if (e.detail && e.detail.id === "music") enter();
  });
  window.addEventListener("hall:close", function (e) {
    if (e.detail && e.detail.id === "music") leave();
  });
})();
