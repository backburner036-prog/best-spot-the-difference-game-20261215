// Game state: one hunt at a time, plus the persistent archipelago record
// (unlocked scenes, stars, best scores) kept in localStorage.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};
  var SAVE_KEY = 'dua-cermin-nusantara-v1';

  DC.save = { unlocked: 1, stars: {}, best: {}, totalFound: 0 };
  try {
    var raw = localStorage.getItem(SAVE_KEY);
    if (raw) DC.save = Object.assign(DC.save, JSON.parse(raw));
  } catch (e) { /* private mode: play unsaved */ }
  DC.persist = function () {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(DC.save)); } catch (e) {}
  };

  var S = DC.state = {
    screen: 'map',           // map | codex | play
    difficulty: 'classic',
    sceneIdx: 0, built: null,
    found: {}, foundCount: 0, misses: 0,
    score: 0, streak: 0, bestStreak: 0, gongMeter: 0,
    timeLeft: 0, hintsLeft: 0, hintIdx: -1, hintUntil: 0,
    gongEcho: null,          // {x,y,until} quadrant highlight
    paused: false, over: false, won: false, stars: 0,
    message: '', messageUntil: 0,
    marks: [], particles: [], shakeUntil: 0,
    loupe: { panel: 0, x: 300, y: 250, visible: false },
    mouse: { x: -99, y: -99 },
    frozen: false            // screenshot hooks freeze the clock
  };

  DC.say = function (text, now) {
    S.message = text; S.messageUntil = (now || performance.now()) + 3200;
  };

  DC.startScene = function (idx, difficulty) {
    if (difficulty) S.difficulty = difficulty;
    var diff = DC.DIFFICULTIES[S.difficulty];
    S.sceneIdx = idx;
    S.built = DC.buildScene(DC.SCENES[idx]);
    S.screen = 'play';
    S.found = {}; S.foundCount = 0; S.misses = 0;
    S.score = 0; S.streak = 0; S.bestStreak = 0; S.gongMeter = 0;
    S.timeLeft = diff.time; S.hintsLeft = diff.hints;
    S.hintIdx = -1; S.gongEcho = null;
    S.paused = false; S.over = false; S.won = false; S.stars = 0;
    S.marks = []; S.particles = [];
    DC.say('Find ' + S.built.diffs.length + ' differences — click either mirror.');
  };

  DC.remaining = function () { return S.built.diffs.length - S.foundCount; };

  function burst(x, y, panelX) {
    for (var i = 0; i < 22; i++) {
      var a = Math.random() * Math.PI * 2, v = 40 + Math.random() * 130;
      S.particles.push({ x: panelX + x, y: DC.PANEL.y + y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50,
        life: 0.9, color: ['#ffd166', '#f4a259', '#f8f3e3'][i % 3] });
    }
  }

  // The Cermin Gong: three finds in a row strike the gong — its echo lights
  // the quadrant of one remaining difference and grants +10 seconds.
  function strikeGong(now) {
    S.gongMeter = 0;
    var left = S.built.diffs.filter(function (d) { return !S.found[d.index]; });
    if (left.length) {
      var d = left[Math.floor(Math.random() * left.length)];
      S.gongEcho = { x: d.x < 300 ? 0 : 300, y: d.y < 250 ? 0 : 250, until: now + 4000 };
    }
    if (DC.DIFFICULTIES[S.difficulty].time > 0) S.timeLeft += 10;
    DC.say('CERMIN GONG! Echo lights a quadrant · +10s');
    DC.sfx.gong();
  }

  function finish(won) {
    S.over = true; S.won = won;
    if (won) {
      var timeBonus = Math.round(S.timeLeft) * 5;
      S.score += timeBonus;
      S.stars = S.misses === 0 ? 3 : (S.misses <= 3 ? 2 : 1);
      var id = DC.SCENES[S.sceneIdx].id;
      DC.save.stars[id] = Math.max(DC.save.stars[id] || 0, S.stars);
      DC.save.best[id] = Math.max(DC.save.best[id] || 0, S.score);
      DC.save.unlocked = Math.max(DC.save.unlocked,
        Math.min(DC.SCENES.length, S.sceneIdx + 2));
      DC.persist();
      DC.sfx.win();
    } else DC.sfx.lose();
  }
  DC.finishScene = finish;

  // One click (or Enter press) on a panel at panel-local coordinates.
  // Returns 'found' | 'miss' | 'already' | 'ignored' for the autotest.
  DC.markAt = function (panel, x, y, now) {
    now = now || performance.now();
    if (S.screen !== 'play' || S.paused || S.over || !S.built) return 'ignored';
    var radius = DC.DIFFICULTIES[S.difficulty].radius;
    var hit = null, best = 1e9;
    S.built.diffs.forEach(function (d) {
      var dx = d.x - x, dy = d.y - y, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < radius && dist < best) { best = dist; hit = d; }
    });
    var panelX = panel === 0 ? DC.PANEL.leftX : DC.PANEL.rightX;
    if (hit && S.found[hit.index]) { DC.say('Already found — keep hunting.'); return 'already'; }
    if (hit) {
      S.found[hit.index] = true; S.foundCount++;
      DC.save.totalFound++; DC.persist();
      S.streak++; S.bestStreak = Math.max(S.bestStreak, S.streak);
      S.gongMeter++;
      var gained = 100 + (S.streak - 1) * 25;
      S.score += gained;
      if (S.hintIdx === hit.index) S.hintIdx = -1;
      burst(hit.x, hit.y, DC.PANEL.leftX); burst(hit.x, hit.y, DC.PANEL.rightX);
      DC.sfx.find(S.streak - 1);
      if (DC.remaining() === 0) { finish(true); return 'found'; }
      if (S.gongMeter >= 3) strikeGong(now);
      else DC.say('Found! +' + gained + ' · ' + DC.remaining() + ' left' +
        (S.streak > 1 ? ' · streak x' + S.streak : ''));
      return 'found';
    }
    // A miss costs time, points and the streak — the gong falls silent.
    S.misses++; S.streak = 0; S.gongMeter = 0;
    S.score = Math.max(0, S.score - 40);
    if (DC.DIFFICULTIES[S.difficulty].time > 0) S.timeLeft = Math.max(0, S.timeLeft - 5);
    S.marks.push({ x: panelX + x, y: DC.PANEL.y + y, until: now + 900 });
    S.shakeUntil = now + 260;
    DC.say('Not there — −5s, −40 pts, streak broken.');
    DC.sfx.miss();
    if (DC.DIFFICULTIES[S.difficulty].time > 0 && S.timeLeft <= 0) finish(false);
    return 'miss';
  };

  DC.useHint = function (now) {
    now = now || performance.now();
    if (S.screen !== 'play' || S.paused || S.over) return false;
    if (S.hintsLeft <= 0) { DC.say('No hints left — trust your eyes.'); return false; }
    var left = S.built.diffs.filter(function (d) { return !S.found[d.index]; });
    if (!left.length) return false;
    var d = left[Math.floor(Math.random() * left.length)];
    S.hintIdx = d.index; S.hintUntil = now + 3500;
    S.hintsLeft--; S.score = Math.max(0, S.score - 60);
    DC.say('Hint ring −60 pts — look inside the white circle.');
    DC.sfx.hint();
    return true;
  };

  // Advance clock, particles and expiring effects. dt in seconds.
  DC.tick = function (dt, now) {
    if (S.screen === 'play' && !S.paused && !S.over && !S.frozen &&
        DC.DIFFICULTIES[S.difficulty].time > 0) {
      S.timeLeft -= dt;
      if (S.timeLeft <= 0) { S.timeLeft = 0; finish(false); }
    }
    S.particles = S.particles.filter(function (p) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; p.life -= dt;
      return p.life > 0;
    });
    S.marks = S.marks.filter(function (m) { return m.until > now; });
    if (S.hintIdx >= 0 && S.hintUntil < now) S.hintIdx = -1;
    if (S.gongEcho && S.gongEcho.until < now) S.gongEcho = null;
  };
})();
