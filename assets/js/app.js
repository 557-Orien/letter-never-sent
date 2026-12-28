/* ============================================================
   app.js — 信封首页入场、物件交互、展厅转场
   v5：板块之间改为「从右往左的 3D 翻页」——
       当前展厅被拍成一张纸，绕左书脊翻开、掠过镜头，
       新展厅在纸下被逐寸揭开；01 → 02 → … → 08 全部这样衔接
   ============================================================ */
(function () {
  "use strict";

  var HALLS = {
    q20:      { no: "01", title: "年度20问",              theme: "paper"  },
    keywords: { no: "02", title: "年度关键词",             theme: "paper"  },
    best:     { no: "03", title: "年度之最",               theme: "paper"  },
    music:    { no: "04", title: "音乐厅 · 唱片墙",         theme: "dark"   },
    books:    { no: "05", title: "书籍 · 书墙",             theme: "paper"  },
    films:    { no: "06", title: "电影 · 放映厅",           theme: "cinema" },
    journal:  { no: "07", title: "影像志 · 长图日记",        theme: "paper"  },
    letter:   { no: "08", title: "给 2027 的信",            theme: "letter" }
  };
  var HALL_ORDER = ["q20", "keywords", "best", "music", "books", "films", "journal", "letter"];
  /* 有独立展厅 DOM 的板块 → .hall 上的作用域类名 */
  var HALL_CLASS = { q20: "q20", keywords: "kw", best: "best", music: "music", books: "books", films: "films", journal: "journal", letter: "letter" };
  /* 每个板块的配乐（assets/audio/*.mp3）：切换时旧曲 2 秒淡出、新曲 2 秒淡入。
     null = 不换曲，延续当前这一首（不淡出、不重头播放）；"silent" = 不放配乐（当前曲淡出后保持安静）。
     · 首页 / 回到桌面 → 宝贝
     · 年度20问 → 延续首页的宝贝（null：同一首连续播放，不播两次，到年度关键词才切歌）
     · 年度关键词 → 两者
     · 年度之最 → 沿用「两者」（keywords：与关键词同源无缝续放，不淡出不重头）
     · 音乐厅 → 吉他手（进入后由 music.js 按滚动到的区段再切：鸟翼 / 王菲 / 黑裙子 / 嫉妒 / 绿日 / 喜欢）
     · 书籍 → 书籍　· 电影 → 延续书籍（只有点开《爱乐之城》海报才放爱乐之城，见 films.js）
     · 影像志 → 太聪明　· 最后一板块 → 卡农 */
  var HALL_TRACK = {
    q20: null,
    keywords: "keywords",
    best: "keywords",
    music: "guitar",
    books: "books",
    films: null,
    journal: "journal",
    letter: "letter"
  };

  var html = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var params;
  try { params = new URLSearchParams(window.location.search); }
  catch (e) { params = { has: function () { return false; }, get: function () { return null; } }; }
  var previewMode = params.has("preview");

  var entries = Array.prototype.slice.call(document.querySelectorAll(".entry"));
  var hall = document.getElementById("hall");
  var hallNo = document.getElementById("hallNo");
  var hallTitle = document.getElementById("hallTitle");
  var hallBack = document.getElementById("hallBack");
  var hallPlaceholder = document.getElementById("hallPlaceholder");
  var hallNext = document.getElementById("hallNext");
  var q20El = document.getElementById("q20");
  var kwEl = document.getElementById("kw");
  var bestEl = document.getElementById("best");
  var musicEl = document.getElementById("music");
  var booksEl = document.getElementById("books");
  var filmsEl = document.getElementById("films");
  var journalEl = document.getElementById("journal");
  var letterEl = document.getElementById("letter");
  var currentId = null;

  var audio = new window.RoomAudio();
  audio.setTrack("home");      /* 首页配乐：宝贝（首次手势后淡入） */
  var soundOn = true;          // 默认开启声音，不再提供关闭按钮
  var audioUnlocked = false;   // 是否已经拿到可播放的音频上下文
  var currentEntry = null;
  var savedY = 0;
  var busy = false;
  var timers = [];

  /* 开发预览：?preview 直接显示终态（跳过入场动画，便于截图核对） */
  if (previewMode) html.classList.add("still", "is-ready");

  function later(fn, ms) {
    var id = window.setTimeout(fn, reduceMotion ? 0 : ms);
    timers.push(id);
    return id;
  }
  function clearTimers() {
    timers.forEach(function (id) { window.clearTimeout(id); });
    timers = [];
  }

  /* ---------------- 声音：默认开，首次手势解锁 ---------------- */
  function unlockAudio() {
    if (!soundOn) return;
    var first = !audioUnlocked;
    audioUnlocked = true;
    audio.setEnabled(true);
    if (first) {
      /* 若浏览器拦下了第一下播放，在同一手势里再试一次 */
      window.setTimeout(function () { if (audioUnlocked && soundOn) audio.setEnabled(true); }, 60);
    }
  }
  ["pointerdown", "touchstart", "keydown", "mousedown"].forEach(function (evt) {
    window.addEventListener(evt, unlockAudio, { passive: true });
  });
  // 页面切到后台时配乐淡出暂停，切回前台后从原处继续淡入
  document.addEventListener("visibilitychange", function () {
    if (!audioUnlocked || !soundOn) return;
    if (document.hidden) audio.setEnabled(false);
    else audio.setEnabled(true);
  });

  /* ---------------- 长页滚动显现 ---------------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  function revealAll() {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }
  if (previewMode || reduceMotion || !("IntersectionObserver" in window)) {
    revealAll();
  } else {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (item) {
        if (item.isIntersecting) {
          item.target.classList.add("in");
          io.unobserve(item.target);
        }
      });
    }, { root: null, rootMargin: "0px 0px -6% 0px", threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- 入场：信封从纸面浮起 ---------------- */
  if (!previewMode) {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        html.classList.add("is-ready");
      });
    });
  }

  /* ---------------- 悬停纸张声 ---------------- */
  entries.forEach(function (entry) {
    entry.addEventListener("mouseenter", function () {
      if (soundOn && audioUnlocked && !html.classList.contains("is-to-hall")) audio.hover();
    });
  });

  /* ---------------- 展厅状态切换（不带动画，给进入 / 翻页共用） ---------------- */
  function sectionEl(id) {
    if (id === "q20") return q20El;
    if (id === "keywords") return kwEl;
    if (id === "best") return bestEl;
    if (id === "music") return musicEl;
    if (id === "books") return booksEl;
    if (id === "films") return filmsEl;
    if (id === "journal") return journalEl;
    if (id === "letter") return letterEl;
    return null;
  }

  function applyHall(id, info) {
    var known = HALL_CLASS[id] || null;
    hall.setAttribute("data-theme", info.theme);
    html.setAttribute("data-hall-theme", info.theme);
    if (hallNo) hallNo.textContent = info.no;
    if (hallTitle) hallTitle.textContent = info.title;
    hall.classList.toggle("is-q20", known === "q20");
    hall.classList.toggle("is-kw", known === "kw");
    hall.classList.toggle("is-best", known === "best");
    hall.classList.toggle("is-music", known === "music");
    hall.classList.toggle("is-books", known === "books");
    hall.classList.toggle("is-films", known === "films");
    hall.classList.toggle("is-journal", known === "journal");
    hall.classList.toggle("is-letter", known === "letter");
    if (q20El) q20El.hidden = id !== "q20";
    if (kwEl) kwEl.hidden = id !== "keywords";
    if (bestEl) bestEl.hidden = id !== "best";
    if (musicEl) musicEl.hidden = id !== "music";
    if (booksEl) booksEl.hidden = id !== "books";
    if (filmsEl) filmsEl.hidden = id !== "films";
    if (journalEl) journalEl.hidden = id !== "journal";
    if (letterEl) letterEl.hidden = id !== "letter";
    if (hallPlaceholder) {
      hallPlaceholder.hidden = !!known;
      if (hallNext) {
        if (known) {
          hallNext.hidden = true;
          hallNext.removeAttribute("data-go");
        } else {
          var idx = HALL_ORDER.indexOf(id);
          var nextId = HALL_ORDER[idx + 1];
          hallNext.hidden = false;
          if (nextId) {
            hallNext.textContent = "下一板块 · " + HALLS[nextId].title + " →";
            hallNext.setAttribute("data-go", nextId);
          } else {
            hallNext.textContent = "把信折好 · 回到桌面 →";
            hallNext.setAttribute("data-go", "");
          }
        }
      }
    }
    currentId = id;
    /* 配乐随板块切换：指定了曲目就 2 秒交叉淡化过去（null 表示延续上一首） */
    if (HALL_TRACK[id]) audio.setTrack(HALL_TRACK[id]);
    hall.scrollTop = 0;

    /* 回到桌面时把焦点还给最后停留的那件展品 */
    var match = document.querySelector('.entry[data-hall="' + id + '"]');
    if (match) currentEntry = match;
  }

  /* 翻页结束（或无动画直切）后，把焦点交给新展厅的「回到桌面」/ 占位展厅的返回键 */
  function focusHallTarget(id) {
    var target = null;
    var sec = sectionEl(id);
    if (sec) target = sec.querySelector("[data-back]");
    if (!target) target = hallBack;
    if (target) { try { target.focus({ preventScroll: true }); } catch (e) {} }
  }

  /* ============================================================
     翻页转场：当前展厅拍成一张纸 → 绕左书脊从右往左翻走
     ============================================================ */
  function buildTurnLayer(fromId) {
    var src = sectionEl(fromId) || (HALL_CLASS[fromId] ? null : hallPlaceholder);
    if (!src) return null;
    var isKnown = !!HALL_CLASS[fromId];

    var layer = document.createElement("div");
    layer.className = "pt";
    layer.id = "pageTurn";
    layer.setAttribute("aria-hidden", "true");
    try { layer.inert = true; } catch (e) {}

    var dim = document.createElement("div");   dim.className = "pt__dim";
    var cast = document.createElement("div");  cast.className = "pt__cast";
    var leaf = document.createElement("div");  leaf.className = "pt__leaf";
    var bend = document.createElement("div");  bend.className = "pt__bend";
    var shade = document.createElement("div"); shade.className = "pt__shade";
    var front = document.createElement("div");
    front.className = "hall is-open turn__front" + (isKnown ? " is-" + HALL_CLASS[fromId] : "");
    front.setAttribute("data-theme", HALLS[fromId].theme);

    var clone = src.cloneNode(true);
    clone.hidden = false;
    front.appendChild(clone);

    bend.appendChild(front);
    bend.appendChild(shade);
    leaf.appendChild(bend);
    layer.appendChild(dim);
    layer.appendChild(cast);
    layer.appendChild(leaf);

    return { layer: layer, dim: dim, cast: cast, leaf: leaf, bend: bend, front: front, shade: shade };
  }

  function easeTurn(p) {
    /* 稍作时间扭曲的 smoothstep：掀起干脆、中段快、落页前收住 */
    var f = Math.pow(p, 0.78);
    return f * f * (3 - 2 * f);
  }

  function turnTo(id, info) {
    var fromId = currentId;
    var prev = buildTurnLayer(fromId);
    busy = true;
    clearTimers();

    /* 没有可拍的旧展厅（理论上不会发生）：直接切开 */
    if (!prev) {
      window.dispatchEvent(new CustomEvent("hall:close", { detail: { id: fromId, switching: true } }));
      applyHall(id, info);
      hall.classList.add("is-open");
      hall.setAttribute("aria-hidden", "false");
      html.classList.add("is-locked");
      window.dispatchEvent(new CustomEvent("hall:open", { detail: { id: id } }));
      focusHallTarget(id);
      busy = false;
      return;
    }

    /* 取景：桌面与手机按屏宽等比取透视，保证翻页手感一致 */
    var W = window.innerWidth || 1440;
    var H = window.innerHeight || 900;
    var d = Math.max(800, Math.round(W * 2.8));
    var ox = W / 2;
    var thetaExit = Math.atan2(d, ox) * 180 / Math.PI + 1.2; /* 翻口完全移出左缘时的角度 */
    var maxSkew = W <= 760 ? 1.7 : 1.25;
    var dur = W <= 760 ? 1000 : 1180;

    /* 旧页的滚动位置 / 滚动条留白要在换场前记下来 */
    var oldHallTop = hall.scrollTop || 0;
    var oldMusicTop = 0;
    var oldBooksTop = 0;
    var oldFilmsTop = 0;
    var oldJournalTop = 0;
    var oldLetterTop = 0;
    if (fromId === "music" && musicEl) {
      var msOld = musicEl.querySelector("#musicScroll");
      if (msOld) oldMusicTop = msOld.scrollTop || 0;
    }
    if (fromId === "books" && booksEl) {
      var bsOld = booksEl.querySelector("#booksScroll");
      if (bsOld) oldBooksTop = bsOld.scrollTop || 0;
    }
    if (fromId === "films" && filmsEl) {
      var fsOld = filmsEl.querySelector("#filmsScroll");
      if (fsOld) oldFilmsTop = fsOld.scrollTop || 0;
    }
    if (fromId === "journal" && journalEl) {
      var jsOld = journalEl.querySelector("#journalScroll");
      if (jsOld) oldJournalTop = jsOld.scrollTop || 0;
    }
    if (fromId === "letter" && letterEl) {
      var lsOld = letterEl.querySelector("#letterScroll");
      if (lsOld) oldLetterTop = lsOld.scrollTop || 0;
    }
    var sbw = 0;
    if (fromId === "q20") {
      sbw = hall.offsetWidth - hall.clientWidth;
      if (sbw > 0) prev.front.style.paddingRight = sbw + "px";
    }

    /* 新展厅在纸下就位 */
    html.classList.add("is-turning");
    applyHall(id, info);
    document.body.appendChild(prev.layer);

    if (fromId === "q20") prev.front.scrollTop = oldHallTop;
    if (fromId === "music") {
      var msNew = prev.front.querySelector("#musicScroll");
      if (msNew) msNew.scrollTop = oldMusicTop;
    }
    if (fromId === "books") {
      var bsNew = prev.front.querySelector("#booksScroll");
      if (bsNew) bsNew.scrollTop = oldBooksTop;
    }
    if (fromId === "films") {
      var fsNew = prev.front.querySelector("#filmsScroll");
      if (fsNew) fsNew.scrollTop = oldFilmsTop;
    }
    if (fromId === "journal") {
      var jsNew = prev.front.querySelector("#journalScroll");
      if (jsNew) jsNew.scrollTop = oldJournalTop;
    }
    if (fromId === "letter") {
      var lsNew = prev.front.querySelector("#letterScroll");
      if (lsNew) lsNew.scrollTop = oldLetterTop;
    }

    /* 旧厅退场：停音效 / 复位自己的状态（快照已在上面拍好） */
    window.dispatchEvent(new CustomEvent("hall:close", { detail: { id: fromId, switching: true } }));

    /* 新厅进场：铺在纸下，被逐寸揭开 */
    html.classList.add("is-locked");
    hall.classList.add("is-open");
    hall.setAttribute("aria-hidden", "false");
    window.scrollTo(0, savedY);
    window.dispatchEvent(new CustomEvent("hall:open", { detail: { id: id } }));

    /* 翻页声：新厅若是音乐厅（默认静音）则自然没有 */
    var msTotal = dur / 1000;
    try { if (typeof audio.pageTurn === "function") audio.pageTurn(msTotal); } catch (e) {}

    /* 清掉旧按钮上的焦点，避免翻页中空格/回车误触 */
    try { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); } catch (e) {}

    /* 冻结在某一帧（?preview&hall=..&flip=..&at=0.4，仅截图核对用） */
    var holdAt = -1;
    if (previewMode) {
      var atRaw = params.get("at");
      var atVal = parseFloat(atRaw);
      if (atRaw !== null && params.get("flip") === id && isFinite(atVal)) {
        holdAt = Math.max(0, Math.min(1, atVal));
      }
    }

    /* 逐帧把「绕左书脊的 3D 旋转 + 透视 + 手翻扭转」合成一个平面投影矩阵（matrix3d 的齐次形式）。
       不挂 CSS perspective / rotateY：那样浏览器每帧都会按新的投影比例重栅格化整张克隆页，
       改成自算单应矩阵后，整页只是一张缓存的图层在做 2D 重采样，桌面与手机都能稳定 60fps。 */
    var oy = H * 0.45;

    function render(p) {
      var e = easeTurn(p);
      var th = thetaExit * e;
      var rad = th * Math.PI / 180;
      var sin = Math.sin(rad);
      var cos = Math.cos(rad);

      /* 1) 纸面投影：x' = A·x / (1 - pz·x)，y' = (y + B·x) / (1 - pz·x)
            相机在 (ox, oy, d)，书脊在 x = 0；pz 是透视深浅，A 是翻起后的横向压缩 */
      var sk = maxSkew * Math.sin(Math.PI * Math.min(1, p * 1.02)); /* 右上角略先被掀起 */
      var k = Math.tan(sk * Math.PI / 180);
      var pz = sin / d;
      var A = (cos * d - ox * sin) / d;
      var B = k - oy * pz;
      prev.leaf.style.transform =
        "matrix3d(" + A.toFixed(6) + "," + B.toFixed(6) + ",0," + (-pz).toFixed(8) +
        ",0,1,0,0,0,0,1,0,0,0,0,1)";

      /* 3) 纸面光影：书脊压暗、翻口受光 */
      var lift = Math.max(0, sin);
      var shadeIn = Math.min(1, p * 9);
      prev.shade.style.opacity = (shadeIn * Math.min(1, 0.3 + 0.82 * lift)).toFixed(3);

      /* 4) 翻口在屏幕上的投影位置（透视后） */
      var sPersp = d / (d - W * sin);
      var edge = ox + (W * cos - ox) * sPersp;

      /* 5) 纸投在下一页上的移动阴影 */
      if (edge < W + 2) {
        var frac = Math.min(0.92, 0.1 + 0.78 * lift);
        prev.cast.style.transform = "translate3d(" + edge.toFixed(1) + "px,0,0) scaleX(" + frac.toFixed(3) + ")";
        prev.cast.style.opacity = Math.min(1, 0.22 + 0.82 * lift).toFixed(3);
      } else {
        prev.cast.style.opacity = "0";
      }

      /* 6) 纸下的新展厅：起初笼在阴影里，越揭越亮 */
      prev.dim.style.opacity = (0.4 * Math.pow(1 - p, 1.5)).toFixed(3);
    }

    function finish() {
      if (prev.layer && prev.layer.parentNode) prev.layer.parentNode.removeChild(prev.layer);
      html.classList.remove("is-turning");
      focusHallTarget(id);
      busy = false;
    }

    if (holdAt >= 0) {
      render(holdAt);
      prev.layer.classList.add("pt--frozen");
      return; /* 保持冻结，便于截图核对 */
    }

    render(0);
    void prev.layer.offsetWidth; /* 先把第 0 帧落盘，再开始计时 */

    var startT = 0;
    function step(now) {
      if (!startT) startT = now;
      var p = Math.min(1, (now - startT) / dur);
      render(p);
      if (p < 1) window.requestAnimationFrame(step);
      else finish();
    }
    window.requestAnimationFrame(step);
  }

  /* ---------------- 进入展厅（从桌面）/ 板块之间翻页 ---------------- */
  function openHall(entry) {
    if (busy || !entry) return;
    var id = entry.getAttribute("data-hall");
    var info = HALLS[id];
    if (!info || !hall) return;

    unlockAudio();

    /* 已经在大厅里：点「下一板块」→ 从右往左翻过去 */
    if (hall.classList.contains("is-open") && currentId && currentId !== id) {
      if (reduceMotion) {
        busy = true;
        clearTimers();
        window.dispatchEvent(new CustomEvent("hall:close", { detail: { id: currentId, switching: true } }));
        applyHall(id, info);
        window.dispatchEvent(new CustomEvent("hall:open", { detail: { id: id } }));
        later(function () { focusHallTarget(id); busy = false; }, 80);
      } else {
        turnTo(id, info);
      }
      return;
    }

    busy = true;
    clearTimers();
    currentEntry = entry;
    if (!hall.classList.contains("is-open")) {
      savedY = window.scrollY || window.pageYOffset || 0;
    }
    /* 从上一个展厅直接切到下一个展厅时（无动画场景），先让上一个展厅安静退场 */
    if (currentId && currentId !== id) {
      window.dispatchEvent(new CustomEvent("hall:close", { detail: { id: currentId, switching: true } }));
    }

    audio.tick();
    audio.enter();
    entry.classList.add("is-lifting");

    var LIFT = 150;
    var PUSH = 230;

    later(function () {
      html.classList.add("is-to-hall");
    }, LIFT);

    later(function () {
      entry.classList.remove("is-lifting");

      applyHall(id, info);

      // 锁定页面滚动（保持位置，返回时恢复）
      html.classList.add("is-locked");
      window.scrollTo(0, savedY);

      hall.classList.add("is-open");
      hall.setAttribute("aria-hidden", "false");
      window.dispatchEvent(new CustomEvent("hall:open", { detail: { id: id } }));

      later(function () {
        if (hallBack) {
          try { hallBack.focus({ preventScroll: true }); } catch (e) {}
        }
      }, 140);

      later(function () {
        busy = false;
      }, 460);
    }, LIFT + PUSH);
  }

  /* ---------------- 返回木桌 ---------------- */
  function closeHall() {
    if (busy || !hall || !hall.classList.contains("is-open")) return;
    busy = true;
    clearTimers();

    audio.exit();
    audio.setTrack("home");          /* 回到桌面：淡回「宝贝」 */
    audio.setEnabled(soundOn && audioUnlocked);
    var leavingId = currentId;
    window.dispatchEvent(new CustomEvent("hall:close", { detail: { id: leavingId } }));
    currentId = null;
    hall.classList.remove("is-open");
    hall.setAttribute("aria-hidden", "true");

    later(function () {
      html.classList.remove("is-to-hall");
      html.classList.remove("is-locked");
      html.removeAttribute("data-hall-theme");
      window.scrollTo(0, savedY);
      if (currentEntry) {
        try { currentEntry.focus({ preventScroll: true }); } catch (e) {}
      }
      later(function () { busy = false; }, 560);
    }, 600);
  }

  entries.forEach(function (entry) {
    entry.addEventListener("click", function () { openHall(entry); });
  });

  if (hallBack) hallBack.addEventListener("click", closeHall);

  /* 占位展厅的「下一板块」：继续翻到下一个板块（08 之后合上信回到桌面） */
  if (hallNext) {
    hallNext.addEventListener("click", function () {
      var go = hallNext.getAttribute("data-go");
      if (!go) { closeHall(); return; }
      var entry = document.querySelector('.entry[data-hall="' + go + '"]');
      if (entry) openHall(entry);
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && hall && hall.classList.contains("is-open")) {
      closeHall();
    }
  });

  /* 预加载占位图片，避免进入时闪动 */
  ["assets/img/placeholder-01.svg", "assets/img/placeholder-02.svg", "assets/img/placeholder-03.svg"].forEach(function (src) {
    var im = new Image();
    im.src = src;
  });

  /* 给展厅模块（q20.js 等）留出接口 */
  window.__room = { audio: audio, openHall: openHall, closeHall: closeHall };

  /* 直接进厅：?hall=q20 / ?hall=keywords（方便分享单个展厅 / 预览） */
  try {
    var hallId = params.get("hall");
    if (hallId && HALLS[hallId]) {
      var target = null;
      entries.forEach(function (entry) {
        if (entry.getAttribute("data-hall") === hallId) target = entry;
      });
      if (target) window.setTimeout(function () { openHall(target); }, 80);
    }
  } catch (e) {}

})();
