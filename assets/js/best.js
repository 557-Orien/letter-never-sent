/* ============================================================
   best.js — 03｜年度之最 · 私人旧木收藏柜
   · 初始：柜门关闭，透过玻璃能看见柜内 8 件档案纸
   · 轻点柜门：缓慢打开（旋转 + 阻尼 + 玻璃反光变化）
   · 点选展品：档案纸从原位轻轻浮起、放大到阅读尺寸；再点放回
   · 点另一件：当前展品先收回，再取出新展品；不叠加阅读层
   · 合上柜门后安静地回到初始状态，此时才浮现「下一板块」
   · 声音：操作音与配乐走全站 RoomAudio（默认开启，无开关按钮）
   · 开发参数：?preview&hall=best&best=open | closed | read:wechat
   ============================================================ */
(function () {
  "use strict";

  var root = document.getElementById("best");
  if (!root) return;

  var hall = document.getElementById("hall");
  var stage = document.getElementById("bestStage");
  var reader = document.getElementById("bestReader");
  var card = document.getElementById("bestCard");
  var veil = document.getElementById("bestVeil");
  var hint = document.getElementById("bestHint");
  var closeBtn = document.getElementById("bestCloseDoor");
  var nextBtn = root.querySelector("[data-next]");
  var backBtn = root.querySelector("[data-back]");
  var doors = Array.prototype.slice.call(root.querySelectorAll(".cab__door"));
  var items = Array.prototype.slice.call(root.querySelectorAll(".bitem"));

  var html = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params;
  try { params = new URLSearchParams(window.location.search); }
  catch (e) { params = { has: function () { return false; }, get: function () { return null; } }; }
  var still = params.has("preview");

  /* ---------------- 状态 ---------------- */
  var active = false;
  var cabOpen = false;
  var moving = false;
  var visited = false;
  var current = null;
  var switching = false;
  var closing = false;
  var timers = [];

  function clearTimers() {
    timers.forEach(function (id) { window.clearTimeout(id); });
    timers = [];
  }
  function later(fn, ms) {
    var id = window.setTimeout(fn, reduce ? Math.min(ms, 30) : ms);
    timers.push(id);
    return id;
  }
  function doorDur() {
    if (reduce) return 30;
    return window.innerWidth <= 760 ? 1290 : 1560;
  }
  function backDur() { return reduce ? 24 : 560; }
  function liftDur() { return reduce ? 24 : 700; }
  function findItem(id) {
    for (var i = 0; i < items.length; i++) {
      if (items[i].getAttribute("data-id") === id) return items[i];
    }
    return null;
  }

  /* ---------------- 缩放：让整只柜子在桌面与手机上都完整落在视口内 ---------------- */
  function fit() {
    if (!stage) return;
    var mobile = window.innerWidth <= 760;
    var sw = stage.offsetWidth || (mobile ? 440 : 1120);
    var sh = stage.offsetHeight || (mobile ? 800 : 740);
    var aw = window.innerWidth - (mobile ? 16 : 84);
    var ah = window.innerHeight - (mobile ? 156 : 176);
    var s = Math.min(aw / sw, ah / sh, mobile ? 1 : 1.02);
    if (!isFinite(s) || s <= 0) s = 0.8;
    stage.style.setProperty("--bs", Math.max(0.3, s).toFixed(4));
  }

  /* ---------------- 顶栏 / 提示 / 状态类 ---------------- */
  function setItemsTab(on) {
    items.forEach(function (b) { b.tabIndex = on ? 0 : -1; });
  }

  function updateChrome() {
    var openReady = cabOpen && !moving;
    root.classList.toggle("is-cab-open", cabOpen);
    root.classList.toggle("is-moving", moving);
    root.classList.toggle("is-reading", !!current);

    if (closeBtn) closeBtn.hidden = !(openReady && !current);
    if (hint) {
      hint.classList.toggle("is-off", cabOpen || !!current);
      hint.textContent = visited ? "轻点柜门，再打开看看" : "轻点柜门，打开收藏柜";
    }
    var fin = visited && !cabOpen && !moving && !current;
    root.classList.toggle("is-finished", fin);
    if (nextBtn) nextBtn.hidden = !fin;

    doors.forEach(function (d) {
      d.setAttribute("aria-label", cabOpen ? "合上玻璃柜门" : "打开玻璃柜门");
    });
  }

  /* ---------------- 操作音（全站 RoomAudio，默认开启） ---------------- */
  function ops(kind) {
    var a = window.__room && window.__room.audio;
    if (!a || !a.enabled) return;
    if (typeof a[kind] === "function") {
      try { a[kind](); } catch (e) {}
    }
  }

  /* ---------------- 柜门开合 ---------------- */
  function openDoors(instant) {
    if (!active || cabOpen) return;
    cabOpen = true;
    visited = true;
    moving = !instant;
    setItemsTab(true);
    if (!instant) ops("cabinetOpen");
    updateChrome();
    if (!instant) {
      later(function () {
        moving = false;
        updateChrome();
      }, doorDur());
    }
  }

  function closeDoors(instant) {
    if (!active || !cabOpen) return;
    if (current) {
      closeItem(function () {
        if (active && cabOpen && !current) closeDoors(instant);
      });
      return;
    }
    cabOpen = false;
    moving = !instant;
    setItemsTab(false);
    if (!instant) ops("cabinetClose");
    updateChrome();
    if (!instant) {
      later(function () {
        moving = false;
        updateChrome();
      }, doorDur() + 40);
    }
  }

  /* ---------------- 档案纸：浮起 / 收回 ---------------- */
  function liftItem(btn, instant) {
    if (!btn || current) return;
    var sheet = btn.querySelector(".bsheet");
    var tag = btn.querySelector(".btag");
    if (!sheet) return;

    var S = sheet.getBoundingClientRect();
    current = btn;
    btn.classList.add("is-away");
    btn.setAttribute("aria-expanded", "true");

    /* 把同一张纸放大放进阅读层（不是另一张卡片） */
    card.innerHTML = "";
    card.style.cssText = "";
    card.style.transition = "none";
    card.style.transform = "translate(-50%, -50%)";
    card.style.opacity = "0";
    var id = btn.getAttribute("data-id") || "";
    card.setAttribute("data-id", id);
    var clone = sheet.cloneNode(true);
    clone.classList.add("bsheet--read");
    card.appendChild(clone);
    if (tag) card.appendChild(tag.cloneNode(true));
    reader.setAttribute("aria-label", btn.getAttribute("aria-label") || "年度收藏");
    reader.hidden = false;
    void card.offsetWidth;

    var w = card.offsetWidth || 1;
    var s = S.width / w;
    var dx = (S.left + S.width / 2) - window.innerWidth / 2;
    var dy = (S.top + S.height / 2) - window.innerHeight / 2;

    if (instant || still) {
      card.style.transition = "none";
      card.style.transform = "translate(-50%, -50%) scale(1)";
      card.style.opacity = "1";
    } else {
      /* 起始：正好伏在原位上方一点，然后被“取出来” */
      card.style.transform = "translate(calc(-50% + " + dx.toFixed(2) + "px), calc(-50% + " + dy.toFixed(2) + "px)) scale(" + s.toFixed(4) + ")";
      void card.offsetWidth;
      card.style.transition = "transform " + liftDur() + "ms cubic-bezier(0.22, 0.8, 0.24, 1), opacity 240ms ease-out";
      card.style.transform = "translate(-50%, -50%) scale(1)";
      card.style.opacity = "1";
    }
    ops("takeItem");
    updateChrome();
    try { card.focus({ preventScroll: true }); } catch (e) {}
  }

  function closeItem(cb) {
    if (!active) return;
    if (!current) { if (cb) cb(); return; }
    if (closing) return;
    closing = true;
    var btn = current;
    var sheet = btn.querySelector(".bsheet");
    var S = sheet.getBoundingClientRect();
    var w = card.offsetWidth || 1;
    var s = S.width / w;
    var dx = (S.left + S.width / 2) - window.innerWidth / 2;
    var dy = (S.top + S.height / 2) - window.innerHeight / 2;
    var ms = backDur();

    card.style.transition = "transform " + ms + "ms cubic-bezier(0.3, 0.72, 0.2, 1), opacity " + Math.max(ms - 140, 30) + "ms ease-in";
    card.style.transform = "translate(calc(-50% + " + dx.toFixed(2) + "px), calc(-50% + " + dy.toFixed(2) + "px)) scale(" + s.toFixed(4) + ")";
    card.style.opacity = "0.04";
    ops("putItem");

    later(function () {
      closing = false;
      if (current !== btn) { if (cb) cb(); return; }
      reader.hidden = true;
      card.innerHTML = "";
      card.style.transition = "none";
      card.style.opacity = "0";
      card.style.transform = "translate(-50%, -50%)";
      btn.classList.remove("is-away");
      btn.setAttribute("aria-expanded", "false");
      current = null;
      updateChrome();
      try { if (!cb) btn.focus({ preventScroll: true }); } catch (e) {}
      if (cb) cb();
    }, ms + 20);
  }

  /* ---------------- 进入 / 离开 03 展厅 ---------------- */
  function reset() {
    clearTimers();
    closing = false;
    switching = false;
    moving = false;
    cabOpen = false;
    visited = false;
    current = null;
    if (reader) reader.hidden = true;
    if (card) {
      card.innerHTML = "";
      card.removeAttribute("data-id");
      card.style.cssText = "";
    }
    items.forEach(function (b) {
      b.classList.remove("is-away");
      b.setAttribute("aria-expanded", "false");
      b.tabIndex = -1;
    });
    if (closeBtn) closeBtn.hidden = true;
    if (nextBtn) nextBtn.hidden = true;
    if (hint) {
      hint.classList.remove("is-off");
      hint.textContent = "轻点柜门，打开收藏柜";
    }
    root.classList.remove("is-in", "is-cab-open", "is-moving", "is-reading", "is-finished");
  }

  function enter() {
    reset();
    active = true;
    fit();
    updateChrome();

    var mode = params.get("best");

    if (still) {
      root.classList.add("is-in");
      if (mode === "open") {
        openDoors(true);
      } else if (mode === "closed" || mode === "final") {
        visited = true;
        updateChrome();
      } else if (mode && mode.indexOf("read:") === 0) {
        openDoors(true);
        var t = findItem(mode.slice(5));
        if (t) liftItem(t, true);
      }
      return;
    }

    later(function () { root.classList.add("is-in"); }, 70);

    if (mode) {
      later(function () {
        if (mode === "open") {
          openDoors(true);
        } else if (mode.indexOf("read:") === 0) {
          openDoors(true);
          var t = findItem(mode.slice(5));
          if (t) later(function () { liftItem(t, false); }, 40);
        } else if (mode === "closed" || mode === "final") {
          visited = true;
          updateChrome();
        }
      }, 260);
    }
  }

  function leave() {
    active = false;
    clearTimers();
    reset();
  }

  /* ---------------- 事件 ---------------- */
  items.forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!active || moving) return;
      if (!cabOpen) return;
      if (current === btn) {
        if (!closing) closeItem();
        return;
      }
      if (current) {
        if (switching || closing) return;
        switching = true;
        closeItem(function () {
          switching = false;
          if (active && cabOpen) liftItem(btn, false);
        });
        return;
      }
      liftItem(btn, false);
    });
  });

  doors.forEach(function (d) {
    d.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!active || moving || current || closing) return;
      e.preventDefault();
      if (cabOpen) closeDoors(); else openDoors();
    });
  });

  if (stage) {
    stage.addEventListener("click", function (e) {
      if (!active || moving || current || closing) return;
      if (e.target.closest && e.target.closest(".bitem")) return;
      if (!cabOpen) openDoors();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!active || moving || current) return;
      closeDoors();
    });
  }

  if (card) {
    card.addEventListener("click", function (e) {
      e.stopPropagation();
      if (!active || closing) return;
      closeItem();
    });
    card.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        e.stopPropagation();
        if (!closing) closeItem();
      }
    });
  }
  if (veil) {
    veil.addEventListener("click", function () { if (active && !closing) closeItem(); });
  }

  window.addEventListener("keydown", function (e) {
    if (!active) return;
    if (e.key === "Escape" || e.key === "Esc") {
      if (current) {
        if (!closing) {
          e.stopPropagation();
          e.preventDefault();
          closeItem();
        } else {
          e.stopPropagation();
          e.preventDefault();
        }
      } else if (cabOpen && !moving) {
        e.stopPropagation();
        e.preventDefault();
        closeDoors();
      }
    }
  }, true);

  if (backBtn) {
    backBtn.addEventListener("click", function () {
      if (window.__room && window.__room.closeHall) window.__room.closeHall();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      var entry = document.querySelector('.entry[data-hall="music"]');
      if (entry && window.__room && window.__room.openHall) window.__room.openHall(entry);
    });
  }

  var rz = 0;
  window.addEventListener("resize", function () {
    if (!active) return;
    window.clearTimeout(rz);
    rz = window.setTimeout(function () {
      if (!active) return;
      fit();
      if (current) {
        card.style.transition = "none";
        card.style.transform = "translate(-50%, -50%) scale(1)";
        card.style.opacity = "1";
      }
    }, 60);
  });
  window.addEventListener("orientationchange", function () {
    if (active) window.setTimeout(fit, 200);
  });

  window.addEventListener("hall:open", function (e) {
    if (e.detail && e.detail.id === "best") enter();
  });
  window.addEventListener("hall:close", function (e) {
    if (e.detail && e.detail.id === "best") leave();
  });
})();
