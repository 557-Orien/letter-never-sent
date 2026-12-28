/* ============================================================
   letter.js — 08｜给 2027 的信 · 信封与纸团抽签
   封面点击拆开 → 两块：令我触动的 · 我想感谢的（纸团展开成图文
   纸条，共 6 张）/ 给明年的自己的一封信（展开为写满字的横线信纸）。
   纸条与信的图文均为用户提供的原文，不增删、不编造。
   ?preview&hall=letter&letter=cover|board|slip|self&i=0
   ============================================================ */
(function () {
  "use strict";

  /* 合并后的一块：6 张纸团，图片与文字均来自用户。 */
  var SLIPS = [
    {
      group: "touch",
      img: "assets/img/letter/touch-01.webp",
      text: "伤心的时候收到大家的安慰，很多没截取完，但是我想不开的时候经常会回看那天的评论，真的给了我很大的安慰"
    },
    {
      group: "touch",
      img: "assets/img/letter/touch-02.webp",
      text: "一些陌生人的善意，我读书非常喜欢发表评论，也非常感谢有这么多陌生人愿意看我的想法"
    },
    {
      group: "touch",
      img: "assets/img/letter/touch-03.webp",
      text: "支教加了很多小朋友，她们经常给我分享日常，还总是约定再次见面"
    },
    {
      group: "touch",
      img: "assets/img/letter/touch-04.webp",
      text: "生日收到的小作文们，谢谢你们陪伴我这一年，谢谢你们看到这一年的点点滴滴"
    },
    {
      group: "touch",
      img: "assets/img/letter/touch-05.webp",
      text: "一个很可爱的小学妹，下雪了会给我分享视频，平安夜会祝我节日快乐，我总是会在无聊的时候收到一点点小惊喜，即使我们只见过两面"
    },
    {
      group: "touch",
      img: "assets/img/letter/touch-06.webp",
      text: "DeepSeek给我写的信，在我最难过的时候它愿意无条件支持我安慰我，我真的非常感谢它。"
    }
  ];

  /* 第二块：写给 2027 —— 用户原文，逐段照录，不增删一字。 */
  var SELF_LETTER = {
    title: "写给2027",
    salute: "展信佳。",
    paras: [
      "今天是2026年12月27日，距离新的一年还有四天。",
      "每年年末，我都是以一首歌或者一些照片作为回顾，但今年，我选择认真地做一次汇总，因为这对我来说，是意义重大的一年。",
      "不知道从哪里说起。现在的我其实依然很茫然。这一年来，我一直在探索一些确定性：什么是好的，什么是坏的？我着急给自己下定义，想为自己树立一套评判标准，以此确定自己的价值。",
      "探索出什么了吗？好像还是没有答案。",
      "我像一面带着雾气的镜子，拼命擦拭表面的水汽，可窗外的景色葱郁，雾气总也无法完全消散，我始终看不清真正的自己。可是，人为什么一定要活得这么具体、这么客观呢？",
      "2027年，请你不要再执着于变得毫无破绽。保留瑕疵，保留真实，就够了。",
      "我希望这一年，我能不再为不值得的事情难过，不再为无所谓的事情焦虑，不再渴望从亲密关系里获得价值感，不再珍视伤害我的人，也学会重视爱我的人。",
      "我要保持自己对生活的热爱，重拾自信与美好的品德，以良好的心态去面对一切。拥有一双发现美好的眼睛，和一双愿意奉献温暖的手。就像《鱼》里唱的那样，哪怕世界混浊，也不要忘记自己曾经眷恋太阳。",
      "希望自己能保持对创作和表达的热爱，不一定要追求回报，但要努力产出文字，产出美。无论是公众号还是各种账号，希望你永远有分享欲，永远热爱记录。",
      "圣诞节收到一张贺卡，结尾是祝“美丽、温柔、善良的wwq节日快乐”。我其实下意识觉得自己好像并不配得上这三个词。它们是我的理想人格，我总觉得自己还做不到。",
      "但奈何我真的很喜欢这三个词。",
      "接下来的一年，我会努力做到温柔善良，同时有棱角又坚强。我热爱一切美好的品格，也愿意通过实践，慢慢成为这样的人。",
      "我不是看上去那么无欲无求的人。",
      "我会羡慕、嫉妒一些光鲜亮丽的人和事，但又不喜欢出风头，于是总表现得淡淡的。可其实，我也想让别人刮目相看。",
      "我想学吉他，想把舞跳得更好，想健身，想拥有一个健康的状态；我也想让大家喜欢，想更会说话一点，想让别人感受到温暖和善意，也想找到一个可以陪伴我的人。",
      "我想跟上同学的步伐，想学习更多技能，想看到更辽阔的世界，拍更多好看的照片，读更多书，精进文笔，想做到出口成章，成为一个富有文学素养的人。想改掉拖延，提高领导和组织能力……",
      "好像还有好多好多想做的事情。",
      "新年就是梦想的好时机。希望所有人都能实现那些尚未完成的梦想，拥有一个心想事成的2027年！",
      "也希望你不要因为暂时没有答案而着急，不要因为还没有成为理想中的自己，就否定现在的自己。",
      "愿你始终保有热爱，始终眷恋太阳。"
    ],
    closing: "2027，展信如晤。"
  };

  /* 6 个纸团：两行错落散放，不排成网格 */
  var SPOTS = [
    { x: "3%",  y: "7%",  s: 68, r: "-13deg", z: 3 },
    { x: "34%", y: "1%",  s: 62, r: "11deg",  z: 2 },
    { x: "64%", y: "8%",  s: 72, r: "-7deg",  z: 4 },
    { x: "9%",  y: "48%", s: 65, r: "9deg",   z: 5 },
    { x: "40%", y: "43%", s: 74, r: "-5deg",  z: 6 },
    { x: "67%", y: "55%", s: 62, r: "13deg",  z: 3 }
  ];

  var root = document.getElementById("letter");
  if (!root) return;
  var cover = document.getElementById("lCover");
  var env = document.getElementById("lEnv");
  var board = document.getElementById("lBoard");
  var scrollEl = document.getElementById("letterScroll");
  var pileTouch = document.getElementById("lPileTouch");
  var countTouch = document.getElementById("lCountTouch");
  var resealBtn = document.getElementById("lReseal");
  var nextBtn = document.getElementById("lNext");
  var selfBtn = document.getElementById("lSelf");
  var unfold = document.getElementById("lUnfold");
  var slip = document.getElementById("lSlip");
  var slipShot = document.getElementById("lSlipShot");
  var slipImg = document.getElementById("lSlipImg");
  var slipPhoto = document.getElementById("lSlipPhoto");
  var slipText = document.getElementById("lSlipText");
  var slipNo = document.getElementById("lSlipNo");
  var slipBack = document.getElementById("lSlipBack");
  var slipNext = document.getElementById("lSlipNext");
  var selfView = document.getElementById("lSelfView");
  var sheetWrap = document.getElementById("lSheetWrap");
  var sheet = document.getElementById("lSheet");
  var sheetTitle = document.getElementById("lSheetTitle");
  var sheetBody = document.getElementById("lSheetBody");
  var selfMore = document.getElementById("lSelfMore");
  var selfClose = document.getElementById("lSelfClose");
  var ending = document.getElementById("lEnding");
  var endingBack = document.getElementById("lEndingBack");

  var params;
  try { params = new URLSearchParams(window.location.search); }
  catch (e) { params = { has: function () { return false; }, get: function () { return null; } }; }
  var previewMode = params.has("preview");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var still = previewMode || reduceMotion;

  var active = false;
  var coverOpen = false;
  var opening = false;
  var openIdx = -1;
  var selfOpen = false;
  var coverTimer = 0;
  var closeTimer = 0;
  var anim = null;
  var interacted = false;
  var previewApply = null;

  function audio() { return window.__room && window.__room.audio ? window.__room.audio : null; }
  function later(fn, ms) { return window.setTimeout(fn, reduceMotion ? 0 : ms); }

  /* ---------------- 生成一叠纸团 ---------------- */
  var ballEls = [];
  function renderPiles() {
    piles = [{ el: pileTouch, group: "touch", counter: countTouch }];
    piles.forEach(function (p) {
      if (!p.el) return;
      p.el.innerHTML = "";
      var list = SLIPS.map(function (item, i) { return { item: item, i: i }; })
        .filter(function (o) { return o.item.group === p.group; });
      list.forEach(function (o, k) {
        var spot = SPOTS[k % SPOTS.length];
        var b = document.createElement("button");
        b.className = "lball";
        b.type = "button";
        b.setAttribute("data-i", String(o.i));
        b.setAttribute("aria-label", "抽取第 " + (o.i + 1) + " 张纸团");
        b.style.setProperty("--x", spot.x);
        b.style.setProperty("--y", spot.y);
        b.style.setProperty("--r", spot.r);
        b.style.setProperty("--z", String(spot.z));
        b.style.setProperty("--s", spot.s + "px");
        var paper = document.createElement("span");
        paper.className = "lball__crumple";
        b.appendChild(paper);
        p.el.appendChild(b);
        ballEls[o.i] = b;
      });
      if (p.counter) p.counter.textContent = String(list.length).padStart(2, "0") + " 张";
    });
    scaleBalls();
  }
  var piles = [];
  function scaleBalls() {
    var w = (pileTouch && pileTouch.clientWidth) || 360;
    var f = Math.min(1, Math.max(0.72, w / 390));
    ballEls.forEach(function (b, i) {
      if (!b) return;
      var g = SPOTS[i % SPOTS.length];
      if (g) b.style.setProperty("--s", Math.round(g.s * f) + "px");
    });
  }
  renderPiles();

  /* ---------------- 拆信封 / 合信封 ---------------- */
  function openEnvelope() {
    if (coverOpen || opening) return;
    opening = true;
    env.classList.add("is-open");
    if (audio() && audio().envelopeOut) audio().envelopeOut();
    window.clearTimeout(coverTimer);
    coverTimer = window.setTimeout(function () {
      cover.classList.add("is-away");
      board.hidden = false;
      /* 先落一帧，再淡入内页 */
      void board.offsetWidth;
      board.classList.add("is-in");
      coverOpen = true;
      opening = false;
    }, still ? 0 : 720);
  }
  function showEnding() {
    if (!ending) return;
    ending.hidden = false;
    void ending.offsetWidth;
    ending.classList.add("is-on");
    if (endingBack && !still) {
      try { endingBack.focus({ preventScroll: true }); } catch (e) { endingBack.focus(); }
    }
  }
  function hideEnding() {
    if (!ending) return;
    ending.classList.remove("is-on");
    ending.hidden = true;
  }
  function reseal() {
    if (!coverOpen) return;
    if (openIdx >= 0) closeSlip(true);
    if (selfOpen) closeSelf(true);
    hideEnding();
    board.classList.remove("is-in");
    cover.classList.remove("is-away");
    env.classList.remove("is-open");
    coverOpen = false;
    if (audio() && audio().envelopeBack) audio().envelopeBack();
    window.clearTimeout(coverTimer);
    coverTimer = window.setTimeout(function () {
      if (!coverOpen) board.hidden = true;
      scrollEl.scrollTop = 0;
      showEnding();
    }, still ? 0 : 620);
  }
  if (env) env.addEventListener("click", function () { interacted = true; openEnvelope(); });
  if (resealBtn) resealBtn.addEventListener("click", function () { interacted = true; reseal(); });
  if (endingBack) endingBack.addEventListener("click", function () {
    interacted = true;
    hideEnding();
    if (window.__room && window.__room.closeHall) window.__room.closeHall();
  });
  if (ending) ending.addEventListener("click", function (e) {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-ending-close")) hideEnding();
  });
  if (nextBtn) nextBtn.addEventListener("click", function () {
    if (window.__room && window.__room.closeHall) window.__room.closeHall();
  });

  /* ---------------- 纸团 → 摊平的图文纸条 ---------------- */
  function fromRect(el) {
    if (!el) return null;
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }
  function flipFrom(sr, target, rot) {
    if (!sr || !target || !target.animate || still) return null;
    var tr = target.getBoundingClientRect();
    if (!tr.width || !tr.height) return null;
    var dx = sr.x - (tr.left + tr.width / 2);
    var dy = sr.y - (tr.top + tr.height / 2);
    var sx = Math.max(0.08, sr.w / tr.width);
    var sy = Math.max(0.08, sr.h / tr.height);
    return target.animate([
      { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ") rotate(" + (rot || 18) + "deg)", borderRadius: "48%", opacity: 0.96, offset: 0 },
      { transform: "translate(" + (dx * 0.26).toFixed(1) + "px," + (dy * 0.26).toFixed(1) + "px) scale(" + ((sx + 1) * 0.46).toFixed(3) + "," + ((sy + 1) * 0.56).toFixed(3) + ") rotate(" + ((rot || 18) * 0.28).toFixed(1) + "deg)", borderRadius: "16px", opacity: 1, offset: 0.44 },
      { transform: "translate(0,0) scale(1,1) rotate(-0.6deg)", borderRadius: "2px", opacity: 1, offset: 1 }
    ], { duration: 760, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "both" });
  }
  function reverseFlip(sr, target, rot) {
    if (!sr || !target || !target.animate || still) return null;
    var tr = target.getBoundingClientRect();
    if (!tr.width || !tr.height) return null;
    var dx = sr.x - (tr.left + tr.width / 2);
    var dy = sr.y - (tr.top + tr.height / 2);
    var sx = Math.max(0.08, sr.w / tr.width);
    var sy = Math.max(0.08, sr.h / tr.height);
    var rev = target.animate([
      { transform: "translate(0,0) scale(1,1) rotate(-0.6deg)", borderRadius: "2px", opacity: 1, offset: 0 },
      { transform: "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ") rotate(" + (rot || 18) + "deg)", borderRadius: "48%", opacity: 0.5, offset: 1 }
    ], { duration: 480, easing: "cubic-bezier(0.36, 0, 0.66, -0.2)", fill: "forwards" });
    rev.onfinish = function () { try { rev.cancel(); } catch (e) {} };
    return rev;
  }

  /* 长截图（如聊天记录、长信）在纸条里以可滚动窗口完整呈现，不裁切内容；
     只有内容确实超出窗口时才提示“上下滑动”。 */
  function syncPhotoHint() {
    if (!slipShot || !slipPhoto || !slipImg) return;
    /* 图片尚未加载完 / 尚未排版时不要下结论，避免把长截图误判为“已到底” */
    if (!slipImg.complete || !slipImg.naturalWidth || !slipPhoto.clientHeight) return;
    var long = slipPhoto.scrollHeight > slipPhoto.clientHeight + 8;
    var atEnd = slipPhoto.scrollTop + slipPhoto.clientHeight >= slipPhoto.scrollHeight - 24;
    slipShot.classList.toggle("is-long", long);
    slipShot.classList.toggle("is-end", !long || atEnd);
  }
  if (slipPhoto) slipPhoto.addEventListener("scroll", syncPhotoHint, { passive: true });
  if (slipImg) slipImg.addEventListener("load", function () {
    syncPhotoHint();
    window.requestAnimationFrame(syncPhotoHint);
  });

  function drawSlip(i) {
    if (i < 0 || i >= SLIPS.length) return;
    if (selfOpen) closeSelf(true);
    var ball = ballEls[i];
    var sr = fromRect(ball);
    var item = SLIPS[i];
    openIdx = i;
    if (ball) ball.classList.add("is-drawn");

    if (slipPhoto) slipPhoto.scrollTop = 0;
    if (slipShot) slipShot.classList.remove("is-long", "is-end");
    if (item.img) {
      slipImg.src = item.img;
      slipImg.alt = item.alt || "";
      slipPhoto.classList.remove("is-empty");
    } else {
      slipImg.removeAttribute("src");
      slipPhoto.classList.add("is-empty");
    }
    slipText.textContent = item.text || "";
    slipNo.textContent = "NO. " + String(i + 1).padStart(2, "0");

    unfold.hidden = false;
    slip.classList.add("is-opening");
    void slip.offsetWidth;
    unfold.classList.add("is-on");
    window.requestAnimationFrame(syncPhotoHint);
    window.setTimeout(syncPhotoHint, 90);
    window.setTimeout(syncPhotoHint, 360);
    window.setTimeout(syncPhotoHint, 880);
    if (anim) { try { anim.cancel(); } catch (e) {} anim = null; }
    anim = flipFrom(sr, slip, 18);
    if (anim) {
      anim.onfinish = function () {
        slip.classList.remove("is-opening");
        try { anim.commitStyles(); anim.cancel(); } catch (e) {}
        anim = null;
        syncPhotoHint();
      };
    } else {
      slip.classList.remove("is-opening");
    }
    if (audio() && audio().crumpleOpen) audio().crumpleOpen();
  }

  function closeSlip(immediate) {
    if (openIdx < 0) return false;
    var ball = ballEls[openIdx];
    var sr = fromRect(ball);
    openIdx = -1;
    unfold.classList.remove("is-on");
    window.clearTimeout(closeTimer);
    if (anim) { try { anim.cancel(); } catch (e) {} anim = null; }
    if (!immediate) reverseFlip(sr, slip, 18);
    closeTimer = window.setTimeout(function () {
      if (openIdx < 0) {
        unfold.hidden = true;
        slip.classList.remove("is-opening");
      }
    }, immediate || still ? 0 : 500);
    if (audio() && audio().crumpleFold) audio().crumpleFold();
    return true;
  }

  function drawNext() {
    var start = openIdx;
    for (var step = 1; step <= SLIPS.length; step++) {
      var k = (start + step) % SLIPS.length;
      var b = ballEls[k];
      if (b && !b.classList.contains("is-drawn")) { drawSlip(k); return; }
    }
    drawSlip((start + 1) % SLIPS.length);
  }

  scrollEl.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".lball") : null;
    if (b) { interacted = true; drawSlip(parseInt(b.getAttribute("data-i"), 10)); }
  });
  if (slipBack) slipBack.addEventListener("click", function (e) {
    e.stopPropagation(); interacted = true; closeSlip(false);
  });
  if (slipNext) slipNext.addEventListener("click", function (e) {
    e.stopPropagation(); interacted = true; drawNext();
  });
  if (unfold) unfold.addEventListener("click", function (e) {
    if (e.target === unfold || e.target.classList.contains("lunfold__veil")) {
      interacted = true; closeSlip(false);
    }
  });

  /* ---------------- 第二块：给明年的自己的一封信 ---------------- */
  var selfRendered = false;
  function renderSelf() {
    if (selfRendered || !sheetBody) return;
    selfRendered = true;
    if (sheetTitle) sheetTitle.textContent = SELF_LETTER.title;
    sheetBody.textContent = "";
    var frag = document.createDocumentFragment();
    function add(text, cls) {
      var p = document.createElement("p");
      p.className = "lsheet__p" + (cls ? " " + cls : "");
      p.textContent = text;
      frag.appendChild(p);
    }
    add(SELF_LETTER.salute, "lsheet__p--salute");
    SELF_LETTER.paras.forEach(function (line) { add(line); });
    add(SELF_LETTER.closing, "lsheet__p--sign");
    sheetBody.appendChild(frag);
  }
  function syncSelfHint() {
    if (!sheet || !sheetWrap) return;
    var long = sheet.scrollHeight > sheet.clientHeight + 8;
    var atEnd = sheet.scrollTop + sheet.clientHeight >= sheet.scrollHeight - 28;
    sheetWrap.classList.toggle("is-long", long);
    sheetWrap.classList.toggle("is-end", !long || atEnd);
  }
  if (sheet) sheet.addEventListener("scroll", syncSelfHint, { passive: true });
  if (window.ResizeObserver) {
    var selfRO = new ResizeObserver(syncSelfHint);
    if (sheet) selfRO.observe(sheet);
    if (sheetBody) selfRO.observe(sheetBody);
  }

  function openSelf() {
    if (openIdx >= 0) closeSlip(true);
    var sr = fromRect(selfBtn);
    renderSelf();
    selfOpen = true;
    selfView.hidden = false;
    void selfView.offsetWidth;
    if (sheet) sheet.scrollTop = 0;
    selfView.classList.add("is-on");
    var a = flipFrom(sr, selfView.querySelector(".lsheet__wrap"), -8);
    if (a) a.onfinish = function () {
      try { a.commitStyles(); a.cancel(); } catch (e) {}
    };
    window.requestAnimationFrame(syncSelfHint);
    window.setTimeout(syncSelfHint, 120);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncSelfHint);
    if (sheet && sheet.focus) { try { sheet.focus({ preventScroll: true }); } catch (e) {} }
    if (audio() && audio().paperOut) audio().paperOut();
  }
  function closeSelf(immediate) {
    if (!selfOpen) return false;
    selfOpen = false;
    selfView.classList.remove("is-on");
    if (sheetWrap) sheetWrap.classList.remove("is-long", "is-end");
    if (selfBtn && sheet && sheet.contains(document.activeElement)) {
      try { selfBtn.focus({ preventScroll: true }); } catch (e) {}
    }
    window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(function () {
      if (!selfOpen) selfView.hidden = true;
    }, immediate || still ? 0 : 440);
    if (audio() && audio().paperBack) audio().paperBack();
    return true;
  }
  if (selfBtn) selfBtn.addEventListener("click", function () { interacted = true; openSelf(); });
  if (selfClose) selfClose.addEventListener("click", function (e) {
    e.stopPropagation(); interacted = true; closeSelf(false);
  });
  if (selfView) selfView.addEventListener("click", function (e) {
    if (e.target === selfView || e.target.classList.contains("lselfview__veil")) {
      interacted = true; closeSelf(false);
    }
  });

  /* ---------------- Esc 捕获阶段：先收起纸条 / 信，不连带关展厅 ---------------- */
  window.addEventListener("keydown", function (e) {
    if (!active) return;
    if (e.key === "Escape" || e.key === "Esc") {
      if (ending && !ending.hidden) {
        e.preventDefault();
        e.stopPropagation();
        interacted = true;
        hideEnding();
      } else if (openIdx >= 0 || selfOpen) {
        e.preventDefault();
        e.stopPropagation();
        interacted = true;
        if (openIdx >= 0) closeSlip(false);
        else closeSelf(false);
      }
    } else if ((e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") && openIdx >= 0) {
      /* 键盘焦点在长截图上时，把翻页 / 空格让给原生滚动，方便读完截图 */
      var onPhoto = slipPhoto && document.activeElement === slipPhoto;
      if (onPhoto && (e.key === " " || e.key === "PageDown")) return;
      e.preventDefault(); e.stopPropagation(); drawNext();
    }
  }, true);

  /* ---------------- 入口 / 出口 ---------------- */
  var backBtn = root.querySelector("[data-back]");
  if (backBtn) backBtn.addEventListener("click", function () {
    if (window.__room && window.__room.closeHall) window.__room.closeHall();
  });
  window.addEventListener("hall:open", function (e) {
    if (!e.detail || e.detail.id !== "letter") return;
    active = true;
    root.classList.add("is-in");
    if (previewApply) previewApply();
  });
  window.addEventListener("hall:close", function (e) {
    if (!e.detail || e.detail.id !== "letter") return;
    active = false;
    root.classList.remove("is-in");
    hideEnding();
    if (openIdx >= 0) closeSlip(true);
    if (selfOpen) closeSelf(true);
    if (!previewMode) {
      /* 每次重新进入，都从一枚未拆的信封开始 */
      board.classList.remove("is-in");
      cover.classList.remove("is-away");
      env.classList.remove("is-open");
      coverOpen = false;
      opening = false;
      board.hidden = true;
      scrollEl.scrollTop = 0;
      ballEls.forEach(function (b) { if (b) b.classList.remove("is-drawn"); });
    }
  });
  var rt = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(rt);
    rt = window.setTimeout(function () {
      scaleBalls();
      if (selfOpen) syncSelfHint();
    }, 140);
  });

  /* ---------------- 预览冻结态 ---------------- */
  if (previewMode) {
    var key = params.get("letter") || "cover";
    root.classList.add("is-in", "is-still");
    function applyPreview() {
      if (interacted) return;
      var showBoard = key !== "cover" && key !== "ending";
      if (key === "ending") { showEnding(); return; }
      hideEnding();
      if (showBoard && !coverOpen) {
        env.classList.add("is-open");
        cover.classList.add("is-away");
        board.hidden = false;
        board.classList.add("is-in");
        coverOpen = true;
      } else if (!showBoard && coverOpen) {
        cover.classList.remove("is-away");
        env.classList.remove("is-open");
        board.classList.remove("is-in");
        board.hidden = true;
        coverOpen = false;
      }
      if (key === "slip") {
        var idx = parseInt(params.get("i") || "0", 10);
        if (idx >= 0 && idx < SLIPS.length) {
          if (openIdx !== idx) { if (openIdx >= 0) closeSlip(true); drawSlip(idx); }
        }
      } else if (openIdx >= 0) closeSlip(true);
      if (key === "self") { if (!selfOpen) openSelf(); }
      else if (selfOpen) closeSelf(true);
    }
    previewApply = applyPreview;
    var tries = 0;
    (function repeat() {
      applyPreview();
      if (tries++ < 12) window.setTimeout(repeat, 100);
    })();
  }
})();
