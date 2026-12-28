/* ============================================================
   journal.js — 07｜影像志 · 长图日记
   照片按用户发送顺序逐字保留，不编造日期、地点、人物关系或手写文字；
   note 为用户提供的每张照片原始注释，逐字照录，不增删改写。
   开屏：雨雾玻璃上雨滴划过，雨迹凝成手写「影像志」后慢慢消散，照片再从四周汇聚；
   全部照片统一拍立得褪色暖调 + 细颗粒，回忆质感。
   ?preview&hall=journal&journal=intro|open|long|end|zoom
   ============================================================ */
(function () {
  "use strict";

  /* 59 张真实年度照片：按用户发送顺序；note 为用户提供的原始文字，逐字照录 */
  var PHOTOS = [
    { src: "assets/img/journal/p01.webp", w: 591, h: 788, note: "寒假我拿到了驾照！" },
    { src: "assets/img/journal/p02.webp", w: 474, h: 632, note: "开学把头发漂成了浅色，刚漂完是真好看，可惜太难维持。" },
    { src: "assets/img/journal/p03.webp", w: 481, h: 642, note: "谁还记得蜜雪冰城出过薄荷味的冰淇淋，我觉得还蛮好吃的。" },
    { src: "assets/img/journal/p04.webp", w: 731, h: 548, note: "樱花开了！可惜傻傻的只和物理学院门口的梅花合了照。" },
    { src: "assets/img/journal/p05.webp", w: 479, h: 638, note: "第一次去拼豆，战斗力超强。" },
    { src: "assets/img/journal/p06.webp", w: 404, h: 605, note: "参加学院的设计比赛，那时候还在用醒图搓海报哈哈。" },
    { src: "assets/img/journal/p07.webp", w: 428, h: 571, note: "参加学院的设计比赛，那时候还在用醒图搓海报哈哈。" },
    { src: "assets/img/journal/p08.webp", w: 624, h: 468, note: "看了我许可，似乎是26年第一部电影。" },
    { src: "assets/img/journal/p09.webp", w: 357, h: 476, note: "五一突然决定去北京找sjz玩，永远忘不了那个一起吹风唱歌的夜晚，我爱上了胆小鬼这首歌，北京也确实很文艺啊。" },
    { src: "assets/img/journal/p10.webp", w: 390, h: 293, note: "五一突然决定去北京找sjz玩，永远忘不了那个一起吹风唱歌的夜晚，我爱上了胆小鬼这首歌，北京也确实很文艺啊。" },
    { src: "assets/img/journal/p11.webp", w: 669, h: 502, note: "五一突然决定去北京找sjz玩，永远忘不了那个一起吹风唱歌的夜晚，我爱上了胆小鬼这首歌，北京也确实很文艺啊。" },
    { src: "assets/img/journal/p12.webp", w: 489, h: 652, note: "来到五月，非常难受但是需要复习考试的一天，谢谢dsr抛下复习陪我散心，这个天台见证了太多我的情绪。" },
    { src: "assets/img/journal/p13.webp", w: 561, h: 715, note: "五一和高中同学一起玩耍，非常开心，带着大家野餐逛武大，我又重新爱上了这里。" },
    { src: "assets/img/journal/p14.webp", w: 606, h: 404, note: "体舞！非常开心的一次排练旅程。" },
    { src: "assets/img/journal/p15.webp", w: 444, h: 593, note: "收到朋友们的关心，我知道了爱不是单一的品味。" },
    { src: "assets/img/journal/p16.webp", w: 452, h: 979, note: "在最破防的时候突然收到妹妹的消息，我完全非常想哭，最后暑假却也没见上面。" },
    { src: "assets/img/journal/p17.webp", w: 493, h: 657, note: "英语老师的幸运饼干，生活明朗，万物可爱。" },
    { src: "assets/img/journal/p18.webp", w: 561, h: 749, note: "临时起意某一天晚上在信操聊到凌晨又去吃海底捞，结果回来发现没带卡进不去宿舍TT。" },
    { src: "assets/img/journal/p19.webp", w: 522, h: 696, note: "特别好看的舞蹈！大家都好厉害。" },
    { src: "assets/img/journal/p20.webp", w: 494, h: 659, note: "学院剧社的自导大戏，也非常厉害，沉浸式观剧。" },
    { src: "assets/img/journal/p21.webp", w: 595, h: 794, note: "本年度第一次组舞，可惜学院格局太小舞台太破了。" },
    { src: "assets/img/journal/p22.webp", w: 410, h: 547, note: "五月和我的人生导师散了无数次步，每次聊完我都以为自己走出来了。" },
    { src: "assets/img/journal/p23.webp", w: 490, h: 871, note: "啥也不说了期末周我讨厌你，熬了人生第一个通宵。" },
    { src: "assets/img/journal/p24.webp", w: 496, h: 661, note: "裸考四级的来了，六级依然一套题都没做就去考了。" },
    { src: "assets/img/journal/p25.webp", w: 605, h: 807, note: "最后一英语节，也是人生最后一节。" },
    { src: "assets/img/journal/p26.webp", w: 633, h: 844, note: "暑假把头发染黑了，这是我最喜欢的造型，但是再也复刻不出来了。" },
    { src: "assets/img/journal/p27.webp", w: 554, h: 738, note: "大思政实践，度过了非常奇妙的三天。" },
    { src: "assets/img/journal/p28.webp", w: 756, h: 567, note: "去浏阳支教，遇到了很多可爱的小朋友，加了我微信现在还时不时和我聊天。" },
    { src: "assets/img/journal/p29.webp", w: 713, h: 535, note: "寒假还喂了一些小猫，不得不说这些猫太难找了。" },
    { src: "assets/img/journal/p30.webp", w: 1100, h: 284, note: "其实有一百五十多个小时，自从知道志愿时长不加综测之后我就开始了体验至上的生活观。" },
    { src: "assets/img/journal/p31.webp", w: 645, h: 860, note: "学了一学期PS也是小有成就了。" },
    { src: "assets/img/journal/p32.webp", w: 472, h: 629, note: "凌波门的日出。" },
    { src: "assets/img/journal/p33.webp", w: 469, h: 626, note: "帮dsr写论文的日子。" },
    { src: "assets/img/journal/p34.webp", w: 575, h: 431, note: "一个会议的志愿者，光去吃茶歇去了。" },
    { src: "assets/img/journal/p35.webp", w: 668, h: 890, note: "迎新志愿者，其实啥也没干。" },
    { src: "assets/img/journal/p36.webp", w: 490, h: 654, note: "这节课老师每天都带教具让我们看。" },
    { src: "assets/img/journal/p37.webp", w: 453, h: 680, note: "手搓招新海报。" },
    { src: "assets/img/journal/p38.webp", w: 400, h: 534, note: "中秋节月饼。" },
    { src: "assets/img/journal/p39.webp", w: 459, h: 612, note: "中秋节参加社团活动，会魔术好厉害。" },
    { src: "assets/img/journal/p40.webp", w: 494, h: 659, note: "一直非常想学吉他，很搞笑啊谁这样学。" },
    { src: "assets/img/journal/p41.webp", w: 592, h: 790, note: "急性肠胃炎半夜去医院，真的超级难受。" },
    { src: "assets/img/journal/p42.webp", w: 653, h: 435, note: "完成人生遗愿，在19岁跳kitsch。" },
    { src: "assets/img/journal/p43.webp", w: 861, h: 646, note: "金秋舞蹈，结束我甚至都没保留照片，只有这一张。" },
    { src: "assets/img/journal/p44.webp", w: 588, h: 785, note: "万圣节在桂操。" },
    { src: "assets/img/journal/p45.webp", w: 673, h: 505, note: "宿舍变得非常温馨，收到了大家的关心。" },
    { src: "assets/img/journal/p46.webp", w: 589, h: 785, note: "自己动手做一件衣服的感觉非常奇妙。" },
    { src: "assets/img/journal/p47.webp", w: 680, h: 510, note: "dsr生日。" },
    { src: "assets/img/journal/p48.webp", w: 642, h: 482, note: "国际文化节。" },
    { src: "assets/img/journal/p49.webp", w: 541, h: 721, note: "金秋服饰。" },
    { src: "assets/img/journal/p50.webp", w: 603, h: 803, note: "正式专业分流了，落子无悔吧。" },
    { src: "assets/img/journal/p51.webp", w: 1100, h: 382, note: "收到一些生日礼物。" },
    { src: "assets/img/journal/p52.webp", w: 566, h: 755, note: "生日和大家在民宿自己做饭聊天。" },
    { src: "assets/img/journal/p53.webp", w: 628, h: 471, note: "学会了麻将！" },
    { src: "assets/img/journal/p54.webp", w: 734, h: 734, note: "抓住秋天的尾巴，谁能想到那一天二十多度我出门是光腿穿裙子第二天就下雪了。" },
    { src: "assets/img/journal/p55.webp", w: 644, h: 483, note: "武汉下雪啦！弥补去年没看到雪的遗憾。" },
    { src: "assets/img/journal/p56.webp", w: 801, h: 601, note: "忙里偷闲去看了电影，真的是非常震撼的故事。" },
    { src: "assets/img/journal/p57.webp", w: 715, h: 477, note: "参加了数院的元旦晚会，跳了thirsty。" },
    { src: "assets/img/journal/p58.webp", w: 633, h: 844, note: "圣诞节收到了不太熟的同学的礼物，非常感动。" },
    { src: "assets/img/journal/p59.webp", w: 1206, h: 1998, note: "去了青岛发的作品小火了一下，也是体会到当网红的感觉。" }
  ];

  /* 开屏窗上 10 张：起初全部在画面外，从四周向内聚集；
     落点经 layoutOpen() 约束在手机窗内，整张相纸完整可见，不裁边 */
  var OPEN = [
    { i: 3,  x: "3%",  y: "2%",  w: "44%", r: "-7deg",   ir: "-16deg", ix: "-340px", iy: "-260px", z: 3, d: "0.05s" },
    { i: 2,  x: "52%", y: "2%",  w: "43%", r: "6deg",    ir: "14deg",  ix: "340px",  iy: "-270px", z: 2, d: "0.14s" },
    { i: 4,  x: "3%",  y: "62%", w: "42%", r: "8deg",    ir: "18deg",  ix: "-350px", iy: "280px",  z: 4, d: "0.24s" },
    { i: 19, x: "53%", y: "60%", w: "43%", r: "-6deg",   ir: "-15deg", ix: "350px",  iy: "270px",  z: 5, d: "0.33s" },
    { i: 10, x: "22%", y: "22%", w: "46%", r: "-2.5deg", ir: "10deg",  ix: "-20px",  iy: "-320px", z: 6, d: "0.42s" },
    { i: 31, x: "8%",  y: "33%", w: "42%", r: "3deg",    ir: "-12deg", ix: "-300px", iy: "40px",   z: 3, d: "0.51s" },
    { i: 42, x: "50%", y: "32%", w: "45%", r: "-4deg",   ir: "13deg",  ix: "320px",  iy: "30px",   z: 5, d: "0.60s" },
    { i: 53, x: "25%", y: "70%", w: "40%", r: "5deg",    ir: "-14deg", ix: "0px",    iy: "330px",  z: 2, d: "0.69s" },
    { i: 54, x: "28%", y: "48%", w: "42%", r: "-3deg",   ir: "12deg",  ix: "-260px", iy: "210px",  z: 4, d: "0.78s" },
    { i: 57, x: "46%", y: "45%", w: "42%", r: "2deg",    ir: "-11deg", ix: "260px",  iy: "-200px", z: 6, d: "0.87s" }
  ];

  /* 结尾散开的最后几张（取长卷末尾的真实照片，不新增虚构图） */
  var SCATTER = [
    { i: 53, x: "4%",   y: "4%",   w: "43%", r: "-6deg",  dx: "-180px", dy: "-170px", dr: "-10deg" },
    { i: 54, x: "53%",  y: "12%",  w: "42%", r: "5deg",   dx: "190px",  dy: "-150px", dr: "9deg" },
    { i: 55, x: "20%",  y: "34%",  w: "46%", r: "-2deg",  dx: "-40px",  dy: "-200px", dr: "-6deg" },
    { i: 56, x: "50%",  y: "56%",  w: "44%", r: "4deg",   dx: "170px",  dy: "-120px", dr: "8deg" },
    { i: 57, x: "10%",  y: "62%",  w: "45%", r: "-5deg",  dx: "-170px", dy: "-90px",  dr: "-8deg" }
  ];

  var root = document.getElementById("journal");
  if (!root) return;
  var scrollEl = document.getElementById("journalScroll");
  var openWall = document.getElementById("jOpenWall");
  var groupsEl = document.getElementById("jGroups");
  var scatterEl = document.getElementById("jScatter");
  var endEl = document.getElementById("jEnd");
  var viewer = document.getElementById("jViewer");
  var stage = document.getElementById("jViewerStage");
  var canvas = document.getElementById("jRain");
  var nextBtn = document.getElementById("jNext");

  var params;
  try { params = new URLSearchParams(window.location.search); }
  catch (e) { params = { has: function () { return false; }, get: function () { return null; } }; }
  var previewMode = params.has("preview");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var still = previewMode || reduceMotion;

  var active = false;
  var viewing = false;
  var savedScroll = 0;
  var previewApply = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  /* ---------------- 拍立得相纸 ---------------- */
  function polaroid(idx, o, extra, noNote) {
    var p = PHOTOS[idx];
    if (!p) return "";
    var st = "--x:" + o.x + ";--y:" + o.y + ";--w:" + o.w + ";--r:" + o.r + ";--z:" + (o.z || 2) + ";";
    if (o.ix) st += "--ix:" + o.ix + ";";
    if (o.iy) st += "--iy:" + o.iy + ";";
    if (o.ir) st += "--ir:" + o.ir + ";";
    if (o.d)  st += "--d:" + o.d + ";";
    if (o.dx) st += "--dx:" + o.dx + ";";
    if (o.dy) st += "--dy:" + o.dy + ";";
    if (o.dr) st += "--dr:" + o.dr + ";";
    if (o.sd) st += "--sd:" + o.sd + ";--sdel:" + (o.sdel || "0s") + ";";
    var cls = "jpol" + (extra ? " " + extra : "") + (o.breeze ? " is-breeze" : "");
    return '<button class="' + cls + '" type="button" data-p="' + idx + '" style="' + st + '" ' +
      'aria-label="拍立得照片 ' + pad(idx + 1) + ' · 点击放大查看">' +
      '<span class="jpol__in">' +
        '<span class="jpol__win" style="aspect-ratio:' + p.w + '/' + p.h + '"><img src="' + esc(p.src) + '" alt="" decoding="async"></span>' +
        (noNote ? "" : '<span class="jpol__cap">' + esc(p.note || "") + '</span>') +
      '</span>' +
    '</button>';
  }

  /* ---------------- 开屏：10 张自由散落 ---------------- */
  /* 开屏 10 张保持纯照片：首页不显示文字注释 */
  openWall.innerHTML = OPEN.map(function (o) { return polaroid(o.i, o, "", true); }).join("");
  scatterEl.innerHTML = SCATTER.map(function (o, k) {
    return polaroid(o.i, { x: o.x, y: o.y, w: o.w, r: o.r, dx: o.dx, dy: o.dy, dr: o.dr, z: 2 + k });
  }).join("");

  /* 开屏落点：把每张相纸（含倾斜后的外接框）完整收进手机窗，不裁掉任何一边 */
  function layoutOpen() {
    var W = openWall.clientWidth, H = openWall.clientHeight;
    if (!W || !H) return;
    var cards = openWall.querySelectorAll(".jpol");
    OPEN.forEach(function (o, k) {
      var c = cards[k];
      if (!c) return;
      var cw = c.offsetWidth, ch = c.offsetHeight;
      var rad = Math.abs(parseFloat(o.r) || 0) * Math.PI / 180;
      /* 旋转中心在 50% 58%，外接框按此留足余量 */
      var hw = (cw * Math.cos(rad) + ch * Math.sin(rad)) / 2 + ch * 0.08 * Math.sin(rad) + 5;
      var hh = (cw * Math.sin(rad) + ch * Math.cos(rad)) / 2 + 5;
      var cx = parseFloat(o.x) / 100 * W + cw / 2;
      var cy = parseFloat(o.y) / 100 * H + ch / 2;
      cx = Math.max(hw, Math.min(W - hw, cx));
      cy = Math.max(hh, Math.min(H - hh, cy));
      c.style.left = (cx - cw / 2).toFixed(1) + "px";
      c.style.top = (cy - ch / 2).toFixed(1) + "px";
    });
  }
  layoutOpen();

  /* ---------------- 长卷：按发送顺序，每组三张，一屏自然放三张，非网格 ---------------- */
  /* 每组三张，左右两侧都有照片，高低错落、自然交叠 */
  var PATTERN = [
    [ { x: 5,  yk: 0 },    { x: 50, yk: 0.38 }, { x: 13, yk: 1.55 } ],
    [ { x: 47, yk: 0 },    { x: 5,  yk: 0.56 }, { x: 44, yk: 1.66 } ],
    [ { x: 7,  yk: 0 },    { x: 48, yk: 0.86 }, { x: 5,  yk: 1.76 } ],
    [ { x: 44, yk: 0 },    { x: 6,  yk: 0.94 }, { x: 49, yk: 1.84 } ]
  ];
  var groups = [];
  (function buildGroups() {
    var k = 0, gi = 0;
    while (k < PHOTOS.length) {
      var pat = PATTERN[gi % PATTERN.length];
      var n = Math.min(3, PHOTOS.length - k);
      var items = [];
      for (var j = 0; j < n; j++) {
        var slot = pat[j];
        var idx = k + j;
        var r = ((idx * 17 + gi * 5) % 11) - 5;
        if (r === 0) r = 2;
        items.push({
          i: idx,
          x: (slot.x + ((idx * 7) % 5) - 2) + "%",
          yk: slot.yk,
          w: 38,
          r: r + "deg",
          z: 2 + ((idx + j) % 5),
          breeze: idx % 4 === 1,
          sd: (8 + (idx % 5)) + "s",
          sdel: (idx % 7) * -1.1 + "s"
        });
      }
      groups.push(items);
      k += 3; gi++;
    }
  })();

  groupsEl.innerHTML = groups.map(function (items) {
    return '<div class="jgroup">' + items.map(function (o) { return polaroid(o.i, o); }).join("") + '</div>';
  }).join("");

  var groupEls = Array.prototype.slice.call(groupsEl.querySelectorAll(".jgroup"));
  var groupCards = groupEls.map(function (g) { return Array.prototype.slice.call(g.querySelectorAll(".jpol")); });

  function layoutGroups() {
    var W = Math.min(window.innerWidth || 390, 430);
    var H = window.innerHeight || 844;
    var targetH = Math.max(185, Math.min(255, H * 0.265));
    groupEls.forEach(function (gEl, gi) {
      var items = groups[gi];
      var cards = groupCards[gi];
      var maxH = 0;
      items.forEach(function (o, j) {
        var p = PHOTOS[o.i];
        var ar = p.h / p.w;
        var scale = 0.9 + ((o.i * 7) % 5) * 0.05;
        var xPct = parseFloat(o.x) || 0;
        var frac = (targetH * scale) / (W * (ar + 0.34));
        /* 按左右落点反向约束相纸宽度，保证整张相纸（含倾斜余量）不被窗边截掉 */
        var maxByX = (96 - xPct) / 100;
        frac = Math.max(0.24, Math.min(0.54, maxByX, frac));
        var ypx = Math.round(targetH * o.yk);
        cards[j].style.setProperty("--w", (frac * 100).toFixed(1) + "%");
        cards[j].style.setProperty("--y", ypx + "px");
        /* 相纸高度已由 .jpol__win 的 aspect-ratio 确定，按实测高度算组高，不再截断底部 */
        maxH = Math.max(maxH, ypx + (cards[j].offsetHeight || targetH * scale));
      });
      gEl.style.setProperty("--gh", Math.round(maxH + Math.max(20, H * 0.028)) + "px");
    });
  }
  layoutGroups();
  /* 手写注释字体到位后行高可能变化，重新量一次组高与开屏落点 */
  function relayout() { layoutOpen(); layoutGroups(); }
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(relayout);
  }
  window.setTimeout(relayout, 600);

  /* ---------------- 滚动显现 ---------------- */
  var lazyCards = Array.prototype.slice.call(groupsEl.querySelectorAll(".jpol"));
  if (still || !("IntersectionObserver" in window)) {
    lazyCards.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (item) {
        if (item.isIntersecting) { item.target.classList.add("in"); io.unobserve(item.target); }
      });
    }, { root: scrollEl, rootMargin: "0px 0px -3% 0px", threshold: 0.04 });
    lazyCards.forEach(function (el) { io.observe(el); });
  }

  var endIO = null;
  if ("IntersectionObserver" in window) {
    endIO = new IntersectionObserver(function (list) {
      list.forEach(function (item) {
        if (item.isIntersecting) {
          endEl.classList.add("is-dispersed");
          if (endIO) endIO.unobserve(item.target);
        }
      });
    }, { root: scrollEl, threshold: 0.14 });
    endIO.observe(endEl);
  } else {
    endEl.classList.add("is-dispersed");
  }

  /* ---------------- 窗外季节 / 玻璃天气：随滚动连续变化 ---------------- */
  var sceneEls = Array.prototype.slice.call(root.querySelectorAll(".jscene"));
  var lastScene = "rain";
  function setScene(name) {
    if (name === lastScene) return;
    lastScene = name;
    sceneEls.forEach(function (el) {
      el.classList.toggle("is-on", el.getAttribute("data-scene") === name);
    });
  }
  function lerp(a, b, t) { return a + (b - a) * Math.max(0, Math.min(1, t)); }
  function weatherAt(p) {
    /* 雨 → 春 → 夏 → 秋 → 冬 → 渐亮；同一季节共享同一段窗外风景 */
    var scene = p < 0.10 ? "rain" : p < 0.36 ? "spring" : p < 0.62 ? "summer" : p < 0.84 ? "autumn" : "winter";
    var rain = 1, fog = 0.40, light = 0;
    if (p < 0.12) { rain = lerp(1, 0.52, p / 0.12); fog = lerp(0.40, 0.30, p / 0.12); }
    else if (p < 0.36) { var t = (p - 0.12) / 0.24; rain = lerp(0.52, 0.26, t); fog = lerp(0.30, 0.20, t); }
    else if (p < 0.62) { var t2 = (p - 0.36) / 0.26; rain = lerp(0.26, 0.14, t2); fog = lerp(0.20, 0.14, t2); }
    else if (p < 0.84) { var t3 = (p - 0.62) / 0.22; rain = lerp(0.14, 0.34, t3); fog = lerp(0.14, 0.26, t3); }
    else {
      var t4 = (p - 0.84) / 0.16;
      rain = lerp(0.34, 0, t4); fog = lerp(0.26, 0.02, t4); light = lerp(0, 0.78, t4);
    }
    return { scene: scene, rain: rain, fog: fog, light: light };
  }
  var wx = weatherAt(0);
  function applyWeather(w, p) {
    setScene(w.scene);
    root.style.setProperty("--j-fog", w.fog.toFixed(3));
    root.style.setProperty("--j-light", w.light.toFixed(3));
    root.style.setProperty("--j-rain-op", Math.max(0.08, w.rain).toFixed(3));
    sceneEls.forEach(function (el) { el.style.setProperty("--jy", Math.round(-34 + p * 68) + "px"); });
    wx = w;
  }

  /* ---------------- 真实玻璃雨滴：Canvas ---------------- */
  var ctx = canvas ? canvas.getContext("2d") : null;
  var CW = 390, CH = 844, dpr = 1;
  var drops = [], streams = [], randSeed = 2026;
  function rnd() { randSeed = (randSeed * 1664525 + 1013904223) >>> 0; return randSeed / 4294967296; }
  function sizeCanvas() {
    if (!canvas || !ctx) return;
    var box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    CW = box.width; CH = box.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(CW * dpr);
    canvas.height = Math.round(CH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedDrops();
    drawRain(0);
  }
  function seedDrops() {
    randSeed = 20261227;
    drops = []; streams = [];
    for (var i = 0; i < 72; i++) {
      drops.push({ x: rnd() * CW, y: rnd() * CH, r: 1.3 + rnd() * 3.6, a: 0.42 + rnd() * 0.5 });
    }
    for (var j = 0; j < 16; j++) {
      streams.push({ x: 12 + rnd() * (CW - 24), y: rnd() * CH, r: 2 + rnd() * 2.8, v: 9 + rnd() * 22, trail: [], wait: rnd() * 2.6 });
    }
  }
  function droplet(x, y, r, a, trail) {
    /* 水珠下缘暗折射 + 左上高光，避免廉价白圆点 */
    if (trail && trail.length > 1) {
      ctx.beginPath();
      ctx.moveTo(trail[0].x, trail[0].y);
      for (var k = 1; k < trail.length; k++) ctx.lineTo(trail[k].x, trail[k].y);
      ctx.strokeStyle = "rgba(232,240,238," + (0.14 * a).toFixed(3) + ")";
      ctx.lineWidth = Math.max(0.6, r * 0.62);
      ctx.lineCap = "round";
      ctx.stroke();
    }
    var g = ctx.createRadialGradient(x - r * 0.28, y - r * 0.34, r * 0.1, x, y + r * 0.18, r * 1.25);
    g.addColorStop(0, "rgba(255,255,255," + (0.48 * a).toFixed(3) + ")");
    g.addColorStop(0.45, "rgba(232,242,240," + (0.14 * a).toFixed(3) + ")");
    g.addColorStop(0.82, "rgba(42,52,52," + (0.18 * a).toFixed(3) + ")");
    g.addColorStop(1, "rgba(42,52,52,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 1.12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255," + (0.5 * a).toFixed(3) + ")";
    ctx.beginPath();
    ctx.arc(x - r * 0.3, y - r * 0.36, Math.max(0.35, r * 0.2), 0, Math.PI * 2);
    ctx.fill();
  }
  function drawRain(dt) {
    if (!ctx) return;
    ctx.clearRect(0, 0, CW, CH);
    var inten = wx.rain;
    var n = Math.round(drops.length * Math.max(0.12, inten));
    for (var i = 0; i < n; i++) droplet(drops[i].x, drops[i].y, drops[i].r, drops[i].a * (0.45 + 0.55 * inten));
    if (dt > 0 && inten > 0.02) {
      for (var j = 0; j < streams.length; j++) {
        var s = streams[j];
        if (s.wait > 0) { s.wait -= dt; continue; }
        s.y += s.v * dt * (0.5 + 0.6 * inten);
        s.trail.push({ x: s.x, y: s.y });
        if (s.trail.length > 26) s.trail.shift();
        /* 汇聚：经过静态水珠时吸收并略微加速 */
        for (var q = 0; q < drops.length; q++) {
          var d = drops[q];
          if (Math.abs(d.x - s.x) < s.r + d.r + 2 && Math.abs(d.y - s.y) < s.r + d.r + 2) {
            s.r = Math.min(4.6, s.r + d.r * 0.16);
            s.v = Math.min(44, s.v + 1.4);
            d.y = -20; d.x = rnd() * CW;
          }
        }
        if (s.y > CH + 30) { s.y = -20 - rnd() * 80; s.x = 12 + rnd() * (CW - 24); s.trail = []; s.r = 1.8 + rnd() * 2.6; s.v = 9 + rnd() * 22; }
      }
    }
    var ms = Math.round(streams.length * Math.max(0.1, inten));
    for (var m = 0; m < ms; m++) {
      var st = streams[m];
      droplet(st.x, st.y, st.r, 0.62 * (0.45 + 0.55 * inten), st.trail);
    }
  }

  var raf = 0, lastT = 0;
  function tick(now) {
    if (!active || document.hidden || still) { raf = 0; return; }
    var dt = lastT ? Math.min(0.06, (now - lastT) / 1000) : 0.016;
    lastT = now;
    drawRain(dt);
    raf = window.requestAnimationFrame(tick);
  }
  function startRain() {
    if (raf || !active || still || document.hidden) return;
    lastT = 0;
    raf = window.requestAnimationFrame(tick);
  }
  function stopRain() {
    if (raf) window.cancelAnimationFrame(raf);
    raf = 0;
  }

  /* ---------------- 开屏雨雾玻璃：雨迹凝成手写「影像志」 ---------------- */
  var introEl = document.getElementById("jIntro");
  var introCanvas = document.getElementById("jIntroCanvas");
  var ic = introCanvas ? introCanvas.getContext("2d") : null;
  var IW = 390, IH = 844, idpr = 1;
  var introRaf = 0, introT0 = 0, introDone = false, introFreeze = false, introFreezeAt = 1.62;
  var glyphCv = null, revealCv = null, textCv = null, noiseTile = null;
  var glyphPts = [], introTrails = [], introAmbient = [];

  function irnd(seedObj) {
    seedObj.s = (seedObj.s * 1664525 + 1013904223) >>> 0;
    return seedObj.s / 4294967296;
  }
  function makeCanvas(w, h) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c;
  }
  function buildNoise() {
    if (noiseTile) return;
    noiseTile = makeCanvas(128, 128);
    var nc = noiseTile.getContext("2d");
    var img = nc.createImageData(128, 128), d = img.data, rr = { s: 20261228 };
    for (var i = 0; i < d.length; i += 4) {
      var v = 96 + Math.floor(irnd(rr) * 110);
      d[i] = v; d[i + 1] = v; d[i + 2] = v;
      d[i + 3] = Math.floor(irnd(rr) * 34);
    }
    nc.putImageData(img, 0, 0);
  }

  /* 把手写「影像志」栅格化成雨滴要经过的点：从左到右、略带自上而下的笔顺 */
  function buildGlyph() {
    if (!ic) return;
    var cw = Math.max(1, Math.round(IW * idpr)), ch = Math.max(1, Math.round(IH * idpr));
    glyphCv = makeCanvas(cw, ch);
    revealCv = makeCanvas(cw, ch);
    textCv = makeCanvas(cw, ch);
    var gc = glyphCv.getContext("2d");
    gc.setTransform(idpr, 0, 0, idpr, 0, 0);
    gc.clearRect(0, 0, IW, IH);
    var hand = getComputedStyle(root).getPropertyValue("--f-hand").trim() || "ChenYuluoyan, Kaiti SC, serif";
    var fs = Math.min(IW * 0.275, 112);
    var chars = ["影", "像", "志"], rots = [-0.055, 0.032, -0.042];
    gc.font = "400 " + fs.toFixed(0) + "px " + hand;
    gc.textAlign = "center";
    gc.textBaseline = "middle";
    gc.fillStyle = "#ffffff";
    for (var i = 0; i < chars.length; i++) {
      gc.save();
      gc.translate(IW / 2 + (i - 1) * fs * 1.03, IH * 0.455 + (i === 1 ? 5 : 0));
      gc.rotate(rots[i]);
      gc.fillText(chars[i], 0, 0);
      gc.restore();
    }
    var data = gc.getImageData(0, 0, cw, ch).data;
    var step = Math.max(3, Math.round(5 * idpr));
    var pts = [], rr = { s: 20261228 + Math.round(IW) };
    for (var y = 0; y < ch; y += step) {
      for (var x = 0; x < cw; x += step) {
        if (data[(y * cw + x) * 4 + 3] > 110) {
          pts.push({
            x: x / idpr + (irnd(rr) - 0.5) * 3,
            y: y / idpr + (irnd(rr) - 0.5) * 3,
            k: irnd(rr)
          });
        }
      }
    }
    /* 左→右、略带上→下的书写感，同列内轻微打散，像雨痕顺笔势游走 */
    pts.sort(function (a, b) {
      var ba = Math.floor(a.x / (fs * 0.42)), bb = Math.floor(b.x / (fs * 0.42));
      if (ba !== bb) return ba - bb;
      return (a.y + a.k * fs * 0.9) - (b.y + b.k * fs * 0.9);
    });
    glyphPts = pts.map(function (p, k) {
      var at = 0.18 + (k / Math.max(1, pts.length - 1)) * 1.02;
      return {
        x: p.x, y: p.y, at: at, dur: 0.26 + p.k * 0.14,
        sx: p.x + (p.k - 0.5) * 22,
        sy: p.y - (26 + p.k * 34)
      };
    });
    /* 玻璃上的环境雨丝：与文字雨痕一同滑落 */
    var ar = { s: 20261230 + Math.round(IW) };
    introAmbient = [];
    for (var j = 0; j < 34; j++) {
      introAmbient.push({
        x: 10 + irnd(ar) * (IW - 20),
        y0: -40 + irnd(ar) * (IH * 0.72),
        at: 0.04 + irnd(ar) * 1.45,
        v: 210 + irnd(ar) * 280,
        r: 1.4 + irnd(ar) * 2.5,
        len: 32 + irnd(ar) * 90
      });
    }
  }

  function sizeIntro() {
    if (!introCanvas || !ic) return;
    var box = introEl.getBoundingClientRect();
    if (!box.width || !box.height) return;
    IW = box.width; IH = box.height;
    idpr = Math.min(window.devicePixelRatio || 1, 2);
    introCanvas.width = Math.round(IW * idpr);
    introCanvas.height = Math.round(IH * idpr);
    ic.setTransform(idpr, 0, 0, idpr, 0, 0);
    buildNoise();
    buildGlyph();
  }

  function easeOut(t) { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 3); }
  function ramp(t, a, b) { return Math.max(0, Math.min(1, (t - a) / (b - a))); }

  /* 绘制某一时刻的雨雾玻璃：t 单位为秒；冻结预览直接给固定 t */
  function renderIntro(t) {
    if (!ic || !glyphCv) return;
    var fogA = 1 - ramp(t, 2.28, 3.14);
    var textA = ramp(t, 0.22, 0.52) * (1 - ramp(t, 1.90, 2.66));
    var rc = revealCv.getContext("2d");
    var tc = textCv.getContext("2d");
    rc.setTransform(1, 0, 0, 1, 0, 0);
    rc.clearRect(0, 0, revealCv.width, revealCv.height);
    rc.setTransform(idpr, 0, 0, idpr, 0, 0);
    rc.lineCap = "round";
    rc.lineJoin = "round";
    var brush = Math.max(9, Math.min(IW * 0.034, 13.5));

    /* 文字雨痕：每一滴从笔划上方滑到目标点，沿途留下水迹 */
    for (var i = 0; i < glyphPts.length; i++) {
      var p = glyphPts[i];
      if (t < p.at) continue;
      var u = easeOut((t - p.at) / p.dur);
      var hx = p.sx + (p.x - p.sx) * u;
      var hy = p.sy + (p.y - p.sy) * u;
      rc.strokeStyle = "rgba(255,255,255,0.9)";
      rc.lineWidth = brush;
      rc.beginPath(); rc.moveTo(p.sx, p.sy); rc.lineTo(hx, hy); rc.stroke();
      rc.fillStyle = "rgba(255,255,255,0.75)";
      rc.beginPath(); rc.arc(hx, hy, brush * 0.52, 0, Math.PI * 2); rc.fill();
    }

    /* 1. 雾气底：灰蓝雨雾 + 凝结颗粒 */
    ic.globalCompositeOperation = "source-over";
    ic.globalAlpha = Math.max(0.001, fogA * (0.35 + 0.65 * ramp(t, 0, 0.34)));
    var g = ic.createLinearGradient(0, 0, 0, IH);
    g.addColorStop(0, "#bcc7c6");
    g.addColorStop(0.44, "#aab7b7");
    g.addColorStop(1, "#98a6a7");
    ic.fillStyle = g;
    ic.fillRect(0, 0, IW, IH);
    var bloom = ic.createRadialGradient(IW * 0.5, IH * 0.42, 10, IW * 0.5, IH * 0.42, IW * 0.82);
    bloom.addColorStop(0, "rgba(242,247,245,0.34)");
    bloom.addColorStop(1, "rgba(242,247,245,0)");
    ic.fillStyle = bloom;
    ic.fillRect(0, 0, IW, IH);
    ic.globalAlpha = Math.max(0.001, fogA * 0.42);
    ic.fillStyle = ic.createPattern(noiseTile, "repeat");
    ic.fillRect(0, 0, IW, IH);

    /* 2. 雨痕划开雾气：destination-out 擦出清透水线，露出后面的雨窗 */
    ic.globalCompositeOperation = "destination-out";
    ic.lineCap = "round";
    for (var j = 0; j < introAmbient.length; j++) {
      var s = introAmbient[j];
      if (t < s.at) continue;
      var dt = t - s.at;
      var yHead = Math.min(IH + 60, s.y0 + s.v * dt);
      var yTail = Math.max(s.y0, yHead - s.len);
      ic.globalAlpha = Math.max(0.001, 0.58 * fogA);
      ic.lineWidth = s.r * 2.3;
      ic.strokeStyle = "#000";
      ic.beginPath(); ic.moveTo(s.x, yTail); ic.lineTo(s.x, yHead); ic.stroke();
      ic.globalAlpha = Math.max(0.001, 0.72 * fogA);
      ic.beginPath(); ic.arc(s.x, yHead, s.r * 1.35, 0, Math.PI * 2); ic.fill();
    }
    for (var k = 0; k < glyphPts.length; k++) {
      var q = glyphPts[k];
      if (t < q.at) continue;
      var uq = easeOut((t - q.at) / q.dur);
      ic.globalAlpha = Math.max(0.001, 0.36 * fogA);
      ic.lineWidth = 2.8;
      ic.strokeStyle = "#000";
      ic.beginPath();
      ic.moveTo(q.sx, q.sy);
      ic.lineTo(q.sx + (q.x - q.sx) * uq, q.sy + (q.y - q.sy) * uq);
      ic.stroke();
    }
    /* 字形处再薄薄擦开一层，像水汽被指尖/水流拂过 */
    ic.globalAlpha = Math.max(0.001, textA * 0.32 * fogA);
    ic.drawImage(revealCv, 0, 0, IW, IH);

    /* 3. 水线高光 + 雨迹凝成的手写「影像志」 */
    ic.globalCompositeOperation = "source-over";
    for (var m = 0; m < introAmbient.length; m++) {
      var a = introAmbient[m];
      if (t < a.at) continue;
      var adt = t - a.at;
      var ay = Math.min(IH + 60, a.y0 + a.v * adt);
      var atail = Math.max(a.y0, ay - a.len);
      ic.globalAlpha = Math.max(0.001, 0.26 * fogA);
      ic.strokeStyle = "#f7fbfa";
      ic.lineWidth = Math.max(0.7, a.r * 0.55);
      ic.beginPath(); ic.moveTo(a.x - a.r * 0.35, atail); ic.lineTo(a.x - a.r * 0.35, ay); ic.stroke();
      ic.fillStyle = "rgba(255,255,255,0.5)";
      ic.beginPath(); ic.arc(a.x - a.r * 0.35, ay - a.r * 0.3, Math.max(0.5, a.r * 0.32), 0, Math.PI * 2); ic.fill();
    }
    if (textA > 0.002) {
      tc.setTransform(1, 0, 0, 1, 0, 0);
      tc.clearRect(0, 0, textCv.width, textCv.height);
      tc.globalCompositeOperation = "source-over";
      tc.drawImage(glyphCv, 0, 0);
      tc.globalCompositeOperation = "destination-in";
      tc.drawImage(revealCv, 0, 0);
      tc.globalCompositeOperation = "source-over";
      ic.globalAlpha = Math.max(0.001, textA * fogA);
      ic.shadowColor = "rgba(32,44,44,0.36)";
      ic.shadowBlur = 5;
      ic.shadowOffsetY = 1.5;
      ic.drawImage(textCv, 0, 0, IW, IH);
      ic.shadowBlur = 0;
      ic.shadowOffsetY = 0;
      /* 水色微光，让字迹像湿痕而非印刷字 */
      ic.globalAlpha = Math.max(0.001, textA * fogA * 0.36);
      ic.globalCompositeOperation = "lighter";
      ic.drawImage(textCv, 0, 0, IW, IH);
      ic.globalCompositeOperation = "source-over";
    }
    ic.globalAlpha = 1;
    introEl.style.opacity = fogA.toFixed(3);
  }

  function stopIntro() {
    if (introRaf) window.cancelAnimationFrame(introRaf);
    introRaf = 0;
    introDone = true;
    if (introEl) introEl.style.opacity = "0";
    root.classList.remove("is-intro");
  }
  function introTick(now) {
    if (!active || document.hidden) { introRaf = 0; return; }
    var t = (now - introT0) / 1000;
    renderIntro(t);
    if (!introDone && t >= 2.52) {
      introDone = true;
      root.classList.remove("is-intro");
      void openWall.offsetWidth;
      root.classList.add("is-in");
    }
    if (t >= 3.20) { stopIntro(); return; }
    introRaf = window.requestAnimationFrame(introTick);
  }
  function startIntro() {
    if (!introEl || !ic) return false;
    stopIntro();
    introDone = false;
    root.classList.add("is-intro");
    root.classList.remove("is-in");
    scrollEl.scrollTop = 0;
    layoutOpen();
    applyWeather(weatherAt(0), 0);
    sizeCanvas();
    startRain();
    sizeIntro();
    introT0 = performance.now();
    renderIntro(0);
    introRaf = window.requestAnimationFrame(introTick);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        if (active && root.classList.contains("is-intro")) {
          sizeIntro();
          renderIntro(Math.min(2.5, (performance.now() - introT0) / 1000));
        }
      });
    }
    return true;
  }

  /* ---------------- 滚动驱动 ---------------- */
  var scrollRaf = 0;
  function onScroll() {
    if (scrollRaf) return;
    scrollRaf = window.requestAnimationFrame(function () {
      scrollRaf = 0;
      var max = Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
      var p = Math.max(0, Math.min(1, scrollEl.scrollTop / max));
      applyWeather(weatherAt(p), p);
    });
  }
  if (scrollEl) scrollEl.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- 照片放大查看：不覆盖长卷、恢复滚动位置 ---------------- */
  function openViewer(card) {
    if (viewing || !card || !viewer || !stage) return;
    savedScroll = scrollEl.scrollTop;
    viewing = true;
    var clone = card.cloneNode(true);
    clone.classList.add("is-viewed");
    clone.classList.remove("in", "is-breeze");
    stage.innerHTML = "";
    stage.appendChild(clone);
    root.classList.add("is-viewing");
    viewer.hidden = false;
    /* 含手写注释的相纸可能更高：按可用视口等比缩小，避免上下被裁或压住提示 */
    var vw = window.innerWidth || 390, vh = window.innerHeight || 844;
    function fitViewer() {
      var cw = clone.offsetWidth, ch = clone.offsetHeight;
      if (!cw || !ch) return false;
      var sc = Math.min(1, (vw * 0.94) / cw, (vh - 96) / ch);
      if (sc < 1) clone.style.setProperty("--vs", sc.toFixed(3));
      return true;
    }
    /* 展厅翻开转场完成前尺寸为 0，用 ResizeObserver 等相纸真正有了布局再量 */
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { if (fitViewer()) ro.disconnect(); });
      ro.observe(clone);
      window.setTimeout(function () { ro.disconnect(); }, 3000);
    }
    window.requestAnimationFrame(function () {
      fitViewer();
      viewer.classList.add("is-on");
    });
  }
  function closeViewer() {
    if (!viewing || !viewer) return false;
    viewing = false;
    viewer.classList.remove("is-on");
    root.classList.remove("is-viewing");
    scrollEl.scrollTop = savedScroll;
    window.setTimeout(function () {
      if (!viewing) { viewer.hidden = true; stage.innerHTML = ""; }
    }, still ? 0 : 460);
    return true;
  }
  function stillFromEvent(e) {
    var t = e && e.target && e.target.closest ? e.target.closest(".jpol") : null;
    return t ? t : null;
  }
  scrollEl.addEventListener("click", function (e) {
    var card = stillFromEvent(e);
    if (card) openViewer(card);
  });
  if (viewer) viewer.addEventListener("click", closeViewer);
  window.addEventListener("keydown", function (e) {
    if (!active || !viewing) return;
    if (e.key === "Escape" || e.key === "Esc") {
      e.preventDefault(); e.stopPropagation(); closeViewer();
    }
  }, true);

  /* ---------------- 入口 / 出口 ---------------- */
  var backBtn = root.querySelector("[data-back]");
  if (backBtn) backBtn.addEventListener("click", function () {
    if (window.__room && window.__room.closeHall) window.__room.closeHall();
  });
  if (nextBtn) nextBtn.addEventListener("click", function () {
    var target = document.querySelector('.entry[data-hall="letter"]');
    if (target && window.__room && window.__room.openHall) window.__room.openHall(target);
  });
  window.addEventListener("hall:open", function (e) {
    if (!e.detail || e.detail.id !== "journal") return;
    active = true;
    if (introFreeze) {
      root.classList.add("is-intro", "is-still");
      root.classList.remove("is-in");
      sizeIntro();
      renderIntro(introFreezeAt);
      return;
    }
    if (!previewMode && !reduceMotion && startIntro()) {
      /* 雨雾玻璃 → 雨迹手写「影像志」→ 消散 → 照片从四周汇聚（由 introTick 触发 is-in） */
      return;
    }
    root.classList.remove("is-in", "is-intro");
    if (!previewMode) scrollEl.scrollTop = 0;
    layoutOpen();
    /* 先让「照片在画面外」的初始态落盘，再触发聚集动画，确保每次进入都完整播放 */
    void openWall.offsetWidth;
    root.classList.add("is-in");
    var pp = scrollEl.scrollTop / Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
    applyWeather(weatherAt(pp), pp);
    if (previewApply) previewApply();
    sizeCanvas();
    startRain();
  });
  window.addEventListener("hall:close", function (e) {
    if (!e.detail || e.detail.id !== "journal") return;
    active = false;
    if (!introFreeze) stopIntro();
    root.classList.remove("is-in");
    stopRain();
    closeViewer();
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stopRain(); else startRain();
  });
  var rt = 0;
  window.addEventListener("resize", function () {
    window.clearTimeout(rt);
    rt = window.setTimeout(function () {
      layoutOpen(); layoutGroups(); sizeCanvas(); onScroll();
      if (introEl && (root.classList.contains("is-intro") || introFreeze)) {
        sizeIntro();
        renderIntro(introFreeze ? 1.62 : Math.min(2.5, (performance.now() - introT0) / 1000));
      }
    }, 140);
  });

  /* ---------------- 预览冻结态 ---------------- */
  if (previewMode) {
    var key = params.get("journal") || "open";
    if (key === "intro") {
      /* 开屏雨雾玻璃的定格预览：?preview&hall=journal&journal=intro&t=1.62 */
      introFreeze = true;
      root.classList.add("is-intro", "is-still");
      root.classList.remove("is-in");
      var tf = parseFloat(params.get("t"));
      introFreezeAt = isFinite(tf) ? Math.max(0, Math.min(3.1, tf)) : 1.62;
      var ir = 0;
      (function repeatIntro() {
        sizeIntro();
        renderIntro(introFreezeAt);
        if (ir++ < 8) window.setTimeout(repeatIntro, 100);
      })();
    } else {
      root.classList.add("is-in", "is-still");
      lazyCards.forEach(function (el) { el.classList.add("in"); });
      function applyPreview() {
        layoutOpen();
        layoutGroups();
        var max = Math.max(1, scrollEl.scrollHeight - scrollEl.clientHeight);
        var atRaw = params.get("at");
        var atVal = parseFloat(atRaw);
        var at = atRaw !== null && isFinite(atVal) ? Math.max(0, Math.min(1, atVal)) : 0.42;
        if (key === "long") scrollEl.scrollTop = Math.round(max * at);
        else if (key === "end") { endEl.classList.add("is-dispersed"); scrollEl.scrollTop = max; }
        else scrollEl.scrollTop = 0;
        var pr = scrollEl.scrollTop / max;
        applyWeather(weatherAt(pr), pr);
        sizeCanvas();
      }
      previewApply = applyPreview;
      var tries = 0;
      (function repeat() {
        applyPreview();
        if (tries++ < 16) window.setTimeout(repeat, 100);
      })();
      if (key === "zoom") {
        var idx = parseInt(params.get("p") || "3", 10);
        var card = root.querySelector('.jgroup .jpol[data-p="' + idx + '"]');
        if (card) openViewer(card);
      }
    }
  }
})();
