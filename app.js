/* ============================================================
   平安夜 · 星愿苹果 — 游戏逻辑
   ============================================================ */
(function () {
  'use strict';

  const { RARITY_META, RARITY_ORDER, APPLES, APPLE_MAP, FEATURED_ID, appleArt } = window.AppleArt;

  const SAVE_KEY = 'wish-apple-save-v1';
  const PITY_LIMIT = 80;
  const COST = { one: 160, ten: 1500 };
  const START_COINS = 16800;
  const DAILY_REWARD = 1500;
  const MAX_HISTORY = 120;
  const MILESTONES = [
    { count: 10, reward: 800 },
    { count: 20, reward: 1500 },
    { count: 35, reward: 2500 },
    { count: 50, reward: 5000 }
  ];
  const RANK = { R: 1, SR: 2, SSR: 3, UR: 4 };
  const FEATURED = APPLE_MAP[FEATURED_ID];
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  let numberFormatter = null;
  try { numberFormatter = new Intl.NumberFormat('zh-CN'); } catch (e) { /* noop */ }
  function fmt(n) {
    const v = Math.round(Number(n) || 0);
    return numberFormatter ? numberFormatter.format(v) : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }
  function pct(rate) { return (rate * 100).toFixed(2) + '%'; }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function dateLabel(ts) {
    const d = new Date(ts);
    return pad2(d.getMonth() + 1) + '/' + pad2(d.getDate()) + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }
  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function wait(ms) { return new Promise((resolve) => setTimeout(resolve, ms)); }

  function perAppleRate(apple) {
    const meta = RARITY_META[apple.rarity];
    const pool = APPLES.filter((a) => a.rarity === apple.rarity);
    if (apple.rarity === 'UR') {
      if (apple.id === FEATURED_ID) return meta.rate * 0.5;
      return meta.rate * 0.5 / Math.max(1, pool.length - 1);
    }
    return meta.rate / pool.length;
  }
  function appleRateLabel(apple) {
    const rate = perAppleRate(apple);
    return rate * 100 < 0.5 ? (rate * 100).toFixed(3) + '%' : pct(rate);
  }
  function sortApples(list) {
    return list.slice().sort((a, b) => {
      const byRarity = RARITY_ORDER.indexOf(a.rarity) - RARITY_ORDER.indexOf(b.rarity);
      return byRarity !== 0 ? byRarity : a.no - b.no;
    });
  }

  /* ============================================================
     DOM refs
     ============================================================ */
  const el = {};
  function cacheEls() {
    const ids = [
      'app', 'siteHeader', 'skyCanvas', 'coinAmount', 'soundToggle', 'rulesBtn', 'openRulesFromPanel',
      'dailyBtn', 'dailyText', 'drawTen', 'drawOne', 'pityLeft', 'pityBar', 'totalPullsHero',
      'navCollCount', 'heroStage', 'altar', 'altarOrb', 'heroApple', 'view-gacha', 'view-collection',
      'view-history', 'collCount', 'collPercent', 'progressRing', 'milestoneTrack', 'filterRow',
      'collGrid', 'historyStats', 'historyList', 'historyCount', 'modalRoot', 'toastRoot', 'revealStage',
      'revealLayer', 'heroStage'
    ];
    ids.forEach((id) => { el[id] = document.getElementById(id); });
    el.navButtons = $$('.nav-btn');
    el.views = { gacha: el['view-gacha'], collection: el['view-collection'], history: el['view-history'] };
    el.app = el.app || document.getElementById('app');
    el.podium = $('.hero-stage');
  }

  /* ============================================================
     State & persistence
     ============================================================ */
  function createFreshState() {
    return {
      coins: START_COINS,
      owned: {},
      history: [],
      pity: 0,
      totalPulls: 0,
      rarityCounts: { R: 0, SR: 0, SSR: 0, UR: 0 },
      lastDaily: null,
      milestones: [],
      sound: true
    };
  }

  let state = createFreshState();
  let ui = { view: 'gacha', filter: 'ALL', reveal: null, lastFocus: null };
  let modalState = null;
  let audioPrimed = false;
  let resetConfirmTimer = 0;
  let cardObserver = null;

  function loadState() {
    const fresh = createFreshState();
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (!raw) return fresh;
      const data = JSON.parse(raw);
      if (!data || typeof data !== 'object') return fresh;

      const owned = {};
      if (data.owned && typeof data.owned === 'object') {
        APPLES.forEach((a) => {
          const count = Number(data.owned[a.id]);
          if (Number.isFinite(count) && count > 0) owned[a.id] = Math.floor(count);
        });
      }

      const history = Array.isArray(data.history)
        ? data.history.filter((h) => h && APPLE_MAP[h.appleId] && RARITY_META[h.rarity]).slice(0, MAX_HISTORY).map((h) => ({
          time: Number.isFinite(Number(h.time)) ? Number(h.time) : Date.now(),
          appleId: h.appleId,
          rarity: h.rarity,
          isNew: !!h.isNew,
          duplicateRefund: Number.isFinite(Number(h.duplicateRefund)) ? Math.max(0, Math.floor(Number(h.duplicateRefund))) : 0,
          featured: !!h.featured,
          guaranteedTen: !!h.guaranteedTen
        }))
        : [];

      const rarityCounts = { R: 0, SR: 0, SSR: 0, UR: 0 };
      if (data.rarityCounts && typeof data.rarityCounts === 'object') {
        ['R', 'SR', 'SSR', 'UR'].forEach((r) => {
          const count = Number(data.rarityCounts[r]);
          if (Number.isFinite(count) && count > 0) rarityCounts[r] = Math.floor(count);
        });
      }

      const milestones = Array.isArray(data.milestones)
        ? Array.from(new Set(data.milestones.filter((n) => MILESTONES.some((m) => m.count === n))))
        : [];

      const coins = Number(data.coins);
      const totalPulls = Number(data.totalPulls);
      const pity = Number(data.pity);

      return {
        coins: Number.isFinite(coins) && coins >= 0 ? Math.floor(coins) : fresh.coins,
        owned,
        history,
        pity: Number.isFinite(pity) ? Math.min(PITY_LIMIT - 1, Math.max(0, Math.floor(pity))) : 0,
        totalPulls: Number.isFinite(totalPulls) && totalPulls >= 0 ? Math.floor(totalPulls) : history.length,
        rarityCounts,
        lastDaily: typeof data.lastDaily === 'string' ? data.lastDaily : null,
        milestones,
        sound: data.sound !== false
      };
    } catch (e) {
      return fresh;
    }
  }

  function saveState() {
    try { window.localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
  }

  function uniqueCount() { return Object.keys(state.owned).length; }
  function ownedCount(id) { return state.owned[id] || 0; }
  function isDailyClaimed() { return state.lastDaily === todayKey(); }

  /* ============================================================
     Sound — 全部由 Web Audio 合成，无外部音频资源
     ============================================================ */
  const AudioEngine = (() => {
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null;
    let master = null;
    let sfxBus = null;
    let musicBus = null;
    let noiseBuffer = null;
    let enabled = true;
    let musicStarted = false;
    let musicTimer = 0;
    let bar = 0;

    const CHORDS = [
      [130.81, 196.00, 329.63, 493.88],
      [110.00, 164.81, 261.63, 392.00],
      [87.31, 174.61, 261.63, 329.63],
      [98.00, 146.83, 246.94, 392.00]
    ];
    const MELODIES = [
      [659.25, 783.99, 987.77, 880.00],
      [880.00, 659.25, 783.99, 587.33],
      [698.46, 880.00, 783.99, 659.25],
      [783.99, 987.77, 880.00, 659.25]
    ];

    function makeNoise() {
      const length = Math.floor(ctx.sampleRate * 1.2);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
      return buffer;
    }

    function init() {
      if (ctx) return ctx;
      if (!AC) return null;
      try {
        ctx = new AC();
        master = ctx.createGain();
        master.gain.value = enabled ? 0.9 : 0;
        master.connect(ctx.destination);
        sfxBus = ctx.createGain();
        sfxBus.gain.value = 0.8;
        sfxBus.connect(master);
        musicBus = ctx.createGain();
        musicBus.gain.value = 0.62;
        musicBus.connect(master);
        noiseBuffer = makeNoise();
      } catch (e) {
        ctx = null;
        master = sfxBus = musicBus = null;
      }
      return ctx;
    }

    function ensure() {
      const c = init();
      if (!c) return null;
      if (c.state === 'suspended') c.resume().catch(() => {});
      return c;
    }

    function rampMaster(value, time) {
      if (!ctx || !master) return;
      const t = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(t);
        master.gain.setTargetAtTime(value, t, time || 0.12);
      } catch (e) {
        master.gain.value = value;
      }
    }

    function tone(opts) {
      if (!ctx) return;
      const {
        freq = 440, at = 0, dur = 0.4, type = 'sine', vol = 0.08,
        attack = 0.008, dest = sfxBus, endFreq = null, detune = 0
      } = opts || {};
      try {
        const t0 = ctx.currentTime + Math.max(0, at);
        const osc = ctx.createOscillator();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, t0);
        if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endFreq), t0 + dur);
        if (detune) osc.detune.value = detune;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol), t0 + Math.max(0.004, attack));
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(dest || sfxBus);
        osc.start(t0);
        osc.stop(t0 + dur + 0.06);
      } catch (e) { /* ignore audio errors */ }
    }

    function noise(at, dur, vol, type, freq, q, dest) {
      if (!ctx || !noiseBuffer) return;
      try {
        const t0 = ctx.currentTime + Math.max(0, at);
        const src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        const filter = ctx.createBiquadFilter();
        filter.type = type || 'bandpass';
        filter.frequency.value = freq || 1400;
        filter.Q.value = q || 0.9;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol || 0.05), t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        src.connect(filter);
        filter.connect(g);
        g.connect(dest || sfxBus);
        src.start(t0);
        src.stop(t0 + dur + 0.05);
      } catch (e) { /* ignore audio errors */ }
    }

    function bell(freq, at, dur, vol, dest) {
      const partials = [[1, 1], [2, 0.32], [2.76, 0.16], [4.1, 0.07]];
      partials.forEach(([mult, amp]) => {
        tone({ freq: freq * mult, at, dur: dur * (mult > 2 ? 0.55 : 1), type: 'sine', vol: vol * amp, attack: 0.006, dest: dest || musicBus });
      });
    }

    function pad(freq, at, dur, vol, dest) {
      if (!ctx) return;
      const t0 = ctx.currentTime + Math.max(0, at);
      const layers = [
        ['sine', 1, 1],
        ['triangle', 1, 0.25],
        ['sine', 2, 0.1]
      ];
      layers.forEach(([type, mult, mix]) => {
        try {
          const osc = ctx.createOscillator();
          osc.type = type;
          osc.frequency.value = freq * mult;
          const g = ctx.createGain();
          const attack = Math.min(1.7, dur * 0.34);
          g.gain.setValueAtTime(0.0001, t0);
          g.gain.linearRampToValueAtTime(Math.max(0.0001, vol * mix), t0 + attack);
          g.gain.setValueAtTime(Math.max(0.0001, vol * mix), t0 + Math.max(attack, dur - 2.2));
          g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
          osc.connect(g);
          g.connect(dest || musicBus);
          osc.start(t0);
          osc.stop(t0 + dur + 0.1);
        } catch (e) { /* ignore */ }
      });
    }

    function scheduleBar() {
      if (!ctx) return;
      const t = ctx.currentTime + 0.06;
      const chord = CHORDS[bar % CHORDS.length];
      chord.forEach((f, i) => pad(f, t, 5.8, 0.034 - i * 0.004));
      pad(chord[0] / 2, t, 6.0, 0.036);

      const melody = MELODIES[bar % MELODIES.length];
      const times = [0.75, 1.85, 2.98, 4.12];
      melody.forEach((f, i) => {
        if ((bar + i) % 5 === 3) return;
        bell(f, t + times[i], 2.7, 0.032);
        if (i === 0 || i === 2) bell(f * 2, t + times[i] + 0.16, 1.4, 0.01);
      });

      if (bar % 2 === 0) noise(t + 0.2, 4.8, 0.006, 'highpass', 5200, 0.5, musicBus);
      bar++;
    }

    function startMusic() {
      if (!ctx || musicStarted || !enabled) return;
      musicStarted = true;
      scheduleBar();
      musicTimer = window.setInterval(scheduleBar, 5300);
    }

    function stopMusic() {
      if (musicTimer) window.clearInterval(musicTimer);
      musicTimer = 0;
      musicStarted = false;
    }

    function prime() {
      const c = ensure();
      if (!c) return;
      if (enabled) startMusic();
    }

    function setEnabled(value) {
      enabled = !!value;
      if (!ctx) return;
      if (enabled) {
        ensure();
        rampMaster(0.9, 0.12);
        startMusic();
      } else {
        rampMaster(0, 0.08);
        stopMusic();
      }
    }

    function sfx(name) {
      if (!ctx) return;
      const t = 0;
      switch (name) {
        case 'ui':
          tone({ freq: 840, dur: 0.08, vol: 0.018, type: 'triangle' });
          break;
        case 'page':
          tone({ freq: 587.33, dur: 0.16, vol: 0.025, type: 'sine' });
          tone({ freq: 880, at: 0.04, dur: 0.22, vol: 0.02, type: 'sine' });
          break;
        case 'deny':
          tone({ freq: 220, dur: 0.16, vol: 0.07, type: 'triangle', endFreq: 150 });
          tone({ freq: 185, at: 0.15, dur: 0.25, vol: 0.06, type: 'triangle', endFreq: 120 });
          break;
        case 'draw':
          noise(0, 0.58, 0.045, 'bandpass', 700, 0.8);
          tone({ freq: 392, dur: 0.5, vol: 0.035, type: 'sine', endFreq: 880 });
          tone({ freq: 659.25, at: 0.22, dur: 0.4, vol: 0.03, type: 'sine', endFreq: 1318.5 });
          break;
        case 'daily':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => bell(f, i * 0.09, 1.2, 0.08, sfxBus));
          break;
        case 'coin':
          bell(1318.5, 0, 0.7, 0.05, sfxBus);
          bell(1567.98, 0.08, 0.6, 0.035, sfxBus);
          break;
        case 'orb':
          bell(880, 0, 1.0, 0.045, sfxBus);
          bell(1318.5, 0.12, 0.9, 0.028, sfxBus);
          break;
        case 'R':
          tone({ freq: 523.25, dur: 0.38, vol: 0.06, type: 'sine' });
          tone({ freq: 659.25, at: 0.07, dur: 0.5, vol: 0.045, type: 'sine' });
          break;
        case 'SR':
          [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            tone({ freq: f, at: i * 0.075, dur: 0.7, vol: 0.065, type: 'sine' });
            tone({ freq: f * 2, at: i * 0.075 + 0.01, dur: 0.35, vol: 0.018, type: 'sine' });
          });
          noise(0.05, 0.55, 0.018, 'highpass', 3400, 0.7);
          break;
        case 'SSR':
          [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => bell(f, i * 0.085, 1.5, 0.08, sfxBus));
          tone({ freq: 130.81, dur: 1.2, vol: 0.11, type: 'sine', endFreq: 65.41 });
          noise(0.02, 0.85, 0.04, 'highpass', 2600, 0.6);
          break;
        case 'UR':
          tone({ freq: 110, dur: 1.9, vol: 0.24, type: 'sine', endFreq: 41.2 });
          tone({ freq: 164.81, dur: 1.6, vol: 0.14, type: 'triangle', endFreq: 82.41 });
          noise(0.03, 1.2, 0.06, 'lowpass', 900, 0.6);
          [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => {
            bell(f, 0.05 + i * 0.075, 2.4, 0.085, sfxBus);
          });
          [261.63, 329.63, 392, 523.25].forEach((f) => pad(f, 0.04, 3.2, 0.1, sfxBus));
          break;
        default:
          break;
      }
    }

    return { prime, setEnabled, sfx, ensure };
  })();

  /* ============================================================
     Sky canvas — 星空与落雪
     ============================================================ */
  let sky = null;
  let snowRaf = 0;

  function setupSky() {
    const canvas = el.skyCanvas;
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isSmall = w < 720;
    const starCount = Math.round(Math.min(isSmall ? 95 : 150, Math.max(55, (w * h) / 14000)));
    const flakeCount = Math.round(Math.min(isSmall ? 44 : 88, Math.max(28, w / 18)));
    const colors = ['255,255,255', '255,241,207', '205,228,255', '255,216,168'];
    const stars = [];
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.92,
        r: Math.random() * 1.35 + 0.35,
        color: colors[Math.floor(Math.random() * colors.length)],
        base: Math.random() * 0.55 + 0.22,
        speed: Math.random() * 0.9 + 0.35,
        phase: Math.random() * Math.PI * 2,
        big: Math.random() > 0.955
      });
    }
    const flakes = [];
    for (let i = 0; i < flakeCount; i++) {
      flakes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.9 + 0.65,
        vy: Math.random() * 0.42 + 0.18,
        vx: Math.random() * 0.22 - 0.08,
        phase: Math.random() * Math.PI * 2,
        drift: Math.random() * 0.35 + 0.12,
        alpha: Math.random() * 0.55 + 0.28
      });
    }
    sky = { canvas, ctx, w, h, stars, flakes };

    if (!reduceMotion) {
      if (!snowRaf) snowRaf = window.requestAnimationFrame(skyTick);
    } else {
      drawSky(1800);
    }
  }

  function drawSky(time) {
    if (!sky) return;
    const s = sky;
    const ctx = s.ctx;
    ctx.clearRect(0, 0, s.w, s.h);

    for (let i = 0; i < s.stars.length; i++) {
      const st = s.stars[i];
      const a = Math.max(0.05, st.base * (0.58 + 0.42 * Math.sin(time * 0.001 * st.speed + st.phase)));
      ctx.beginPath();
      ctx.fillStyle = 'rgba(' + st.color + ',' + a.toFixed(3) + ')';
      if (st.big) {
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-st.r * 2.1, -0.45, st.r * 4.2, 0.9);
        ctx.fillRect(-0.45, -st.r * 2.1, 0.9, st.r * 4.2);
        ctx.restore();
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r * 0.9, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    for (let i = 0; i < s.flakes.length; i++) {
      const f = s.flakes[i];
      const x = f.x + Math.sin(time * 0.00028 + f.phase) * 34 * f.drift + (reduceMotion ? 0 : time * 0.004 * f.vx);
      const y = reduceMotion ? f.y : f.y;
      ctx.beginPath();
      ctx.fillStyle = 'rgba(233,244,255,' + f.alpha.toFixed(3) + ')';
      ctx.arc(((x % (s.w + 20)) + (s.w + 20)) % (s.w + 20) - 10, y, f.r, 0, Math.PI * 2);
      ctx.fill();
      if (f.r > 2.1) {
        ctx.beginPath();
        ctx.fillStyle = 'rgba(255,255,255,.15)';
        ctx.arc(((x % (s.w + 20)) + (s.w + 20)) % (s.w + 20) - 10, y, f.r * 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function skyTick(time) {
    if (!sky) return;
    const s = sky;
    const t = time || 0;
    // Stars are drawn with the current time; snow is advanced by position each frame.
    drawSky(t);
    for (let i = 0; i < s.flakes.length; i++) {
      const f = s.flakes[i];
      f.y += f.vy;
      f.x += f.vx + Math.sin(t * 0.0006 + f.phase) * 0.16;
      if (f.y > s.h + 8) { f.y = -8; f.x = Math.random() * s.w; }
      if (f.x > s.w + 12) f.x = -12;
      if (f.x < -12) f.x = s.w + 12;
    }
    snowRaf = window.requestAnimationFrame(skyTick);
  }

  /* ============================================================
     Rendering — 顶栏、收藏、记录
     ============================================================ */
  let lastCoinText = '';

  function renderCoins() {
    const text = fmt(state.coins);
    if (lastCoinText === text) return;
    lastCoinText = text;
    el.coinAmount.textContent = text;
    el.coinAmount.classList.remove('is-bump');
    // force animation restart
    void el.coinAmount.offsetWidth;
    el.coinAmount.classList.add('is-bump');
  }

  function updateSoundButton() {
    if (!el.soundToggle) return;
    el.soundToggle.classList.toggle('is-muted', !state.sound);
    el.soundToggle.setAttribute('aria-pressed', String(!!state.sound));
    el.soundToggle.setAttribute('aria-label', state.sound ? '关闭声音' : '开启声音');
    el.soundToggle.setAttribute('title', state.sound ? '声音：开' : '声音：关');
  }

  function updateHUD() {
    renderCoins();
    const unique = uniqueCount();
    if (el.navCollCount) el.navCollCount.textContent = unique + '/' + APPLES.length;
    if (el.totalPullsHero) el.totalPullsHero.textContent = fmt(state.totalPulls);

    const left = Math.max(1, PITY_LIMIT - state.pity);
    if (el.pityLeft) el.pityLeft.textContent = left;
    if (el.pityBar) el.pityBar.style.width = Math.min(100, (state.pity / PITY_LIMIT) * 100).toFixed(2) + '%';

    const claimed = isDailyClaimed();
    if (el.dailyBtn) {
      el.dailyBtn.disabled = claimed;
      el.dailyBtn.classList.toggle('is-claimed', claimed);
      el.dailyBtn.setAttribute('aria-label', claimed ? '今日星愿已领取' : '领取今日星愿，1500 星愿币');
    }
    if (el.dailyText) el.dailyText.textContent = claimed ? '今日星愿已领取' : '领取今日星愿 +1,500';
    updateSoundButton();
  }

  function showView(name, options) {
    const opts = options || {};
    if (!el.views[name]) return;
    ui.view = name;
    Object.keys(el.views).forEach((key) => {
      const view = el.views[key];
      const active = key === name;
      view.hidden = !active;
      view.classList.toggle('is-active', active);
    });
    el.navButtons.forEach((btn) => {
      const active = btn.dataset.view === name;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });
    if (name !== 'collection' && cardObserver) {
      cardObserver.disconnect();
      cardObserver = null;
    }
    if (name === 'collection') renderCollection();
    if (name === 'history') renderHistory();
    if (!opts.noScroll) window.scrollTo(0, 0);
    if (!opts.silent) AudioEngine.sfx('page');
  }

  function renderMilestones(unique) {
    if (!el.milestoneTrack) return;
    el.milestoneTrack.innerHTML = MILESTONES.map((m) => {
      const claimed = state.milestones.includes(m.count);
      const reached = unique >= m.count;
      return `<div class="milestone-node ${reached ? 'is-reached' : ''} ${claimed ? 'is-claimed' : ''}">
        <span class="milestone-icon" aria-hidden="true">${claimed ? '✓' : reached ? '✦' : '✧'}</span>
        <span class="milestone-copy"><b>${m.count} 种苹果</b><small>+${fmt(m.reward)} 星愿币</small></span>
        <span class="milestone-state">${claimed ? '已领取' : reached ? '已达成' : '未达成'}</span>
      </div>`;
    }).join('');
  }

  function renderFilters() {
    if (!el.filterRow) return;
    const counts = { ALL: APPLES.length };
    RARITY_ORDER.forEach((r) => { counts[r] = APPLES.filter((a) => a.rarity === r).length; });
    const filters = ['ALL'].concat(RARITY_ORDER);
    el.filterRow.innerHTML = filters.map((filter) => {
      const active = ui.filter === filter;
      const label = filter === 'ALL' ? '全部' : filter;
      return `<button class="filter-chip ${active ? 'is-active' : ''} ${filter !== 'ALL' ? 'r-' + filter : ''}" type="button" role="tab" aria-selected="${active}" data-filter="${filter}">${label}<span>${counts[filter]}</span></button>`;
    }).join('');
  }

  function collectionCard(apple) {
    const count = ownedCount(apple.id);
    const owned = count > 0;
    const uid = 'coll-' + apple.id;
    return `<button class="coll-card r-${apple.rarity} ${owned ? 'is-owned' : 'is-locked'}" type="button" data-apple-id="${apple.id}" aria-label="${owned ? escapeHtml(apple.name) + '，' + apple.rarity + '，已拥有 ' + count + ' 个' : '尚未获得的 ' + apple.rarity + ' 苹果'}">
      <span class="coll-card-glow" aria-hidden="true"></span>
      <span class="coll-top">
        <span class="coll-no">NO. ${pad2(apple.no)}</span>
        <span class="rarity-badge r-${apple.rarity}">${apple.rarity}</span>
      </span>
      <span class="coll-art">
        ${appleArt(apple, uid)}
        ${owned ? '' : '<span class="coll-lock" aria-hidden="true">?</span>'}
      </span>
      <span class="coll-info">
        <span class="coll-name">${owned ? escapeHtml(apple.name) : '？？？'}</span>
        <span class="coll-sub">${owned ? escapeHtml(apple.title) : '尚未相遇'}</span>
        <span class="coll-foot">
          ${owned
            ? `<span class="coll-count">已获得 <b>×${count}</b></span><span class="coll-cta">查看 <i>→</i></span>`
            : '<span class="coll-hint">在星愿中等待与你相遇</span>'}
        </span>
      </span>
      <span class="coll-corner" aria-hidden="true">✦</span>
    </button>`;
  }

  function observeCollectionCards() {
    if (cardObserver) {
      cardObserver.disconnect();
      cardObserver = null;
    }
    if (!el.collGrid) return;
    const cards = $$('.coll-card.is-owned', el.collGrid);
    if (reduceMotion || !('IntersectionObserver' in window)) {
      cards.forEach((card) => card.classList.remove('is-paused'));
      return;
    }
    cards.forEach((card) => card.classList.add('is-paused'));
    cardObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle('is-paused', !entry.isIntersecting);
      });
    }, { rootMargin: '120px 0px', threshold: 0.01 });
    cards.forEach((card) => cardObserver.observe(card));
  }

  function renderCollection() {
    const unique = uniqueCount();
    const total = APPLES.length;
    const percent = total ? Math.round((unique / total) * 100) : 0;
    if (el.collCount) el.collCount.textContent = unique;
    if (el.collPercent) el.collPercent.textContent = percent + '%';
    if (el.progressRing) {
      el.progressRing.style.setProperty('--pct', percent);
      el.progressRing.setAttribute('aria-label', '图鉴完成度 ' + percent + '%，已收集 ' + unique + ' / ' + total);
    }
    renderMilestones(unique);
    renderFilters();
    if (el.collGrid) {
      const list = sortApples(APPLES).filter((a) => ui.filter === 'ALL' || a.rarity === ui.filter);
      el.collGrid.classList.toggle('is-filtered', ui.filter !== 'ALL');
      el.collGrid.innerHTML = list.map(collectionCard).join('');
      if (ui.view === 'collection') observeCollectionCards();
    }
  }

  function renderHistory() {
    if (el.historyStats) {
      const unique = uniqueCount();
      const stats = [
        { label: '累计祈愿', value: fmt(state.totalPulls), unit: '次', sub: '每一次都是心愿', icon: '✦' },
        { label: 'UR 降临', value: fmt(state.rarityCounts.UR || 0), unit: '枚', sub: '圣辉苹果', icon: '✧' },
        { label: 'SSR 星辉', value: fmt(state.rarityCounts.SSR || 0), unit: '枚', sub: '星辉苹果', icon: '✧' },
        { label: '图鉴收集', value: unique + '', unit: '/' + APPLES.length, sub: '雪夜果园', icon: '❖' }
      ];
      el.historyStats.innerHTML = stats.map((s) => `<div class="stat-card">
        <span class="stat-icon" aria-hidden="true">${s.icon}</span>
        <span class="stat-label">${s.label}</span>
        <span class="stat-value">${s.value}<small>${s.unit}</small></span>
        <span class="stat-sub">${s.sub}</span>
      </div>`).join('');
    }

    if (el.historyCount) {
      el.historyCount.textContent = state.history.length
        ? '最近 ' + state.history.length + ' 条' + (state.totalPulls > state.history.length ? ' · 仅保留最近 ' + MAX_HISTORY + ' 次' : '')
        : '共 0 条记录';
    }

    if (!el.historyList) return;
    if (!state.history.length) {
      el.historyList.innerHTML = `<div class="history-empty">
        <span class="empty-star" aria-hidden="true">✦</span>
        <h3>还没有祈愿记录</h3>
        <p>去星愿树下许下第一个愿望吧。</p>
        <button class="btn btn-gold" type="button" data-view="gacha">去祈愿</button>
      </div>`;
      return;
    }

    el.historyList.innerHTML = state.history.map((entry) => {
      const apple = APPLE_MAP[entry.appleId];
      return `<div class="hist-row r-${entry.rarity}">
        <span class="hist-time">${dateLabel(entry.time)}</span>
        <span class="rarity-badge r-${entry.rarity}">${entry.rarity}</span>
        <span class="hist-name">${escapeHtml(apple.name)}${entry.featured ? '<em>概率提升</em>' : ''}</span>
        <span class="hist-note">${entry.isNew ? '<b class="hist-new">NEW</b>' : '<span class="hist-dup">重复 +' + fmt(entry.duplicateRefund) + '</span>'}</span>
      </div>`;
    }).join('');
  }

  function renderAll() {
    updateHUD();
    renderCollection();
    renderHistory();
    updateSoundButton();
  }

  /* ============================================================
     Gacha
     ============================================================ */
  function rollRarity() {
    const value = Math.random() * 100;
    if (value < 2) return 'UR';
    if (value < 12) return 'SSR';
    if (value < 40) return 'SR';
    return 'R';
  }

  function pickApple(rarity) {
    const pool = APPLES.filter((a) => a.rarity === rarity);
    if (rarity === 'UR') {
      if (Math.random() < 0.5) return FEATURED;
      const others = pool.filter((a) => a.id !== FEATURED_ID);
      return others[Math.floor(Math.random() * others.length)];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function generateRaw(count, startPity) {
    let pity = startPity;
    const raw = [];
    for (let i = 0; i < count; i++) {
      pity++;
      let rarity = pity >= PITY_LIMIT ? 'UR' : rollRarity();
      if (rarity === 'UR') pity = 0;
      raw.push({ apple: pickApple(rarity), rarity });
    }
    if (count === 10 && raw.every((r) => r.rarity === 'R')) {
      raw[raw.length - 1] = { apple: pickApple('SR'), rarity: 'SR', guaranteedTen: true };
    }
    return { raw, pity };
  }

  function pulseShortage() {
    const pill = $('.coin-pill');
    if (!pill) return;
    pill.classList.remove('is-short');
    void pill.offsetWidth;
    pill.classList.add('is-short');
    window.setTimeout(() => pill.classList.remove('is-short'), 700);
  }

  function performDraw(count) {
    if (ui.reveal) return;
    if (count !== 1 && count !== 10) return;
    const cost = count === 10 ? COST.ten : COST.one;
    if (state.coins < cost) {
      showToast('星愿币不足，还差 ' + fmt(cost - state.coins) + ' 星愿币', 'warn');
      pulseShortage();
      AudioEngine.sfx('deny');
      return;
    }

    AudioEngine.sfx('draw');
    state.coins -= cost;

    const generated = generateRaw(count, state.pity);
    state.pity = generated.pity;

    const owned = Object.assign({}, state.owned);
    const rarityCounts = Object.assign({}, state.rarityCounts);
    let refundTotal = 0;
    let newCount = 0;
    const timestamp = Date.now();

    const results = generated.raw.map((item) => {
      const apple = item.apple;
      const before = owned[apple.id] || 0;
      const isNew = before === 0;
      owned[apple.id] = before + 1;
      let duplicateRefund = 0;
      if (isNew) newCount++;
      else {
        duplicateRefund = RARITY_META[item.rarity].dup;
        refundTotal += duplicateRefund;
      }
      rarityCounts[item.rarity] = (rarityCounts[item.rarity] || 0) + 1;
      return { apple, rarity: item.rarity, isNew, duplicateRefund, guaranteedTen: !!item.guaranteedTen };
    });

    state.owned = owned;
    state.rarityCounts = rarityCounts;
    state.totalPulls += count;
    state.coins += refundTotal;

    const unique = uniqueCount();
    const achieved = MILESTONES.filter((m) => unique >= m.count && !state.milestones.includes(m.count));
    let milestoneTotal = 0;
    achieved.forEach((m) => {
      state.milestones.push(m.count);
      state.coins += m.reward;
      milestoneTotal += m.reward;
    });

    const entries = results.map((r, index) => ({
      time: timestamp + index,
      appleId: r.apple.id,
      rarity: r.rarity,
      isNew: r.isNew,
      duplicateRefund: r.duplicateRefund,
      featured: r.apple.id === FEATURED_ID,
      guaranteedTen: r.guaranteedTen
    }));
    state.history = entries.reverse().concat(state.history).slice(0, MAX_HISTORY);

    saveState();
    updateHUD();
    renderCollection();
    renderHistory();

    const session = createRevealSession(results, count, {
      refund: refundTotal,
      newCount,
      achieved,
      milestoneTotal
    });
    openReveal(session);
  }

  function claimDaily() {
    if (isDailyClaimed()) {
      showToast('今日星愿已领取，明天再来吧');
      return;
    }
    state.lastDaily = todayKey();
    state.coins += DAILY_REWARD;
    saveState();
    updateHUD();
    AudioEngine.sfx('daily');
    showToast('今日星愿 +' + fmt(DAILY_REWARD) + ' 星愿币', 'reward');
  }

  function toggleSound() {
    state.sound = !state.sound;
    AudioEngine.setEnabled(state.sound);
    if (state.sound) AudioEngine.prime();
    updateSoundButton();
    saveState();
    AudioEngine.sfx('ui');
    showToast(state.sound ? '声音已开启' : '声音已关闭', 'info');
  }

  /* ============================================================
     Reveal
     ============================================================ */
  let revealSeq = 0;

  function createRevealSession(results, count, meta) {
    const maxRarity = RARITY_ORDER.find((r) => results.some((item) => item.rarity === r)) || 'R';
    return {
      id: ++revealSeq,
      results,
      count,
      meta,
      maxRarity,
      currentRarity: 'R',
      done: false,
      cancelled: false,
      layer: null,
      revealed: new Set(),
      returnFocus: document.activeElement,
      cinemaResolve: null,
      cinemaEl: null,
      cinemaTimer: 0,
      dismissCinema: null,
      flashTimer: 0
    };
  }

  function makeRevealParticles(count) {
    const colors = ['#fff5d6', '#ffd98e', '#bcecff', '#ffd0e8', '#e3d6ff'];
    let out = '';
    for (let i = 0; i < count; i++) {
      const x = (Math.random() * 100).toFixed(2);
      const y = (Math.random() * 100).toFixed(2);
      const size = (Math.random() * 12 + 5).toFixed(1);
      const dur = (Math.random() * 5 + 5).toFixed(2);
      const delay = (-Math.random() * 8).toFixed(2);
      const color = colors[Math.floor(Math.random() * colors.length)];
      out += `<i style="left:${x}%;top:${y}%;--s:${size}px;--dur:${dur}s;--delay:${delay}s;--pc:${color}">${i % 3 === 0 ? '✧' : '✦'}</i>`;
    }
    return out;
  }

  function pullCardHTML(result, index, session) {
    const uid = 'rv-' + session.id + '-' + index;
    return `<article class="pull-card r-${result.rarity}" data-rarity="${result.rarity}" data-index="${index}" style="--i:${index}" aria-label="尚未揭晓">
      <span class="pull-aura" aria-hidden="true"></span>
      <div class="pull-card-inner">
        <div class="pull-face pull-back" aria-hidden="true">
          <span class="back-frame"></span>
          <span class="back-stars">✦</span>
          <span class="back-seal"><i>✦</i><b>星愿</b></span>
          <span class="back-ornament">✧</span>
          <small>WISH ORCHARD</small>
        </div>
        <div class="pull-face pull-front">
          <span class="front-watermark" aria-hidden="true">${result.rarity}</span>
          <div class="front-top">
            <span class="rarity-badge r-${result.rarity}">${result.rarity}</span>
            ${result.isNew ? '<span class="new-flag">NEW</span>' : '<span class="dup-flag">重复</span>'}
          </div>
          <div class="front-art">${appleArt(result.apple, uid)}</div>
          <div class="front-meta">
            <h3>${escapeHtml(result.apple.name)}</h3>
            <p>${result.isNew ? escapeHtml(result.apple.title) : '星愿币 +' + fmt(result.duplicateRefund)}</p>
          </div>
          <span class="front-shine" aria-hidden="true"></span>
        </div>
      </div>
    </article>`;
  }

  function openReveal(session) {
    const layer = document.createElement('div');
    layer.className = 'reveal-layer';
    layer.dataset.rarity = 'R';
    layer.dataset.count = session.count === 10 ? 'ten' : 'single';
    layer.tabIndex = -1;
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.setAttribute('aria-label', '祈愿结果');

    const particleCount = session.maxRarity === 'UR' ? 48 : session.maxRarity === 'SSR' ? 38 : 26;

    layer.innerHTML = `
      <div class="reveal-aurora" aria-hidden="true"></div>
      <div class="reveal-rays" aria-hidden="true"></div>
      <div class="reveal-particles" aria-hidden="true">${makeRevealParticles(particleCount)}</div>
      <div class="reveal-flash" aria-hidden="true"></div>
      <header class="reveal-top">
        <p class="reveal-kicker">CHRISTMAS EVE GACHA</p>
        <h2 class="reveal-title">星愿回应</h2>
      </header>
      <div class="reveal-stage ${session.count === 1 ? 'is-single-stage' : 'is-ten-stage'}">
        <div class="pull-grid ${session.count === 10 ? 'is-ten' : 'is-single'}">
          ${session.results.map((r, i) => pullCardHTML(r, i, session)).join('')}
        </div>
      </div>
      <footer class="reveal-footer">
        <div class="reveal-summary" hidden></div>
        <div class="reveal-hint-row">
          <span class="reveal-hint">星愿正在落下<span class="reveal-dots">…</span></span>
          <button class="reveal-skip" type="button">跳过 <span>››</span></button>
        </div>
        <div class="reveal-actions" hidden>
          <button class="btn btn-soft" type="button" data-reveal-action="close">收下苹果</button>
          <button class="btn btn-gold" type="button" data-reveal-action="again">再祈愿${session.count === 10 ? '十次' : '一次'} <small>✦ ${fmt(session.count === 10 ? COST.ten : COST.one)}</small></button>
        </div>
      </footer>`;

    session.layer = layer;
    ui.reveal = session;
    document.body.appendChild(layer);
    updateScrollLock();

    layer.addEventListener('click', (event) => {
      const skip = event.target.closest('.reveal-skip');
      if (skip) { skipReveal(session); return; }
      const action = event.target.closest('[data-reveal-action]');
      if (!action) return;
      if (action.dataset.revealAction === 'close') closeReveal();
      else if (action.dataset.revealAction === 'again') drawAgainFromReveal();
    });

    window.requestAnimationFrame(() => {
      layer.classList.add('is-entered');
    });

    window.setTimeout(() => layer.focus({ preventScroll: true }), 40);

    if (reduceMotion) {
      window.requestAnimationFrame(() => {
        layer.classList.add('is-skipped');
        skipReveal(session);
      });
    } else {
      window.setTimeout(() => {
        if (ui.reveal === session) runReveal(session);
      }, 720);
    }
  }

  async function runReveal(session) {
    if (ui.reveal !== session || session.cancelled || session.done) return;
    await wait(520);
    if (ui.reveal !== session || session.cancelled || session.done) return;

    let urCinemaPlayed = false;
    for (let i = 0; i < session.results.length; i++) {
      if (ui.reveal !== session || session.cancelled || session.done) return;
      const result = session.results[i];

      if (result.rarity === 'UR' && !urCinemaPlayed) {
        urCinemaPlayed = true;
        await playUrCinematic(session, result);
        if (ui.reveal !== session || session.cancelled || session.done) return;
      }

      flipCard(session, i);
      const pause = { R: 390, SR: 560, SSR: 820, UR: 1100 }[result.rarity] || 450;
      await wait(pause);
    }

    if (ui.reveal === session && !session.cancelled && !session.done) completeReveal(session);
  }

  function flipCard(session, index) {
    const card = session.layer ? session.layer.querySelector('.pull-card[data-index="' + index + '"]') : null;
    if (!card || card.classList.contains('flipped')) return;
    const result = session.results[index];
    card.classList.add('flipped');
    card.setAttribute('aria-label', result.apple.name + '，' + result.rarity + '，' + (result.isNew ? '新获得' : '重复'));
    session.revealed.add(index);
    revealAtmosphere(session, result.rarity);
    AudioEngine.sfx(result.rarity);
    if (session.count === 10) scrollRevealedCardIntoView(session, card);
  }

  function revealAtmosphere(session, rarity) {
    if (!session.layer || RANK[rarity] <= RANK[session.currentRarity]) return;
    session.currentRarity = rarity;
    session.layer.dataset.rarity = rarity;
    const flash = session.layer.querySelector('.reveal-flash');
    session.layer.classList.remove('is-flashing');
    if (flash) void flash.offsetWidth;
    session.layer.classList.add('is-flashing');
    window.clearTimeout(session.flashTimer);
    session.flashTimer = window.setTimeout(() => {
      if (session.layer) session.layer.classList.remove('is-flashing');
    }, 880);
  }

  function scrollRevealedCardIntoView(session, card) {
    const stage = session.layer && session.layer.querySelector('.reveal-stage');
    if (!stage || stage.scrollHeight <= stage.clientHeight + 6) return;
    const stageRect = stage.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    if (cardRect.top >= stageRect.top + 8 && cardRect.bottom <= stageRect.bottom - 8) return;
    const target = stage.scrollTop + (cardRect.top - stageRect.top) - (stage.clientHeight - cardRect.height) / 2;
    try {
      stage.scrollTo({ top: Math.max(0, target), behavior: reduceMotion ? 'auto' : 'smooth' });
    } catch (e) {
      stage.scrollTop = Math.max(0, target);
    }
  }

  function buildSummaryHtml(session) {
    const meta = session.meta || {};
    const parts = [];
    if (meta.newCount > 0 && meta.refund > 0) {
      parts.push('获得新苹果 <b>' + meta.newCount + '</b> 种 · 重复转化 <b>+' + fmt(meta.refund) + '</b> 星愿币');
    } else if (meta.newCount > 0) {
      parts.push('获得新苹果 <b>' + meta.newCount + '</b> 种');
    } else if (meta.refund > 0) {
      parts.push('重复苹果转化 <b>+' + fmt(meta.refund) + '</b> 星愿币');
    }
    if (meta.milestoneTotal > 0) {
      parts.push('图鉴里程碑 <b>+' + fmt(meta.milestoneTotal) + '</b> 星愿币');
    }
    return parts.map((part) => '<span>' + part + '</span>').join('<i aria-hidden="true">✦</i>');
  }

  function updateAgainButton(session) {
    if (!session.layer) return;
    const btn = session.layer.querySelector('[data-reveal-action="again"]');
    if (!btn) return;
    const cost = session.count === 10 ? COST.ten : COST.one;
    btn.classList.toggle('is-short', state.coins < cost);
    btn.setAttribute('aria-disabled', state.coins < cost ? 'true' : 'false');
  }

  function completeReveal(session) {
    if (!session.layer || session.done) return;
    session.done = true;
    session.cancelled = true;
    if (session.dismissCinema) session.dismissCinema(true);

    const layer = session.layer;
    session.results.forEach((result, index) => {
      const card = layer.querySelector('.pull-card[data-index="' + index + '"]');
      if (card) {
        card.classList.add('flipped');
        card.setAttribute('aria-label', result.apple.name + '，' + result.rarity + '，' + (result.isNew ? '新获得' : '重复'));
      }
    });

    window.clearTimeout(session.flashTimer);
    layer.classList.remove('is-flashing');
    layer.dataset.rarity = session.maxRarity;
    session.currentRarity = session.maxRarity;

    const title = $('.reveal-title', layer);
    if (title) title.textContent = '星愿已至';
    const hintRow = $('.reveal-hint-row', layer);
    if (hintRow) hintRow.hidden = true;
    const summary = $('.reveal-summary', layer);
    if (summary) {
      const html = buildSummaryHtml(session);
      summary.innerHTML = html;
      summary.hidden = !html;
    }
    const actions = $('.reveal-actions', layer);
    if (actions) actions.hidden = false;
    updateAgainButton(session);
    layer.classList.add('is-done');

    const again = layer.querySelector('[data-reveal-action="again"]');
    const closeBtn = layer.querySelector('[data-reveal-action="close"]');
    const focusTarget = again && again.getAttribute('aria-disabled') === 'false' ? again : closeBtn;
    window.setTimeout(() => {
      if (ui.reveal === session && focusTarget) focusTarget.focus({ preventScroll: true });
      else if (ui.reveal === session) layer.focus({ preventScroll: true });
    }, 160);
  }

  function skipReveal(session) {
    if (!session || session.done || ui.reveal !== session) return;
    if (session.dismissCinema) session.dismissCinema(true);
    session.layer.classList.add('is-skipped');
    completeReveal(session);
  }

  function closeReveal(instant) {
    const session = ui.reveal;
    if (!session) return;
    session.cancelled = true;
    if (session.dismissCinema) session.dismissCinema(true);
    window.clearTimeout(session.cinemaTimer);
    const layer = session.layer;
    if (layer) {
      layer.classList.remove('is-entered');
      layer.classList.add('is-closing');
      if (instant) {
        layer.remove();
      } else {
        window.setTimeout(() => layer.remove(), 220);
      }
    }
    ui.reveal = null;
    updateScrollLock();
    const returnFocus = session.returnFocus;
    if (!instant && returnFocus && typeof returnFocus.focus === 'function' && document.contains(returnFocus)) {
      window.setTimeout(() => {
        if (!ui.reveal && !modalState) returnFocus.focus({ preventScroll: true });
      }, 210);
    }
  }

  function drawAgainFromReveal() {
    const session = ui.reveal;
    if (!session || !session.done) return;
    const cost = session.count === 10 ? COST.ten : COST.one;
    if (state.coins < cost) {
      AudioEngine.sfx('deny');
      showToast('星愿币不足，还差 ' + fmt(cost - state.coins) + ' 星愿币', 'warn');
      const btn = session.layer ? session.layer.querySelector('[data-reveal-action="again"]') : null;
      if (btn) {
        btn.classList.remove('is-shaking');
        void btn.offsetWidth;
        btn.classList.add('is-shaking');
        window.setTimeout(() => btn.classList.remove('is-shaking'), 520);
      }
      return;
    }
    const count = session.count;
    closeReveal(true);
    window.setTimeout(() => performDraw(count), 160);
  }

  function playUrCinematic(session, result) {
    return new Promise((resolve) => {
      if (!session.layer || session.cancelled || session.done) { resolve(); return; }
      const layer = session.layer;
      AudioEngine.sfx('UR');
      session.currentRarity = 'UR';
      layer.dataset.rarity = 'UR';

      let sparks = '';
      for (let i = 0; i < 22; i++) {
        const left = (Math.random() * 100).toFixed(2);
        const top = (Math.random() * 100).toFixed(2);
        const size = (Math.random() * 20 + 8).toFixed(1);
        const delay = (Math.random() * 1.6).toFixed(2);
        sparks += `<i style="left:${left}%;top:${top}%;--s:${size}px;--dl:${delay}s">${i % 2 ? '✦' : '✧'}</i>`;
      }

      const cinema = document.createElement('div');
      cinema.className = 'ur-cinema';
      cinema.innerHTML = `
        <div class="ur-cinema-veil" aria-hidden="true"></div>
        <div class="ur-cinema-rays" aria-hidden="true"></div>
        <div class="ur-cinema-bgtext" aria-hidden="true">UR</div>
        <div class="ur-cinema-rings" aria-hidden="true"><span></span><span></span><span></span></div>
        <div class="ur-cinema-art">${appleArt(result.apple, 'cinema-' + session.id + '-' + result.apple.id)}</div>
        <div class="ur-cinema-copy">
          <span class="ur-cinema-tag">ULTRA RARE · 圣辉降临</span>
          <h2>${escapeHtml(result.apple.name)}</h2>
          <p>${escapeHtml(result.apple.title)} · 星愿回应了你</p>
        </div>
        <div class="ur-cinema-sparks" aria-hidden="true">${sparks}</div>
        <button class="ur-cinema-skip" type="button">跳过全部</button>
        <span class="ur-cinema-continue" aria-hidden="true">点击继续</span>`;

      layer.appendChild(cinema);
      layer.classList.add('is-cinema');
      session.cinemaEl = cinema;

      const baseParts = Array.from(layer.querySelectorAll('.reveal-top, .reveal-stage, .reveal-footer'));
      baseParts.forEach((node) => { node.inert = true; });

      const finish = (instant) => {
        if (!session.cinemaResolve) return;
        window.clearTimeout(session.cinemaTimer);
        const done = session.cinemaResolve;
        session.cinemaResolve = null;
        session.dismissCinema = null;
        if (session.layer) session.layer.classList.remove('is-cinema');
        baseParts.forEach((node) => { node.inert = false; });
        if (instant) {
          cinema.remove();
          done();
        } else {
          cinema.classList.add('is-out');
          window.setTimeout(() => {
            cinema.remove();
            done();
          }, 380);
        }
      };

      session.cinemaResolve = resolve;
      session.dismissCinema = finish;

      const skipAll = cinema.querySelector('.ur-cinema-skip');
      if (skipAll) {
        skipAll.addEventListener('click', (event) => {
          event.stopPropagation();
          skipReveal(session);
        });
      }
      cinema.addEventListener('click', () => finish(false));
      window.requestAnimationFrame(() => {
        cinema.classList.add('is-in');
        if (skipAll) window.setTimeout(() => {
          if (session.cinemaResolve) skipAll.focus({ preventScroll: true });
        }, 80);
      });
      session.cinemaTimer = window.setTimeout(() => finish(false), 3400);
    });
  }

  /* ============================================================
     Modals
     ============================================================ */
  function updateScrollLock() {
    const locked = !!(ui.reveal || modalState);
    document.body.classList.toggle('no-scroll', locked);
    if (el.app) el.app.inert = locked;
    if (modalState) el.app.inert = true;
  }

  function showModal(type, contentHtml, labelledBy, focusSelector) {
    closeModal(true, true);
    ui.lastFocus = document.activeElement;
    modalState = { type, labelledBy };
    const layer = document.createElement('div');
    layer.className = 'modal-layer';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    if (labelledBy) layer.setAttribute('aria-labelledby', labelledBy);
    layer.innerHTML = '<div class="modal-backdrop" data-modal-close></div><div class="modal-shell modal-shell-' + type + '">' + contentHtml + '</div>';
    el.modalRoot.appendChild(layer);
    updateScrollLock();
    window.requestAnimationFrame(() => layer.classList.add('is-open'));

    const focusTarget = (focusSelector && layer.querySelector(focusSelector)) || layer.querySelector('[data-autofocus]') || layer.querySelector('.modal-close') || layer.querySelector('button');
    window.setTimeout(() => { if (focusTarget) focusTarget.focus({ preventScroll: true }); }, 70);
  }

  function closeModal(instant, skipFocus) {
    const layer = el.modalRoot ? el.modalRoot.querySelector('.modal-layer') : null;
    const hadModal = !!modalState;
    modalState = null;
    if (layer) {
      layer.classList.remove('is-open');
      layer.classList.add('is-closing');
      if (instant) layer.remove();
      else window.setTimeout(() => layer.remove(), 230);
    }
    if (!ui.reveal) {
      document.body.classList.remove('no-scroll');
      if (el.app) el.app.inert = false;
    } else {
      updateScrollLock();
    }
    if (hadModal && !skipFocus) {
      const target = ui.lastFocus;
      if (target && typeof target.focus === 'function' && document.contains(target)) {
        window.setTimeout(() => {
          if (!modalState && !ui.reveal) target.focus({ preventScroll: true });
        }, instant ? 0 : 200);
      }
    }
    if (instant) ui.lastFocus = null;
  }

  function openRulesModal() {
    const rows = RARITY_ORDER.map((rarity) => {
      const meta = RARITY_META[rarity];
      const pool = APPLES.filter((a) => a.rarity === rarity);
      let detail;
      if (rarity === 'UR') {
        detail = pool.map((a) => escapeHtml(a.name) + ' ' + appleRateLabel(a) + (a.id === FEATURED_ID ? ' <em>概率提升</em>' : '')).join('<br>');
      } else {
        detail = '每种 ' + appleRateLabel(pool[0]);
      }
      return `<div class="rate-row r-${rarity}">
        <span class="rarity-badge r-${rarity}">${rarity}</span>
        <span class="rate-info"><b>${meta.name}</b><span class="rate-detail">${detail}</span></span>
        <strong class="rate-value">${pct(meta.rate)}</strong>
      </div>`;
    }).join('');

    const milestoneText = MILESTONES.map((m) => m.count + ' 种 +' + fmt(m.reward)).join(' / ');
    const otherUrs = APPLES
      .filter((a) => a.rarity === 'UR' && a.id !== FEATURED_ID)
      .map((a) => '「' + escapeHtml(a.name) + '」')
      .join('、');

    const content = `
      <button class="modal-close" type="button" data-modal-close aria-label="关闭规则">×</button>
      <header class="modal-head">
        <p class="modal-kicker">WISH RULES <span>·</span> 星愿法则</p>
        <h2 class="modal-title" id="rulesTitle">概率与规则</h2>
        <p class="modal-lead">星愿由随机数决定，每一颗苹果都有它的时刻。以下信息透明公示。</p>
      </header>
      <div class="rules-body">
        <section class="rule-section">
          <h3><span>01</span> 星愿概率</h3>
          <div class="rate-list">${rows}</div>
          <p class="rule-note">十连祈愿综合概率与单次相同，仅额外保证至少出现 1 个 SR 或以上苹果。</p>
        </section>
        <section class="rule-section">
          <h3><span>02</span> 保底与祝福</h3>
          <ul class="rule-list">
            <li><b>十连祝福</b>：每次十连祈愿至少出现 1 个 SR 或以上苹果。</li>
            <li><b>星愿保底</b>：连续 ${PITY_LIMIT} 次未获得 UR 时，第 ${PITY_LIMIT} 次祈愿必得 UR；获得 UR 后计数重置。</li>
            <li><b>概率提升</b>：出现 UR 时，有 50% 的可能是「星愿金苹果」，另外 50% 由${otherUrs}平分。</li>
            <li><b>每日星愿</b>：每天可领取一次 ${fmt(DAILY_REWARD)} 星愿币。</li>
          </ul>
        </section>
        <section class="rule-section">
          <h3><span>03</span> 重复苹果与图鉴</h3>
          <ul class="rule-list">
            <li>重复苹果会自动转化为星愿币：R +20 / SR +50 / SSR +200 / UR +800。</li>
            <li>图鉴里程碑自动发放：${milestoneText} 星愿币。</li>
            <li>初始星愿币为 ${fmt(START_COINS)}，单抽 ${COST.one}，十连 ${fmt(COST.ten)}。</li>
          </ul>
        </section>
        <section class="rule-section">
          <h3><span>04</span> 关于存档</h3>
          <p class="rule-note">星愿币、苹果图鉴、祈愿记录与保底进度仅保存在当前浏览器的本地存储中，不会上传到任何服务器。清除浏览器数据或点击下方「重置存档」后将重新开始。</p>
        </section>
      </div>
      <footer class="modal-foot">
        <button class="btn btn-soft" type="button" data-modal-close data-autofocus>我知道了</button>
        <button class="btn btn-danger-text" id="resetSaveBtn" type="button">重置存档</button>
      </footer>`;

    showModal('rules', content, 'rulesTitle');
  }

  function openAppleDetail(apple) {
    const count = ownedCount(apple.id);
    if (!count) {
      showToast('它还没听见你的愿望，再祈愿一次吧', 'info');
      AudioEngine.sfx('deny');
      return;
    }
    const meta = RARITY_META[apple.rarity];
    const content = `
      <div class="apple-detail r-${apple.rarity}">
        <button class="modal-close" type="button" data-modal-close aria-label="关闭详情">×</button>
        <div class="detail-art">
          <span class="detail-art-halo" aria-hidden="true"></span>
          <div class="detail-art-svg">${appleArt(apple, 'detail-' + apple.id)}</div>
        </div>
        <div class="detail-copy">
          <div class="detail-top">
            <span class="rarity-badge r-${apple.rarity}">${apple.rarity}</span>
            <span class="detail-no">NO. ${pad2(apple.no)}</span>
          </div>
          <h2 class="detail-name" id="detailTitle">${escapeHtml(apple.name)}</h2>
          <p class="detail-title">${escapeHtml(apple.title)}</p>
          <p class="detail-desc">${escapeHtml(apple.desc)}</p>
          <div class="detail-meta">
            <div><small>单抽出现概率</small><b>${appleRateLabel(apple)}</b></div>
            <div><small>已拥有</small><b>×${count}</b></div>
            <div><small>重复转化</small><b>+${meta.dup} 星愿币</b></div>
          </div>
          <button class="btn btn-soft detail-close" type="button" data-modal-close>收下苹果</button>
        </div>
      </div>`;
    showModal('detail', content, 'detailTitle');
  }

  function trapFocus(event) {
    if (!modalState) return;
    const layer = el.modalRoot.querySelector('.modal-layer');
    if (!layer) return;
    const focusable = $$('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])', layer).filter((node) => node.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !layer.contains(document.activeElement))) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  /* ============================================================
     Toast
     ============================================================ */
  function showToast(message, type) {
    if (!el.toastRoot) return;
    const toast = document.createElement('div');
    toast.className = 'toast' + (type ? ' toast-' + type : '');
    toast.innerHTML = '<span class="toast-star" aria-hidden="true">' + (type === 'warn' ? '✧' : '✦') + '</span><span>' + message + '</span>';
    el.toastRoot.appendChild(toast);
    while (el.toastRoot.children.length > 3) el.toastRoot.firstElementChild.remove();
    window.requestAnimationFrame(() => toast.classList.add('is-in'));
    window.setTimeout(() => {
      toast.classList.remove('is-in');
      window.setTimeout(() => toast.remove(), 280);
    }, 3200);
  }

  /* ============================================================
     Hero interactions
     ============================================================ */
  function setHeroArt() {
    if (el.heroApple) el.heroApple.innerHTML = appleArt(FEATURED, 'hero');
  }

  function orbSparkle(event) {
    if (!el.altar) return;
    const rect = el.altar.getBoundingClientRect();
    let originX = rect.width / 2;
    let originY = rect.height * 0.47;
    if (event && typeof event.clientX === 'number') {
      originX = event.clientX - rect.left;
      originY = event.clientY - rect.top;
    }
    const count = reduceMotion ? 3 : 7;
    for (let i = 0; i < count; i++) {
      const spark = document.createElement('span');
      spark.className = 'orb-spark';
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.random() * 120 + 35;
      spark.textContent = i % 2 === 0 ? '✦' : '✧';
      spark.style.left = (originX + Math.cos(angle) * 20) + 'px';
      spark.style.top = (originY + Math.sin(angle) * 20) + 'px';
      spark.style.setProperty('--dx', (Math.cos(angle) * distance).toFixed(1) + 'px');
      spark.style.setProperty('--dy', (Math.sin(angle) * distance).toFixed(1) + 'px');
      spark.style.setProperty('--rot', (Math.random() * 160 - 80).toFixed(0) + 'deg');
      spark.style.setProperty('--size', (Math.random() * 10 + 8).toFixed(1) + 'px');
      spark.style.setProperty('--delay', (Math.random() * 0.18).toFixed(2) + 's');
      el.altar.appendChild(spark);
      window.setTimeout(() => spark.remove(), 1250);
    }
    AudioEngine.sfx('orb');
  }

  function initParallax() {
    const hero = $('.hero');
    if (!hero || reduceMotion) return;
    const finePointer = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;
    let raf = 0;
    let targetX = 0;
    let targetY = 0;
    function apply() {
      raf = 0;
      hero.style.setProperty('--mx', targetX.toFixed(3));
      hero.style.setProperty('--my', targetY.toFixed(3));
    }
    hero.addEventListener('pointermove', (event) => {
      const rect = hero.getBoundingClientRect();
      targetX = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
      targetY = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));
      if (!raf) raf = window.requestAnimationFrame(apply);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      targetX = 0;
      targetY = 0;
      if (!raf) raf = window.requestAnimationFrame(apply);
    });
  }

  /* ============================================================
     Events
     ============================================================ */
  function handleDocumentClick(event) {
    const viewButton = event.target.closest('[data-view]');
    if (viewButton && !modalState) {
      showView(viewButton.dataset.view);
      return;
    }
    const actionButton = event.target.closest('[data-action]');
    if (!actionButton) return;
    const action = actionButton.dataset.action;
    if (action === 'draw-one') performDraw(1);
    else if (action === 'draw-ten') performDraw(10);
    else if (action === 'daily') claimDaily();
  }

  function handleKeydown(event) {
    if (event.key === 'Escape') {
      if (modalState) {
        event.preventDefault();
        closeModal();
        return;
      }
      if (ui.reveal) {
        const session = ui.reveal;
        if (session.dismissCinema) {
          event.preventDefault();
          session.dismissCinema(false);
          return;
        }
        event.preventDefault();
        if (session.done) closeReveal();
        else skipReveal(session);
        return;
      }
    }
    if (event.key === 'Tab') trapFocus(event);
  }

  function primeAudioOnce() {
    if (audioPrimed) return;
    audioPrimed = true;
    if (state.sound) AudioEngine.prime();
    document.removeEventListener('pointerdown', primeAudioOnce);
    document.removeEventListener('keydown', primeAudioOnce);
  }

  function resetSave() {
    if (ui.reveal) closeReveal(true);
    closeModal(true, true);
    state = createFreshState();
    lastCoinText = '';
    saveState();
    ui.filter = 'ALL';
    AudioEngine.setEnabled(state.sound);
    audioPrimed = true;
    updateSoundButton();
    renderAll();
    showView('gacha', { silent: true });
    audioPrimed = false;
    showToast('存档已重置，新的平安夜开始了');
  }

  function bindEvents() {
    document.addEventListener('click', handleDocumentClick);
    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('pointerdown', primeAudioOnce, { passive: true });
    document.addEventListener('keydown', primeAudioOnce);

    el.soundToggle.addEventListener('click', toggleSound);
    el.rulesBtn.addEventListener('click', openRulesModal);
    el.openRulesFromPanel.addEventListener('click', openRulesModal);

    el.filterRow.addEventListener('click', (event) => {
      const chip = event.target.closest('[data-filter]');
      if (!chip) return;
      ui.filter = chip.dataset.filter;
      AudioEngine.sfx('ui');
      renderCollection();
    });

    el.collGrid.addEventListener('click', (event) => {
      const card = event.target.closest('[data-apple-id]');
      if (!card) return;
      const apple = APPLE_MAP[card.dataset.appleId];
      if (apple) openAppleDetail(apple);
    });

    el.modalRoot.addEventListener('click', (event) => {
      const close = event.target.closest('[data-modal-close]');
      if (close) {
        closeModal();
        return;
      }
      const resetBtn = event.target.closest('#resetSaveBtn');
      if (resetBtn) {
        if (resetBtn.dataset.confirm === '1') {
          window.clearTimeout(resetConfirmTimer);
          resetSave();
          return;
        }
        resetBtn.dataset.confirm = '1';
        resetBtn.textContent = '再点一次确认重置';
        resetBtn.classList.add('is-confirming');
        window.clearTimeout(resetConfirmTimer);
        resetConfirmTimer = window.setTimeout(() => {
          if (resetBtn.isConnected) {
            resetBtn.dataset.confirm = '';
            resetBtn.textContent = '重置存档';
            resetBtn.classList.remove('is-confirming');
          }
        }, 3600);
      }
    });

    if (el.altarOrb) {
      el.altarOrb.addEventListener('click', orbSparkle);
      el.altarOrb.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          orbSparkle(null);
        }
      });
    }

    let resizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(setupSky, 160);
    }, { passive: true });
  }

  /* ============================================================
     Init
     ============================================================ */
  function init() {
    cacheEls();
    state = loadState();
    AudioEngine.setEnabled(state.sound);
    setHeroArt();
    updateSoundButton();
    updateHUD();
    renderCollection();
    renderHistory();
    bindEvents();
    setupSky();
    initParallax();
    showView('gacha', { silent: true, noScroll: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
