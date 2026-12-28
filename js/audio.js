/* ============================================================
   audio.js — 展厅声音
   · 配乐层：各板块的真实音频（assets/audio/*.mp3，共 13 个文件 / 13 个曲目位），
     默认打开；切换板块时旧曲 2 秒淡出、新曲 2 秒淡入。
     首页与年度20问共用「宝贝」且无缝续放（app.js 里 HALL_TRACK.q20 = null，不换曲、不重头播放），
     进入第二板块「年度关键词」时才淡出宝贝、淡入「两者」；年度之最继续沿用「两者」（同源无缝续放）；
     回到桌面时淡回「宝贝」。
   · 音效层：纸、木、胶片、柜门的细小声响与翻页气流（Web Audio 合成，
     不依赖外部文件），只在用户手势之后出声：
     年度之最 = 木柜门开合 + 拿取/放回档案纸；信板块 = 抽信封 + 拆纸团。
   ============================================================ */
(function () {
  "use strict";

  var AudioCtx = window.AudioContext || window.webkitAudioContext;

  /* 曲目表：与展厅 / 音乐厅区段的对应关系见 app.js（HALL_TRACK）与 music.js（updateTrack） */
  var TRACKS = {
    home:     "assets/audio/q20.mp3",            /* 宝贝 —— 首页 / 年度20问（延续续放）/ 回到桌面，不另设曲目位 */
    keywords: "assets/audio/keywords.mp3",       /* 两者 —— 年度关键词 / 年度之最（沿用续放） */
    books:    "assets/audio/books.mp3",          /* 书籍 —— 书籍板块 */
    films:    "assets/audio/films.mp3",          /* 爱乐之城 —— 仅点开电影厅的《爱乐之城》海报时播放 */
    journal:  "assets/audio/journal.mp3",        /* 太聪明 —— 影像志 */
    letter:   "assets/audio/letter.mp3",         /* 卡农 —— 最后一板块（给 2027 的信） */
    guitar:   "assets/audio/music-guitar.mp3",   /* 吉他手 —— 唱片墙 / 最喜欢的歌手 */
    birds:    "assets/audio/music-birds.mp3",    /* 鸟翼 —— 年度循环最多 */
    wangfei:  "assets/audio/music-wangfei.mp3",  /* 王菲 —— 年度最喜欢的专辑 */
    love:     "assets/audio/music-love.mp3",     /* 喜欢 —— 如果今年是一张专辑（07） */
    skirt:    "assets/audio/music-skirt.mp3",    /* 黑裙子 —— 宝藏乐队 */
    envy:     "assets/audio/music-envy.mp3",     /* 嫉妒 —— 最喜欢的前奏 */
    greenday: "assets/audio/music-greenday.mp3"  /* 绿日 —— 一个人听 */
  };

  var FADE = 2.0;        /* 每首淡入 / 淡出时长（秒） */
  var MUSIC_VOL = 0.62;  /* 配乐目标音量（素材响度已统一到约 -16 LUFS） */

  function RoomAudio() {
    this.ctx = null;
    this.master = null;
    this.noise = null;
    this.enabled = false;      /* 用户手势解锁后为 true */
    this.theme = "wall";       /* 保留字段：兼容旧调用 */
    this.lastHover = 0;

    /* 配乐层 */
    this.trackKey = null;      /* 当前目标曲目 */
    this.els = {};             /* key → HTMLAudioElement（懒加载） */
    this.mix = {};             /* key → { el, g(0..1 当前增益), target(0|1), retry } */
    this.fadeRaf = 0;
    this.fadeLast = 0;
  }

  RoomAudio.prototype.TRACKS = TRACKS;
  RoomAudio.prototype.FADE = FADE;

  /* ---------------- Web Audio：音效层 ---------------- */
  RoomAudio.prototype._ensure = function () {
    if (this.ctx || !AudioCtx) return;
    var self = this;
    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(this.ctx.destination);
    this.noise = this._makeNoise(3.2);
    this.ctx.onstatechange = function () {
      if (self.ctx && self.ctx.state === "running" && self.enabled) {
        // 从后台返回时恢复
        self.master.gain.setTargetAtTime(1, self.ctx.currentTime, 0.1);
      }
    };
  };

  /* 3 秒左右循环的棕噪（纸、木、胶片的摩擦都用它做底） */
  RoomAudio.prototype._makeNoise = function (seconds) {
    var ctx = this.ctx;
    var len = Math.floor(ctx.sampleRate * seconds);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0);
    var last = 0;
    for (var i = 0; i < len; i++) {
      var w = Math.random() * 2 - 1;
      last = (last + 0.02 * w) / 1.02;
      d[i] = last * 3.6;
    }
    return buf;
  };

  /* ---------------- 配乐层：真实音频 + 2 秒淡入淡出 ---------------- */
  RoomAudio.prototype._el = function (key) {
    if (this.els[key]) return this.els[key];
    var src = TRACKS[key];
    if (!src) return null;
    var el = new window.Audio();
    el.preload = "auto";
    el.loop = true;
    el.volume = 0;
    el.setAttribute("playsinline", "");
    el.src = src;
    this.els[key] = el;
    return el;
  };

  RoomAudio.prototype._play = function (el) {
    if (!el) return;
    try {
      var p = el.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  };

  /* 渐变的逐帧推进：所有声部按 dt / FADE 的速率向各自目标靠拢 */
  RoomAudio.prototype._fade = function () {
    var self = this;
    if (this.fadeRaf) return;
    this.fadeLast = (window.performance && performance.now) ? performance.now() : Date.now();

    function step(now) {
      self.fadeRaf = 0;
      var t = (typeof now === "number") ? now : ((window.performance && performance.now) ? performance.now() : Date.now());
      var dt = Math.min(0.6, Math.max(0, (t - self.fadeLast) / 1000));
      self.fadeLast = t;
      var alive = 0;

      Object.keys(self.mix).forEach(function (k) {
        var m = self.mix[k];
        if (!m) return;
        if (m.target > 0 && m.el.paused) {
          /* 浏览器暂时不允许出声：停在当前音量，稍后再试，不提前把音量推满 */
          if (t - (m.retry || 0) > 900) {
            m.retry = t;
            self._play(m.el);
          }
          alive++;
          return;
        }
        if (m.g < m.target) m.g = Math.min(m.target, m.g + dt / FADE);
        else if (m.g > m.target) m.g = Math.max(m.target, m.g - dt / FADE);
        try { m.el.volume = Math.max(0, Math.min(1, m.g * MUSIC_VOL)); } catch (e) {}

        if (m.g <= 0.0001 && m.target === 0) {
          try {
            m.el.pause();
            if (m.el.readyState > 0) m.el.currentTime = 0;
          } catch (e) {}
          delete self.mix[k];
          return;
        }
        alive++;
      });

      if (alive > 0) self.fadeRaf = window.requestAnimationFrame(step);
    }

    this.fadeRaf = window.requestAnimationFrame(step);
  };

  /* 让当前曲目淡入；其余声部一律淡出 */
  RoomAudio.prototype._resume = function () {
    var key = this.trackKey;
    if (!key) return;
    var el = this._el(key);
    if (!el) return;
    var self = this;
    Object.keys(this.mix).forEach(function (k) { if (k !== key) self.mix[k].target = 0; });
    var m = this.mix[key];
    if (!m) m = this.mix[key] = { el: el, g: 0, target: 0, retry: 0 };
    m.target = 1;
    if (el.paused) this._play(el);
    this._fade();
  };

  RoomAudio.prototype.setTrack = function (key) {
    /* "silent"：不放任何配乐（保留兼容，当前无板块使用）—— 当前曲目淡出，也不淡入新曲 */
    if (key === "silent") {
      var had = this.trackKey;
      this.trackKey = null;
      if (!this.enabled || !had) return;
      var that = this;
      Object.keys(this.mix).forEach(function (k) { that.mix[k].target = 0; });
      if (Object.keys(this.mix).length) this._fade();
      return;
    }
    if (!key || !TRACKS[key]) return;
    if (this.trackKey === key) {
      if (this.enabled) this._resume();
      return;
    }
    this.trackKey = key;
    if (!this.enabled) return;   /* 还没解锁：只记下来，解锁时从 0 淡入 */
    this._resume();
  };

  RoomAudio.prototype.setEnabled = function (on) {
    on = !!on;
    this.enabled = on;
    if (on) {
      this._ensure();
      if (this.ctx) {
        if (this.ctx.state === "suspended") { try { this.ctx.resume(); } catch (e) {} }
        var t = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(t);
        this.master.gain.setTargetAtTime(1, t, 0.08);
      }
      this._resume();
    } else {
      if (this.ctx) {
        var now = this.ctx.currentTime;
        this.master.gain.cancelScheduledValues(now);
        this.master.gain.setTargetAtTime(0, now, 0.06);
      }
      var self = this;
      Object.keys(this.mix).forEach(function (k) { self.mix[k].target = 0; });
      if (Object.keys(this.mix).length) this._fade();
    }
  };

  /* 旧接口：仅记录主题（不再合成底噪） */
  RoomAudio.prototype.setTheme = function (theme) {
    this.theme = theme;
  };

  /* 一小段带通噪声，模拟纸、木、胶片的摩擦 */
  RoomAudio.prototype._burst = function (o) {
    if (!this.enabled || !this.ctx || this.ctx.state === "suspended") return;
    var ctx = this.ctx;
    var t = ctx.currentTime + (o.delay || 0);
    var dur = o.dur || 0.15;
    var src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    var filt = ctx.createBiquadFilter();
    filt.type = o.type || "bandpass";
    filt.frequency.setValueAtTime(o.f0, t);
    if (o.f1 && o.f1 !== o.f0) {
      filt.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    }
    filt.Q.value = o.q || 0.9;
    var g = ctx.createGain();
    var attack = o.attack || 0.012;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(this.master);
    src.start(t, Math.random() * 2.4);
    src.stop(t + dur + 0.06);
  };

  /* ---- 音效 ---- */
  RoomAudio.prototype.hover = function () {
    var now = Date.now();
    if (now - this.lastHover < 170) return;
    this.lastHover = now;
    this._burst({ dur: 0.075, f0: 2400, f1: 1500, q: 1.1, gain: 0.017, attack: 0.01 });
  };
  RoomAudio.prototype.tick = function () {
    this._burst({ dur: 0.08, f0: 1100, f1: 820, q: 0.8, gain: 0.035, attack: 0.006 });
  };
  RoomAudio.prototype.enter = function () {
    this._burst({ dur: 0.34, f0: 520, f1: 1900, q: 0.62, gain: 0.075, attack: 0.06 });
    this._burst({ dur: 0.1, f0: 1600, f1: 1200, q: 0.9, gain: 0.03, attack: 0.01, delay: 0.2 });
  };
  RoomAudio.prototype.exit = function () {
    this._burst({ dur: 0.3, f0: 1700, f1: 480, q: 0.62, gain: 0.05, attack: 0.04 });
  };
  /* 翻开一页纸：两段轻擦 */
  RoomAudio.prototype.page = function () {
    this._burst({ dur: 0.26, f0: 820, f1: 2300, q: 0.55, gain: 0.05, attack: 0.08 });
    this._burst({ dur: 0.2, f0: 1600, f1: 660, q: 0.6, gain: 0.032, attack: 0.05, delay: 0.36 });
  };

  /* 整张纸从右往左翻过去（板块之间的翻页）：掀起的气流 → 纸边轻颤 → 落下 */
  RoomAudio.prototype.pageTurn = function (total) {
    var T = total || 1.1;
    this._burst({ type: "lowpass", dur: 0.46 * T, f0: 520, f1: 1650, q: 0.5, gain: 0.05, attack: 0.2 * T });
    this._burst({ dur: 0.4 * T, f0: 1950, f1: 1050, q: 0.62, gain: 0.024, attack: 0.12 * T, delay: 0.15 * T });
    this._burst({ dur: 0.13 * T, f0: 1250, f1: 2300, q: 0.95, gain: 0.02, attack: 0.035 * T, delay: 0.44 * T });
    this._burst({ type: "lowpass", dur: 0.22 * T, f0: 240, f1: 105, q: 1.1, gain: 0.042, attack: 0.018, delay: 0.69 * T });
  };

  /* 一声木质闷响 / 合页轻碰：正弦或三角波快速下滑 */
  RoomAudio.prototype._thump = function (o) {
    if (!this.enabled || !this.ctx || this.ctx.state === "suspended") return;
    var ctx = this.ctx;
    var t = ctx.currentTime + (o.delay || 0);
    var dur = o.dur || 0.16;
    var osc = ctx.createOscillator();
    osc.type = o.type || "sine";
    osc.frequency.setValueAtTime(o.f0, t);
    if (o.f1 && o.f1 !== o.f0) osc.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.gain || 0.06, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(t);
    osc.stop(t + dur + 0.03);
  };

  /* 打开旧木柜门：门闩一响 → 木框吱呀着转开 → 合页轻碰 */
  RoomAudio.prototype.cabinetOpen = function () {
    this._burst({ type: "highpass", dur: 0.045, f0: 2300, f1: 1500, q: 0.9, gain: 0.024, attack: 0.004 });
    this._thump({ type: "triangle", f0: 150, f1: 96, dur: 0.12, gain: 0.05, delay: 0.015 });
    this._burst({ type: "bandpass", dur: 0.44, f0: 210, f1: 430, q: 3.0, gain: 0.052, attack: 0.12, delay: 0.06 });
    this._burst({ type: "bandpass", dur: 0.2, f0: 640, f1: 910, q: 4.2, gain: 0.022, attack: 0.08, delay: 0.16 });
    this._burst({ type: "bandpass", dur: 0.16, f0: 1250, f1: 720, q: 2.8, gain: 0.024, attack: 0.03, delay: 0.42 });
  };
  /* 合上柜门：木框回转的摩擦 → 门板轻轻合拢的闷响 → 门闩咔哒 */
  RoomAudio.prototype.cabinetClose = function () {
    this._burst({ type: "bandpass", dur: 0.26, f0: 520, f1: 200, q: 2.4, gain: 0.036, attack: 0.07 });
    this._thump({ type: "sine", f0: 124, f1: 56, dur: 0.22, gain: 0.085, delay: 0.26 });
    this._burst({ type: "lowpass", dur: 0.18, f0: 220, f1: 90, q: 1.6, gain: 0.045, attack: 0.012, delay: 0.26 });
    this._burst({ type: "highpass", dur: 0.045, f0: 1900, f1: 1300, q: 0.9, gain: 0.024, attack: 0.004, delay: 0.36 });
  };
  /* 旧接口别名（保持兼容） */
  RoomAudio.prototype.doorOpen = function () { this.cabinetOpen(); };
  RoomAudio.prototype.doorClose = function () { this.cabinetClose(); };

  /* 从柜里取出一张档案纸：纸面抽离的沙沙声 + 手指轻提的一下 */
  RoomAudio.prototype.takeItem = function () {
    this._burst({ dur: 0.22, f0: 880, f1: 2500, q: 0.75, gain: 0.042, attack: 0.045 });
    this._burst({ dur: 0.13, f0: 2200, f1: 3300, q: 1.0, gain: 0.024, attack: 0.02, delay: 0.13 });
    this._thump({ type: "sine", f0: 196, f1: 118, dur: 0.075, gain: 0.03, delay: 0.035 });
  };
  /* 把档案纸放回柜里：纸角滑落 + 轻轻放下 */
  RoomAudio.prototype.putItem = function () {
    this._burst({ dur: 0.2, f0: 2500, f1: 1000, q: 0.72, gain: 0.034, attack: 0.05 });
    this._burst({ dur: 0.1, f0: 1100, f1: 620, q: 1.0, gain: 0.018, attack: 0.03, delay: 0.12 });
    this._thump({ type: "sine", f0: 168, f1: 92, dur: 0.09, gain: 0.036, delay: 0.25 });
  };

  /* 拆开信封、抽出信纸：封口掀开 → 信纸在纸封里滑出的长擦 → 离口的一声轻撕 */
  RoomAudio.prototype.envelopeOut = function () {
    this._burst({ dur: 0.16, f0: 1250, f1: 2600, q: 0.7, gain: 0.034, attack: 0.03 });
    this._burst({ type: "bandpass", dur: 0.5, f0: 640, f1: 1900, q: 0.62, gain: 0.05, attack: 0.17, delay: 0.08 });
    this._burst({ dur: 0.15, f0: 2700, f1: 1500, q: 1.0, gain: 0.03, attack: 0.02, delay: 0.36 });
    this._thump({ type: "sine", f0: 170, f1: 100, dur: 0.08, gain: 0.03, delay: 0.52 });
  };
  /* 把信纸塞回信封、合上封口 */
  RoomAudio.prototype.envelopeBack = function () {
    this._burst({ dur: 0.36, f0: 1750, f1: 720, q: 0.65, gain: 0.042, attack: 0.13 });
    this._burst({ dur: 0.1, f0: 900, f1: 420, q: 0.9, gain: 0.022, attack: 0.03, delay: 0.3 });
    this._thump({ type: "sine", f0: 150, f1: 84, dur: 0.09, gain: 0.038, delay: 0.4 });
  };

  /* 拆开纸团：一串细碎褶皱被一点点抹平，最后纸面舒展开的一口轻气 */
  RoomAudio.prototype.crumpleOpen = function () {
    var d = 0;
    for (var i = 0; i < 8; i++) {
      var f = 1500 + Math.random() * 2400;
      this._burst({
        type: "bandpass", dur: 0.045 + Math.random() * 0.08,
        f0: f, f1: f * (0.58 + Math.random() * 0.5), q: 1.5,
        gain: 0.032 * (1 - i * 0.055), attack: 0.008, delay: d
      });
      d += 0.042 + Math.random() * 0.052;
    }
    this._burst({ type: "lowpass", dur: 0.36, f0: 420, f1: 1250, q: 0.5, gain: 0.024, attack: 0.17, delay: 0.12 });
    this._burst({ dur: 0.16, f0: 2100, f1: 3200, q: 0.8, gain: 0.02, attack: 0.04, delay: 0.42 });
  };
  /* 把摊平的纸条重新揉回纸团：由外向内收拢的皱响 + 轻轻一按 */
  RoomAudio.prototype.crumpleFold = function () {
    var d = 0;
    for (var i = 0; i < 6; i++) {
      var f = 3000 - i * 280 + Math.random() * 400;
      this._burst({
        type: "bandpass", dur: 0.05 + Math.random() * 0.07,
        f0: f, f1: f * (0.55 + Math.random() * 0.35), q: 1.6,
        gain: 0.03 * (0.7 + i * 0.05), attack: 0.008, delay: d
      });
      d += 0.05 + Math.random() * 0.045;
    }
    this._thump({ type: "sine", f0: 150, f1: 86, dur: 0.085, gain: 0.036, delay: d + 0.03 });
  };
  /* 从柜里取出一张档案纸 */
  RoomAudio.prototype.paperOut = function () {
    this._burst({ dur: 0.26, f0: 1450, f1: 2700, q: 0.7, gain: 0.036, attack: 0.07 });
    this._burst({ dur: 0.17, f0: 2400, f1: 1300, q: 0.8, gain: 0.022, attack: 0.04, delay: 0.22 });
  };
  /* 把档案纸放回柜里 */
  RoomAudio.prototype.paperBack = function () {
    this._burst({ dur: 0.24, f0: 2600, f1: 1400, q: 0.7, gain: 0.03, attack: 0.05 });
    this._burst({ dur: 0.13, f0: 860, f1: 400, q: 1.0, gain: 0.024, attack: 0.012, delay: 0.28 });
  };

  window.RoomAudio = RoomAudio;
})();
