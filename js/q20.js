/* ============================================================
   q20.js — 01｜年度20问 展厅
   进入展厅直接阅读 20 问问答长卷（无封面、无翻页）
   · 每次进厅：回到顶部、逐题淡入
   · 右侧阅读进度、返回桌面
   · 开发参数：?preview&hall=q20（直出，零过渡）/ &open=1（铺平长截图）
   ============================================================ */
(function () {
  "use strict";

  var q20 = document.getElementById("q20");
  if (!q20) return;

  var hall = document.getElementById("hall");
  var progNo = document.getElementById("q20ProgNo");
  var progDots = document.getElementById("q20ProgDots");
  var qs = Array.prototype.slice.call(q20.querySelectorAll(".q"));
  var backs = Array.prototype.slice.call(q20.querySelectorAll("[data-back]"));

  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var params;
  try { params = new URLSearchParams(window.location.search); } catch (e) { params = { has: function () { return false; }, get: function () { return null; } }; }
  var preview = params.has("preview");

  var revealIO = null;
  var active = 0;
  var rafPending = false;

  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  /* ---------------- 进度刻度 ---------------- */
  if (progDots) {
    var buf = "";
    for (var i = 0; i < qs.length; i++) buf += "<i></i>";
    progDots.innerHTML = buf;
  }
  var dots = progDots ? Array.prototype.slice.call(progDots.children) : [];

  function setActive(n) {
    n = Math.max(1, Math.min(qs.length, n || 1));
    if (n === active) return;
    active = n;
    if (progNo) progNo.textContent = pad(n);
    for (var i = 0; i < dots.length; i++) {
      dots[i].className = i === n - 1 ? "on" : (i < n - 1 ? "past" : "");
    }
  }

  function calcActive() {
    if (!hall || !qs.length) return 1;
    var hr = hall.getBoundingClientRect();
    var line = hr.top + hall.clientHeight * 0.44;
    var n = 1;
    for (var i = 0; i < qs.length; i++) {
      if (qs[i].getBoundingClientRect().top <= line) n = i + 1;
      else break;
    }
    return n;
  }

  function onScroll() {
    if (rafPending) return;
    rafPending = true;
    window.requestAnimationFrame(function () {
      rafPending = false;
      if (!q20.classList.contains("is-open")) return;
      setActive(calcActive());
    });
  }
  if (hall) hall.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* ---------------- 逐题淡入 ---------------- */
  function startReveal() {
    if (preview || reduce || !("IntersectionObserver" in window)) {
      qs.forEach(function (q) { q.classList.add("in"); });
      return;
    }
    revealIO = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          revealIO.unobserve(en.target);
        }
      });
    }, { root: hall, rootMargin: "0px 0px -7% 0px", threshold: 0.07 });
    qs.forEach(function (q) { revealIO.observe(q); });
  }

  function resetReveal() {
    if (revealIO) { revealIO.disconnect(); revealIO = null; }
    qs.forEach(function (q) { if (!preview) q.classList.remove("in"); });
  }

  /* ---------------- 进厅 / 离厅 ---------------- */
  function openNow(flat) {
    q20.classList.add("is-open");
    if (hall && !flat) hall.scrollTop = 0;
    if (flat) html.classList.add("is-q20-flat");
    startReveal();
    active = 0;
    setActive(1);
    window.requestAnimationFrame(onScroll);
  }

  function enter() {
    if (!hall || (hall.getAttribute("data-theme") !== "paper" && !hall.classList.contains("is-q20"))) return;
    q20.classList.remove("is-open");
    html.classList.remove("is-q20-flat");
    resetReveal();
    active = 0;
    setActive(1);
    if (hall) hall.scrollTop = 0;
    var flat = preview && params.has("open");
    // 稍等一帧再加 is-open，让长卷每次进厅都轻微地淡入一次
    if (flat) openNow(true);
    else window.requestAnimationFrame(function () { openNow(false); });
  }

  function leave() {
    q20.classList.remove("is-open");
    html.classList.remove("is-q20-flat");
    resetReveal();
  }

  window.addEventListener("hall:open", function (e) {
    if (e.detail && e.detail.id === "q20") enter();
  });
  window.addEventListener("hall:close", function (e) {
    if (e.detail && e.detail.id === "q20") leave();
  });

  backs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (window.__room && window.__room.closeHall) window.__room.closeHall();
    });
  });

  /* 卷尾「下一板块」：直接切到 02 年度关键词 展厅 */
  var nextBtn = q20.querySelector("[data-next]");
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      var entry = document.querySelector('.entry[data-hall="keywords"]');
      if (entry && window.__room && window.__room.openHall) window.__room.openHall(entry);
    });
  }
})();
