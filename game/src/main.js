// Entry point: canvas loop, panel framing, deterministic screenshot hooks
// (?shot=cover|map|codex|expert) and the self-test (?autotest=1) that
// plays the game against itself and reports into #autotest-result.
(function () {
  'use strict';
  var DC = window.DC = window.DC || {};
  var S = DC.state;
  var canvas = document.getElementById('game');
  var c = canvas.getContext('2d');
  DC.bindInput(canvas);

  function drawPlay(now, t) {
    DC.drawBackdrop(c);
    DC.drawHud(c, now);
    var shake = now < S.shakeUntil ? Math.sin(now / 18) * 5 : 0;
    [[DC.PANEL.leftX, S.built.left, 'ORIGINAL'],
     [DC.PANEL.rightX, S.built.right, 'MIRROR']].forEach(function (panel) {
      var px = panel[0] + shake;
      c.save();
      c.beginPath(); c.rect(px, DC.PANEL.y, DC.PANEL.w, DC.PANEL.h); c.clip();
      c.translate(px, DC.PANEL.y);
      DC.paintPanel(c, DC.SCENES[S.sceneIdx], panel[1], t);
      c.restore();
      c.strokeStyle = '#c9a44a'; c.lineWidth = 4;
      c.strokeRect(px, DC.PANEL.y, DC.PANEL.w, DC.PANEL.h);
      DC.roundRect(c, px + 12, DC.PANEL.y + 10, 118, 30, 8, 'rgba(27,20,48,0.78)');
      DC.text(c, panel[2], px + 71, DC.PANEL.y + 31, 17, '#ffd166', 'center');
    });
    DC.drawFoundRings(c, now);
    // Keyboard loupe: brass ring with crosshair on the active panel.
    if (S.loupe.visible && !S.over && !S.paused) {
      var lx = (S.loupe.panel === 0 ? DC.PANEL.leftX : DC.PANEL.rightX) + S.loupe.x;
      var ly = DC.PANEL.y + S.loupe.y;
      c.beginPath(); c.arc(lx, ly, 34, 0, Math.PI * 2);
      c.strokeStyle = '#f8f3e3'; c.lineWidth = 3; c.stroke();
      c.strokeStyle = 'rgba(248,243,227,0.7)'; c.lineWidth = 1.6;
      c.beginPath();
      c.moveTo(lx - 44, ly); c.lineTo(lx - 14, ly);
      c.moveTo(lx + 14, ly); c.lineTo(lx + 44, ly);
      c.moveTo(lx, ly - 44); c.lineTo(lx, ly - 14);
      c.moveTo(lx, ly + 14); c.lineTo(lx, ly + 44); c.stroke();
      c.beginPath(); c.arc(lx + 26, ly + 26, 5, 0, Math.PI * 2);
      c.fillStyle = '#c9a44a'; c.fill();
    }
    DC.drawOverlay(c);
  }

  var last = performance.now();
  function frame(now) {
    var dt = Math.min(0.05, (now - last) / 1000); last = now;
    DC.tick(dt, now);
    var t = S.frozen ? 2.4 : now / 1000;
    if (S.screen === 'map') DC.drawMap(c, t);
    else if (S.screen === 'codex') DC.drawCodex(c, t);
    else drawPlay(now, t);
    requestAnimationFrame(frame);
  }

  // --- Deterministic screenshot staging -----------------------------------
  function stageShot(name) {
    S.frozen = true;
    if (name === 'cover') {
      DC.startScene(0, 'classic');
      [0, 1, 2].forEach(function (i) { S.found[i] = true; });
      S.foundCount = 3; S.score = 375; S.streak = 2; S.gongMeter = 2;
      S.timeLeft = 96; S.hintsLeft = 3;
      DC.say('Found! +125 · 4 left · streak x2 — one more strikes the gong.');
      S.messageUntil = performance.now() + 1e9;
    } else if (name === 'map') {
      DC.save.unlocked = 8; DC.save.totalFound = 41;
      DC.save.stars = { borobudur: 3, bali: 3, batik: 2, prau: 2, toba: 1, wayang: 2 };
      S.screen = 'map'; S.difficulty = 'classic';
    } else if (name === 'codex') {
      DC.save.stars = { borobudur: 3, bali: 2, batik: 2, prau: 1, toba: 2 };
      S.screen = 'codex';
    } else if (name === 'expert') {
      DC.save.unlocked = 12;
      DC.startScene(7, 'expert');
      [0, 1].forEach(function (i) { S.found[i] = true; });
      S.foundCount = 2; S.score = 260; S.streak = 3; S.gongMeter = 0;
      S.timeLeft = 12; S.hintsLeft = 1;
      var d = S.built.diffs[4];
      S.hintIdx = d.index; S.hintUntil = performance.now() + 1e9;
      S.gongEcho = { x: d.x < 300 ? 0 : 300, y: d.y < 250 ? 0 : 250,
                     until: performance.now() + 1e9 };
      DC.say('CERMIN GONG! Echo lights a quadrant · +10s');
      S.messageUntil = performance.now() + 1e9;
    }
  }

  // --- Self-test: plays real hunts through the public functions -----------
  function autotest() {
    var checks = 0, failures = [];
    function ok(cond, label) { checks++; if (!cond) failures.push(label); }
    DC.save.unlocked = 12;

    ok(DC.SCENES.length === 12, '12 scenes');
    ok(DC.totalDifferences() === 108, '108 total differences');
    DC.SCENES.forEach(function (scene, i) {
      var built = DC.buildScene(scene);
      ok(built.diffs.length === scene.diffs, 'scene ' + i + ' diff count');
      ok(built.left.length >= 26, 'scene ' + i + ' prop density');
      var types = {};
      built.diffs.forEach(function (d) { types[d.type] = true; });
      ok(Object.keys(types).length >= 5, 'scene ' + i + ' lie variety');
    });

    DC.startScene(0, 'classic');
    var d0 = S.built.diffs[0];
    ok(DC.markAt(0, d0.x, d0.y) === 'found', 'correct click finds');
    ok(DC.remaining() === 6 && S.foundCount === 1, 'counter drops');
    ok(DC.markAt(1, d0.x, d0.y) === 'already', 're-click is already');
    var timeBefore = S.timeLeft, scoreBefore = S.score;
    // A far corner guaranteed empty of unfound diffs within radius.
    var empty = null;
    for (var gx = 20; gx < 600 && !empty; gx += 20)
      for (var gy = 20; gy < 500 && !empty; gy += 20)
        if (S.built.diffs.every(function (d) {
          return S.found[d.index] ||
            Math.hypot(d.x - gx, d.y - gy) > 60;
        })) empty = { x: gx, y: gy };
    ok(DC.markAt(0, empty.x, empty.y) === 'miss', 'wrong click misses');
    ok(Math.abs((timeBefore - S.timeLeft) - 5) < 0.01, 'miss costs 5s');
    ok(scoreBefore - S.score === 40 && S.streak === 0, 'miss costs 40 + streak');

    var hintsBefore = S.hintsLeft;
    ok(DC.useHint() === true && S.hintsLeft === hintsBefore - 1 && S.hintIdx >= 0,
       'hint rings a difference');

    // Gong: three straight finds grant +10s and an echo quadrant.
    DC.startScene(1, 'classic');
    var t0 = S.timeLeft;
    [0, 1, 2].forEach(function (i) {
      var d = S.built.diffs[i]; DC.markAt(i % 2, d.x, d.y);
    });
    ok(S.timeLeft === t0 + 10, 'gong grants +10s');
    ok(S.gongEcho !== null && S.gongMeter === 0, 'gong echo lit');

    // Finish the scene -> win, stars, unlock; then next scene.
    S.built.diffs.forEach(function (d) {
      if (!S.found[d.index]) DC.markAt(0, d.x, d.y);
    });
    ok(S.over && S.won && S.stars >= 1, 'scene completes with stars');
    DC.doAction('next');
    ok(S.sceneIdx === 2 && S.screen === 'play' && !S.over, 'next scene starts');

    // Keyboard: loupe + Enter marks, H hints, Tab swaps panel.
    var kd = S.built.diffs[0];
    S.loupe = { panel: 1, x: kd.x, y: kd.y, visible: true };
    DC.handleKey('Enter');
    ok(S.foundCount === 1, 'keyboard Enter marks');
    DC.handleKey('Tab'); ok(S.loupe.panel === 0, 'Tab swaps panel');
    var hb = S.hintsLeft; DC.handleKey('h');
    ok(S.hintsLeft === hb - 1, 'H spends a hint');
    DC.handleKey('p'); ok(S.paused, 'P pauses');
    DC.handleKey('p'); ok(!S.paused, 'P resumes');

    // Timer expiry loses; Relaxed never does.
    DC.startScene(3, 'expert');
    S.timeLeft = 0.01; DC.tick(0.1, performance.now());
    ok(S.over && !S.won, 'timer expiry loses');
    DC.startScene(3, 'relaxed');
    DC.tick(5, performance.now());
    ok(!S.over, 'relaxed has no clock');

    // Map + codex screens render without throwing.
    S.screen = 'map'; DC.drawMap(c, 1);
    S.screen = 'codex'; DC.drawCodex(c, 1);
    DC.startScene(0, 'classic'); drawPlay(performance.now(), 1);
    ok(true, 'all screens render');

    var el = document.getElementById('autotest-result');
    el.textContent = failures.length
      ? 'AUTOTEST FAIL ' + failures.join('; ')
      : 'AUTOTEST PASS ' + checks + ' checks';
    document.title = el.textContent;
  }

  var params = new URLSearchParams(location.search);
  if (params.get('shot')) stageShot(params.get('shot'));
  requestAnimationFrame(frame);
  if (params.get('autotest')) autotest();
})();
