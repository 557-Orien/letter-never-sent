/* ============================================================
   films.js — 06｜电影 · 放映厅
   银幕：抽象光影动态影像（非电影预告片、非影视素材拼贴）
   海报墙：错落非网格 → 点海报浮起 → 真实 3D 翻到纸张背面 → 年度问答
   胶片目录联动 / 票根纪念 / 侧边门
   声音：配乐与音效统一走全站 RoomAudio（默认开启，无独立开关）
   预览：?preview&hall=films&films=screen|wall|ticket|info0..info3|flip0..flip5
   ============================================================ */
(function () {
  "use strict";

  var params;
  try { params = new URLSearchParams(window.location.search); }
  catch (e) { params = { has: function () { return false; }, get: function () { return null; } }; }
  var still = params.has("preview");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var root = document.getElementById("films");
  var scrollEl = document.getElementById("filmsScroll");
  var wallEl = document.getElementById("fWall");
  var stripEl = document.getElementById("fStrip");
  var screenEl = document.getElementById("fScreen");
  var backBtn = root && root.querySelector("[data-back]");
  var doorBtn = document.getElementById("fDoor");
  var cue = document.getElementById("fCue");
  var canvas = document.getElementById("fCanvas");
  var viewer = document.getElementById("fViewer");
  var viewerImg = document.getElementById("fViewerImg");
  var viewerCap = document.getElementById("fViewerCap");
  var info = document.getElementById("fInfo");
  var infoPoster = document.getElementById("fInfoPoster");
  var infoName = document.getElementById("fInfoName");
  var infoMeta = document.getElementById("fInfoMeta");
  var infoDesc = document.getElementById("fInfoDesc");
  if (!root || !wallEl || !scrollEl) return;

  /* ============================================================
     原始问答：逐字保留，不删 / 不总结 / 不改表达 / 不润色 / 不补充
     7 则（含追加的「年度最爱电影bgm」）
     ============================================================ */
  var Q = {
    shot:    { n: 1, q: "年度最喜欢的电影镜头",     a: "《燃烧女子的肖像》最后的长镜头" },
    heroine: { n: 2, q: "年度最喜欢的女性角色",     a: "《花束般的恋爱》八谷绢（女主）\n我很欣赏她身上一直坚持的浪漫主义色彩。没有被生活磨平棱角，一直坚持自己的热爱" },
    shock:   { n: 3, q: "年度最震撼的电影",         a: "《悲惨世界》故事足够震撼足够丰富，所表达的内容足够耐人寻味" },
    rewatch: { n: 4, q: "年度最想二刷的电影",       a: "《花样年华》王家卫" },
    line:    { n: 5, q: "年度最喜欢的电影台词",     a: "\"不知道从什么时候开始，在每一个东西上面都有个日子，秋刀鱼会过期，肉酱也会过期，连保鲜纸都会过期。我开始怀疑，在这个世界上，还有什么东西是不会过期的？\"《重庆森林》", quote: true },
    review:  { n: 6, q: "年度看完最想写观后感的电影", a: "《悲惨世界》、《花束般的恋爱》太文艺的文艺片反而有点看不懂" },
    bgm:     { n: 7, q: "年度最爱电影bgm",          a: "爱乐之城 someone in the crowd，重庆森林 梦中人" }
  };

  /* 每部电影对应一张正式发行原版海报；qas 为原始问答中提及该片的条目（原文照录）。 */
  var FILMS = [
    { id: "portrait", name: "燃烧女子的肖像", poster: "assets/img/films/portrait.webp",
      info: { director: "瑟琳·席安玛", year: "2019", desc: "十八世纪末的布列塔尼孤岛上，女画家为不肯出嫁的少女绘制肖像，两人在朝夕相处中渐生情愫。" },
      d: { x: 5,  y: 4,   w: 18, r: -2.4 }, m: { x: 3,  y: 2,   w: 44, r: -2.2 },
      qas: [Q.shot],
      stills: [
        { src: "assets/img/films/stills/portrait-1.webp", ar: "1206/640", w: "100%", rot: "-0.7deg" },
        { src: "assets/img/films/stills/portrait-2.webp", ar: "1206/625", w: "94%",  rot: "0.8deg" }
      ] },
    { id: "bouquet", name: "花束般的恋爱", poster: "assets/img/films/bouquet.webp",
      info: { director: "土井裕泰", year: "2021", desc: "错过末班车的山音麦与八谷绢因兴趣相投而相恋，在五年同居与工作的磨损里渐渐走向各自的人生。" },
      d: { x: 35, y: 16,  w: 21, r: 1.8 },  m: { x: 52, y: 14,  w: 42, r: 1.8 },
      qas: [Q.heroine, Q.review] },
    { id: "miserables", name: "悲惨世界", poster: "assets/img/films/miserables.webp",
      info: { director: "汤姆·霍伯", year: "2012", desc: "改编自雨果同名小说，以歌舞形式讲述冉阿让的救赎、沙威的追捕与十九世纪法国的动荡。" },
      d: { x: 72, y: 3,   w: 17, r: -1.4 }, m: { x: 7,  y: 76,  w: 43, r: -1.6 },
      qas: [Q.shock, Q.review] },
    { id: "inthemood", name: "花样年华", poster: "assets/img/films/inthemood.webp",
      info: { director: "王家卫", year: "2000", desc: "以六十年代中国香港为背景，邻居苏丽珍与周慕云在发现配偶出轨后，于克制与试探间滋生了隐秘情愫。" },
      d: { x: 10, y: 52,  w: 22, r: 2.2 },  m: { x: 51, y: 88,  w: 44, r: 2.2 },
      qas: [Q.rewatch],
      stills: [
        { src: "assets/img/films/stills/inthemood.webp", ar: "904/1496", w: "58%", rot: "-1.2deg" }
      ] },
    { id: "chungking", name: "重庆森林", poster: "assets/img/films/chungking.webp",
      info: { director: "王家卫", year: "1994", desc: "以重庆大厦与中环快餐店为坐标，两段交错的都市故事写尽拥挤城市里失恋者的孤独与偶遇。" },
      d: { x: 57, y: 60,  w: 19, r: -2.8 }, m: { x: 4,  y: 150, w: 42, r: -2.4 },
      qas: [Q.line],
      stills: [
        { src: "assets/img/films/stills/chungking.webp", ar: "1206/741", w: "100%", rot: "-0.8deg" }
      ] },
    { id: "lalaland", name: "爱乐之城", poster: "assets/img/films/lalaland.webp",
      info: { director: "达米恩·查泽雷", year: "2016", desc: "洛杉矶的爵士钢琴家与怀揣演员梦的女孩相爱，在追逐梦想与彼此成全之间面临抉择。" },
      d: { x: 76, y: 36,  w: 20, r: 1.2 },  m: { x: 50, y: 162, w: 45, r: 1.4 },
      qas: [Q.bgm],
      stills: [
        { src: "assets/img/films/stills/lalaland.webp", ar: "904/1106", w: "66%", rot: "1deg" }
      ] }
  ];

  /* 胶卷条补充的四张正式海报：点击显示导演 / 年份 / 一句简短介绍 */
  var EXTRA = [
    { name: "情书", poster: "assets/img/films/loveletter.webp",
      info: { director: "岩井俊二", year: "1995", desc: "渡边博子寄往天国的信意外收到回音，借着与同名同姓的少女藤井树通信，一段少年时代深藏的暗恋缓缓浮现。" } },
    { name: "溺水小刀", poster: "assets/img/films/drowning.webp",
      info: { director: "山户结希", year: "2016", desc: "从东京搬到乡下的少女模特望月夏芽遇见神主一族的少年长谷川航一朗，两人在海与火祭之间经历炽烈而动荡的青春。" } },
    { name: "请以你的名字呼唤我", poster: "assets/img/films/callme.webp",
      info: { director: "卢卡·瓜达尼诺", year: "2017", desc: "八十年代意大利的夏日，十七岁的埃利奥与来父亲家做研究的奥利弗在琴声、果树与湖水之间坠入初恋。" } },
    { name: "霸王别姬", poster: "assets/img/films/farewell.webp",
      info: { director: "陈凯歌", year: "1993", desc: "以京剧伶人程蝶衣与段小楼跨越半个世纪的离合，映照时代洪流中戏与人生难分的命运。" } }
  ];

  var active = false, cur = -1, busy = false, timers = [], cards = [], cells = [];
  var raf = 0, io = null, scrollRaf = 0;
  var lalaOn = false, lalaPrev = null;   /* 《爱乐之城》海报翻开中 / 翻开前正在放的那一首 */

  function later(fn, ms) {
    var id = window.setTimeout(fn, (reduceMotion || still) ? 0 : ms);
    timers.push(id);
    return id;
  }
  function clearTimers() {
    timers.forEach(function (id) { window.clearTimeout(id); });
    timers = [];
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }

  /* ============================================================
     构建：海报卡 / 胶片目录 / 剧照位
     ============================================================ */
  function backHtml(f, i) {
    var qa = f.qas.length ? f.qas.map(function (o) {
      return '<section class="fqa">' +
        '<h4 class="fqa__q"><b>Q ' + pad(o.n) + '</b>' + esc(o.q) + '</h4>' +
        '<p class="fqa__a' + (o.quote ? ' fqa__a--quote' : '') + '">' + esc(o.a) + '</p>' +
        '</section>';
    }).join("") : '<section class="fqa"><p class="fqa__a fqa__a--todo">年度问答 · 待补</p></section>';
    var cap = f.name + ' · ' + f.info.director + ' · ' + f.info.year + '｜' + f.info.desc;
    var stills = f.stills && f.stills.length
      ? '<div class="fback__stills" aria-label="剧照">' + f.stills.map(function (s) {
          return '<figure class="fbstill" role="button" tabindex="0" data-src="' + esc(s.src) + '" ' +
            'data-cap="' + esc(cap) + '" aria-label="放大查看剧照" ' +
            'style="--bw:' + s.w + ';--bar:' + s.ar + ';--bro:' + s.rot + '">' +
            '<span class="fbstill__win"><img src="' + esc(s.src) + '" alt="" loading="lazy"></span>' +
          '</figure>';
        }).join("") + '</div>'
      : '';
    return '<div class="fposter__face fposter__face--back">' +
      '<div class="fback__in">' +
        '<div class="fback__run"><span>2026 · MOVIE DIARY</span><span>NO. ' + pad(i + 1) + '</span></div>' +
        '<h3 class="fback__film">' + esc(f.name) + '</h3>' +
        '<p class="fback__meta">导演 ' + esc(f.info.director) + ' · ' + esc(f.info.year) + '</p>' +
        '<p class="fback__desc">' + esc(f.info.desc) + '</p>' +
        '<div class="fback__qas">' + qa + '</div>' +
        stills +
        '<div class="fback__foot"><span>06 / FILMS</span><span>' + pad(i + 1) + ' / ' + pad(FILMS.length) + '</span></div>' +
        '<p class="fback__tip">再点一次 · 翻回海报</p>' +
      '</div>' +
    '</div>';
  }

  function cardHtml(f, i) {
    var d = f.d, m = f.m;
    var style =
      '--dx:' + d.x + 'cqw;--dy:' + d.y + 'cqw;--dw:' + d.w + 'cqw;' +
      '--mx:' + m.x + 'cqw;--my:' + m.y + 'cqw;--mw:' + m.w + 'cqw;' +
      '--rot:' + d.r + 'deg;';
    var front = f.poster
      ? '<img class="fposter__front-img" src="' + esc(f.poster) + '" alt="">'
      : '';
    return '<button class="fposter' + (f.poster ? ' has-poster' : '') + '" type="button" data-i="' + i + '" ' +
      'data-rvo aria-label="海报位 ' + pad(i + 1) + ' · 轻点翻到背面" aria-pressed="false" style="' + style + '">' +
      '<span class="fposter__in">' +
        '<span class="fposter__face fposter__face--front">' + front + '</span>' +
        backHtml(f, i) +
      '</span>' +
    '</button>';
  }

  function cellHtml(f, i) {
    var thumb = f.poster ? ' style="background-image:url(' + esc(f.poster) + ')"' : '';
    return '<button class="fcell" type="button" data-i="' + i + '" aria-label="胶片目录 · 第 ' + pad(i + 1) + ' 格 · ' + esc(f.name) + '">' +
      '<span class="fcell__win"><span class="fcell__thumb"' + thumb + '></span></span>' +
      '<b class="fcell__n">' + pad(i + 1) + '</b>' +
    '</button>';
  }

  function extraCellHtml(f, k) {
    var n = FILMS.length + k + 1;
    return '<button class="fcell fcell--extra" type="button" data-extra="' + k + '" ' +
      'aria-label="胶片目录 · 第 ' + pad(n) + ' 格 · ' + esc(f.name) + ' · 查看资料">' +
      '<span class="fcell__win"><span class="fcell__thumb" style="background-image:url(' + esc(f.poster) + ')"></span></span>' +
      '<b class="fcell__n">' + pad(n) + '</b>' +
    '</button>';
  }

  function build() {
    wallEl.innerHTML = FILMS.map(cardHtml).join("");
    stripEl.innerHTML = FILMS.map(cellHtml).join("") + EXTRA.map(extraCellHtml).join("");
    cards = Array.prototype.slice.call(wallEl.querySelectorAll(".fposter"));
    cells = Array.prototype.slice.call(stripEl.querySelectorAll(".fcell"));
    syncPw();
  }

  /* 背面字号以卡片自身宽度（未放大前）为基准，随 3D 放大一起变大 */
  function syncPw() {
    cards.forEach(function (c) { c.style.setProperty("--pw", (c.offsetWidth || 200).toFixed(1) + "px"); });
  }

  /* ============================================================
     声音：电影厅默认延续上一首（从书籍过来就接着放书籍的配乐）；
     只有点开《爱乐之城》海报时才切到《爱乐之城》，翻回海报 / 换翻别的海报时恢复原来那一首
     ============================================================ */
  function hallAudio() { return window.__room && window.__room.audio; }
  function lalaStart() {
    if (lalaOn) return;
    var a = hallAudio();
    lalaOn = true;
    lalaPrev = (a && a.trackKey) || null;
    if (a && a.setTrack) { try { a.setTrack("films"); } catch (e) {} }
  }
  function lalaStop(restore) {
    if (!lalaOn) return;
    lalaOn = false;
    var prev = lalaPrev;
    lalaPrev = null;
    if (!restore) return;
    var a = hallAudio();
    if (a && a.setTrack) { try { a.setTrack(prev || "silent"); } catch (e) {} }
  }

  /* ============================================================
     3D 翻转：浮起 → 翻转 → 再点翻回；点其他海报自然切换，不堆叠
     ============================================================ */
  function geom(card) {
    var r = card.getBoundingClientRect();
    var pw = card.offsetWidth || 200;
    var mob = window.innerWidth <= 760;
    var targetW = Math.min(mob ? 340 : 460, window.innerWidth * (mob ? 0.84 : 0.76));
    var zs = targetW / pw;
    var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var tx = window.innerWidth / 2 - cx, ty = window.innerHeight / 2 - cy;
    /* 卡片本身带轻微旋转，位移向量需反向旋回，翻起后才正好落在视口中心 */
    var deg = parseFloat(card.style.getPropertyValue("--rot")) || 0;
    var a = deg * Math.PI / 180;
    /* perspective 会把位移再放大 k 倍（z=56，d=1500），先除掉 */
    var k = 1500 / (1500 - 56);
    var lx = (tx * Math.cos(a) + ty * Math.sin(a)) / k;
    var ly = (-tx * Math.sin(a) + ty * Math.cos(a)) / k;
    card.style.setProperty("--zs", zs.toFixed(4));
    card.style.setProperty("--tx", lx.toFixed(1) + "px");
    card.style.setProperty("--ty", ly.toFixed(1) + "px");
  }

  function setOn(i) {
    cells.forEach(function (c, k) { c.classList.toggle("on", k === i); });
    cards.forEach(function (c, k) { c.setAttribute("aria-pressed", k === i ? "true" : "false"); });
    if (cue) cue.textContent = i >= 0 ? "再点一次 · 翻回海报" : "轻点一张海报 · 翻到背面";
  }

  function openCard(i) {
    var card = cards[i];
    if (!card) { busy = false; return; }
    if (FILMS[i] && FILMS[i].id === "lalaland") lalaStart();
    geom(card);
    card.classList.add("is-lift");
    setOn(i);
    later(function () {
      card.classList.add("is-flipped");
      root.classList.add("is-flipping");
      cur = i;
      later(function () { busy = false; }, 940);
    }, 280);
  }

  function unflipNow() {
    if (cur < 0) return;
    lalaStop(true);
    var card = cards[cur];
    if (card) card.classList.remove("is-flipped", "is-lift");
    root.classList.remove("is-flipping");
    cur = -1;
    setOn(-1);
  }

  function unflip() {
    if (cur < 0 || busy) return;
    busy = true;
    lalaStop(true);
    var card = cards[cur];
    card.classList.remove("is-flipped");
    root.classList.remove("is-flipping");
    later(function () {
      card.classList.remove("is-lift");
      cur = -1;
      setOn(-1);
      busy = false;
    }, 940);
  }

  function flipTo(i) {
    if (busy || i < 0 || i >= cards.length) return;
    if (cur === i) { unflip(); return; }
    busy = true;
    if (cur >= 0) {
      unflipNow();
      later(function () { openCard(i); }, 300);
    } else {
      openCard(i);
    }
  }

  /* ============================================================
     银幕：抽象光影动态影像
     ============================================================ */
  var cvCtx = null, noiseTile = null, lastDraw = 0;
  function initCanvas() {
    if (!canvas) return;
    cvCtx = canvas.getContext("2d");
    if (!cvCtx) return;
    canvas.width = 480;
    canvas.height = 360;
    noiseTile = document.createElement("canvas");
    noiseTile.width = noiseTile.height = 128;
    var nx = noiseTile.getContext("2d");
    var im = nx.createImageData(128, 128);
    for (var i = 0; i < im.data.length; i += 4) {
      var v = 90 + Math.random() * 165;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
      im.data[i + 3] = 255;
    }
    nx.putImageData(im, 0, 0);
  }

  function blob(x, y, r, a, rgb) {
    var g = cvCtx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(" + rgb + "," + a.toFixed(3) + ")");
    g.addColorStop(0.45, "rgba(" + rgb + "," + (a * 0.42).toFixed(3) + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    cvCtx.fillStyle = g;
    cvCtx.fillRect(0, 0, 480, 360);
  }

  function drawFrame(t) {
    if (!cvCtx) return;
    var W = 480, H = 360, s = t / 1000;
    var warm = "232,222,200";
    var cool = "168,190,204";
    var sage = "186,192,180";
    /* 底：低饱和石板蓝灰 —— 像旧底片褪色后的颜色 */
    cvCtx.globalCompositeOperation = "source-over";
    var bg = cvCtx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#232a2f");
    bg.addColorStop(0.52, "#1d2429");
    bg.addColorStop(1, "#1b2024");
    cvCtx.fillStyle = bg;
    cvCtx.fillRect(0, 0, W, H);

    cvCtx.globalCompositeOperation = "lighter";
    /* 投影底光：米灰 */
    var wash = cvCtx.createRadialGradient(W * 0.47, H * 0.45, 10, W * 0.47, H * 0.45, 270);
    wash.addColorStop(0, "rgba(" + warm + ",0.17)");
    wash.addColorStop(0.6, "rgba(" + warm + ",0.05)");
    wash.addColorStop(1, "rgba(" + warm + ",0)");
    cvCtx.fillStyle = wash;
    cvCtx.fillRect(0, 0, W, H);

    /* 缓慢漂移的失焦光团：米灰 / 浅蓝 / 灰绿，像雾里晃动的虚影 */
    blob(W * (0.36 + 0.08 * Math.sin(s * 0.16)), H * (0.44 + 0.07 * Math.cos(s * 0.13)), 200, 0.2 + 0.03 * Math.sin(s * 0.6), warm);
    blob(W * (0.68 + 0.06 * Math.cos(s * 0.2)), H * (0.34 + 0.09 * Math.sin(s * 0.15)), 160, 0.15, cool);
    blob(W * (0.24 + 0.05 * Math.sin(s * 0.1 + 1)), H * (0.72 + 0.05 * Math.cos(s * 0.18)), 130, 0.1, sage);
    blob(W * (0.6 + 0.1 * Math.sin(s * 0.09 + 2)), H * (0.78 + 0.04 * Math.cos(s * 0.12)), 110, 0.07, cool);

    /* 柔光带：像虚焦植物投下的影，极慢地晃 */
    for (var b = 0; b < 3; b++) {
      var bx = W * (0.2 + b * 0.28) + Math.sin(s * (0.07 + b * 0.023) + b) * 52;
      var bw = 46 + b * 14;
      var bar = cvCtx.createLinearGradient(bx - bw, 0, bx + bw, 0);
      bar.addColorStop(0, "rgba(" + warm + ",0)");
      bar.addColorStop(0.5, "rgba(" + warm + "," + (0.035 + b * 0.008).toFixed(3) + ")");
      bar.addColorStop(1, "rgba(" + warm + ",0)");
      cvCtx.fillStyle = bar;
      cvCtx.fillRect(0, 0, W, H);
    }

    /* 一道斜射的柔光 */
    var q0 = 0.34 + 0.05 * Math.sin(s * 0.11);
    var shaft = cvCtx.createLinearGradient(0, 0, W, H);
    shaft.addColorStop(0, "rgba(" + warm + ",0)");
    shaft.addColorStop(Math.max(0, q0 - 0.1), "rgba(" + warm + ",0)");
    shaft.addColorStop(q0, "rgba(" + warm + ",0.06)");
    shaft.addColorStop(Math.min(1, q0 + 0.1), "rgba(" + warm + ",0)");
    shaft.addColorStop(1, "rgba(" + warm + ",0)");
    cvCtx.fillStyle = shaft;
    cvCtx.fillRect(0, 0, W, H);

    /* 极慢的一道浅蓝漏光扫过 */
    var sweep = ((s * 0.024) % 1.7 - 0.35) * W;
    var lg = cvCtx.createLinearGradient(sweep - 140, 0, sweep + 140, 0);
    lg.addColorStop(0, "rgba(" + cool + ",0)");
    lg.addColorStop(0.5, "rgba(" + cool + ",0.055)");
    lg.addColorStop(1, "rgba(" + cool + ",0)");
    cvCtx.fillStyle = lg;
    cvCtx.fillRect(0, 0, W, H);

    /* 画幅下缘暗带 */
    cvCtx.globalCompositeOperation = "source-over";
    var vg = cvCtx.createLinearGradient(0, H * 0.6, 0, H);
    vg.addColorStop(0, "rgba(8,10,12,0)");
    vg.addColorStop(1, "rgba(8,10,12,0.38)");
    cvCtx.fillStyle = vg;
    cvCtx.fillRect(0, 0, W, H);

    /* 胶片颗粒 + 偶发竖向划痕 + 放映机轻微亮度抖动 */
    cvCtx.globalAlpha = 0.08;
    cvCtx.globalCompositeOperation = "overlay";
    var ox = -Math.floor(Math.random() * 128), oy = -Math.floor(Math.random() * 128);
    for (var x = ox; x < W; x += 128) for (var y = oy; y < H; y += 128) cvCtx.drawImage(noiseTile, x, y);
    cvCtx.globalAlpha = 1;
    cvCtx.globalCompositeOperation = "source-over";

    if (Math.random() < 0.12) {
      cvCtx.fillStyle = "rgba(240,236,222,0.04)";
      cvCtx.fillRect(Math.random() * W, 0, 1, H);
    }
    var flick = 0.988 + 0.012 * Math.sin(s * 12.3) + (Math.sin(s * 0.79) > 0.996 ? -0.06 : 0);
    cvCtx.fillStyle = "rgba(7,9,11," + (1 - flick).toFixed(3) + ")";
    cvCtx.fillRect(0, 0, W, H);
  }

  function loop(now) {
    if (!active) return;
    if (now - lastDraw > 42) { drawFrame(now || 0); lastDraw = now; }
    raf = window.requestAnimationFrame(loop);
  }
  function startCanvas() {
    if (!cvCtx) return;
    drawFrame(0);
    if (still || reduceMotion) return;   /* 冻结态 / 减少动态：只画一帧 */
    raf = window.requestAnimationFrame(loop);
  }
  function stopCanvas() { window.cancelAnimationFrame(raf); raf = 0; }

  /* ============================================================
     剧照放大查看：轻点剧照打开，轻点任意处 / Esc 关闭
     ============================================================ */
  function openViewer(src, cap) {
    if (!viewer || !viewerImg || !src) return;
    viewerImg.setAttribute("src", src);
    if (viewerCap) viewerCap.textContent = cap || "";
    viewerCap.hidden = !cap;
    viewer.hidden = false;
    window.requestAnimationFrame(function () { viewer.classList.add("is-on"); });
  }
  function closeViewer() {
    if (!viewer || viewer.hidden) return false;
    viewer.classList.remove("is-on");
    viewer.hidden = true;
    return true;
  }
  function stillFromEvent(e) {
    var t = e && e.target && e.target.closest ? e.target.closest(".fbstill") : null;
    return t ? { src: t.getAttribute("data-src"), cap: t.getAttribute("data-cap") || "" } : null;
  }

  /* 胶卷条补充海报：点击显示导演 / 年份 / 一句简短介绍 */
  function openInfo(k) {
    var f = EXTRA[k];
    if (!f || !info) return;
    infoPoster.style.backgroundImage = "url(" + f.poster + ")";
    infoName.textContent = f.name;
    infoMeta.textContent = "导演 " + f.info.director + " · " + f.info.year;
    infoDesc.textContent = f.info.desc;
    info.hidden = false;
    window.requestAnimationFrame(function () { info.classList.add("is-on"); });
  }
  function closeInfo() {
    if (!info || info.hidden) return false;
    info.classList.remove("is-on");
    info.hidden = true;
    return true;
  }

  /* ============================================================
     显现 / 目录联动
     ============================================================ */
  function setupReveals() {
    var els = Array.prototype.slice.call(root.querySelectorAll("[data-rv], [data-rvo]"));
    if (still || reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    io = new IntersectionObserver(function (list) {
      list.forEach(function (it) {
        if (it.isIntersecting) { it.target.classList.add("in"); io.unobserve(it.target); }
      });
    }, { root: scrollEl, rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function nearestPoster() {
    if (cur >= 0 || !cards.length) return;
    var mid = window.innerHeight / 2, best = -1, bd = 1e9;
    cards.forEach(function (c, i) {
      var r = c.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var d = Math.abs(r.top + r.height / 2 - mid);
      if (d < bd) { bd = d; best = i; }
    });
    if (best >= 0) cells.forEach(function (c, k) { c.classList.toggle("on", k === best); });
  }

  function sectionTop(el) {
    if (!el || !scrollEl) return 0;
    return el.getBoundingClientRect().top - scrollEl.getBoundingClientRect().top + scrollEl.scrollTop;
  }
  function scrollTo(el) {
    if (!el || !scrollEl) return;
    scrollEl.scrollTop = Math.max(0, sectionTop(el) - 40);
  }

  /* ============================================================
     生命周期
     ============================================================ */
  function reset() {
    clearTimers();
    closeViewer();
    closeInfo();
    stopCanvas();
    if (io) { io.disconnect(); io = null; }
    busy = false; cur = -1;
    lalaStop(false);
    root.classList.remove("is-in", "is-flipping", "is-still");
    cards.forEach(function (c) { c.classList.remove("is-lift", "is-flipped"); });
    cells.forEach(function (c) { c.classList.remove("on"); });
    setOn(-1);
    if (scrollEl) scrollEl.scrollTop = 0;
  }

  function previewPos() {
    if (!still || !active) return;
    root.classList.add("is-still");
    var key = params.get("films") || "screen";
    if (key === "wall") { scrollTo(document.getElementById("fPosters")); return; }
    if (key.indexOf("info") === 0) {
      var ik = parseInt(key.slice(4), 10);
      if (isNaN(ik)) ik = 0;
      scrollTo(document.getElementById("fPosters"));
      later(function () { openInfo(Math.max(0, Math.min(EXTRA.length - 1, ik))); }, 60);
      return;
    }
    if (key === "ticket") { scrollTo(document.getElementById("fEnd")); return; }
    if (key.indexOf("flip") === 0) {
      var i = parseInt(key.slice(4), 10);
      if (isNaN(i)) i = 0;
      i = Math.max(0, Math.min(cards.length - 1, i));
      scrollTo(document.getElementById("fPosters"));
      later(function () { geom(cards[i]); cards[i].classList.add("is-lift", "is-flipped"); cur = i; setOn(i); root.classList.add("is-flipping"); }, 60);
    }
  }

  function enter() {
    reset();
    active = true;
    build();
    setupReveals();
    startCanvas();
    later(function () { if (active) root.classList.add("is-in"); }, 60);
    if (still) { later(previewPos, 120); later(previewPos, 700); }
  }
  function leave() { active = false; reset(); }

  /* ============================================================
     事件
     ============================================================ */
  if (wallEl) {
    wallEl.addEventListener("click", function (e) {
      var st = stillFromEvent(e);
      if (st) { e.stopPropagation(); openViewer(st.src, st.cap); return; }
      var t = e.target && e.target.closest ? e.target.closest(".fposter") : null;
      if (!t) { if (cur >= 0) unflip(); return; }   /* 轻点纸张以外 → 翻回原位 */
      flipTo(parseInt(t.getAttribute("data-i"), 10));
    });
  }
  if (viewer) viewer.addEventListener("click", closeViewer);
  if (info) info.addEventListener("click", closeInfo);
  if (stripEl) {
    stripEl.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest(".fcell") : null;
      if (!t) return;
      var ex = t.getAttribute("data-extra");
      if (ex !== null) { openInfo(parseInt(ex, 10)); return; }
      var i = parseInt(t.getAttribute("data-i"), 10);
      if (cur >= 0 && cur !== i) unflipNow();
      if (cur === i) { unflip(); return; }
      /* 先让海报自然滚入视野，再翻，避免翻转后位置漂移 */
      if (!still && !reduceMotion && cards[i]) {
        var r = cards[i].getBoundingClientRect();
        scrollEl.scrollTop += (r.top + r.height / 2) - window.innerHeight / 2;
        later(function () { flipTo(i); }, 420);
      } else {
        scrollTo(document.getElementById("fPosters"));
        flipTo(i);
      }
    });
  }
  if (backBtn) {
    backBtn.addEventListener("click", function () {
      if (cur >= 0) { unflip(); return; }
      if (window.__room && window.__room.closeHall) window.__room.closeHall();
    });
  }
  if (doorBtn) {
    doorBtn.addEventListener("click", function () {
      var entry = document.querySelector('.entry[data-hall="journal"]');
      if (entry && window.__room && window.__room.openHall) window.__room.openHall(entry);
    });
  }

  /* 阅读中 Esc 只翻回海报，不冒泡到大厅的「Esc 退出展厅」 */
  window.addEventListener("keydown", function (e) {
    if (!active) return;
    if (e.key === "Escape" || e.key === "Esc") {
      if (closeViewer() || closeInfo()) { e.preventDefault(); e.stopPropagation(); return; }
    }
    if (cur < 0) return;
    if (e.key === "Escape" || e.key === "Esc") {
      e.preventDefault(); e.stopPropagation(); unflip();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault(); e.stopPropagation(); unflip();
    }
  }, true);

  if (scrollEl) {
    scrollEl.addEventListener("scroll", function () {
      if (scrollRaf) return;
      scrollRaf = window.requestAnimationFrame(function () {
        scrollRaf = 0;
        nearestPoster();
        /* 翻开的纸张始终留在阅读位，不随墙面滚动飘走 */
        if (cur >= 0 && cards[cur]) {
          var inn = cards[cur].querySelector(".fposter__in");
          if (inn) inn.style.transition = "none";
          geom(cards[cur]);
          if (inn) { void inn.offsetWidth; inn.style.transition = ""; }
        }
      });
    }, { passive: true });
  }

  var rz = 0;
  window.addEventListener("resize", function () {
    if (!active) return;
    window.clearTimeout(rz);
    rz = window.setTimeout(function () {
      if (!active) return;
      syncPw();
      if (cur >= 0) geom(cards[cur]);
    }, 90);
  });
  window.addEventListener("orientationchange", function () {
    if (active) window.setTimeout(function () { syncPw(); if (cur >= 0) geom(cards[cur]); }, 220);
  });

  window.addEventListener("hall:open", function (e) { if (e.detail && e.detail.id === "films") enter(); });
  window.addEventListener("hall:close", function (e) { if (e.detail && e.detail.id === "films") leave(); });

  /* 预览初始态：未进厅也先把银幕画布摆好 */
  initCanvas();
})();
