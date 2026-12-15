// state.js — game state and rules: starting a scene, marking a find,
// wrong-click penalties, hints, the Cermin Gong meter, scoring, stars,
// win/lose, and the persistent campaign save (localStorage).
"use strict";
var DC = window.DC || (window.DC = {});

DC.PANEL = { w: 600, h: 500, leftX: 24, rightX: 656, y: 108 };

DC.newGame = function () {
  return {
    screen: "map",          // map | play | codex
    sceneIndex: 0,
    difficulty: DC.DIFFICULTIES[1],
    scene: null, props: [], differences: [],
    timeLeft: 0, timeTotal: 0, elapsed: 0,
    score: 0, streak: 0, bestStreak: 0, misses: 0,
    hintsLeft: 3, hintRing: null,       // {x, y, until}
    gong: 0, gongEcho: null,            // {quarter, until}
    marks: [],                          // wrong-click X marks {x,y,side,until}
    particles: [],
    loupe: { x: 300, y: 250, side: 0, visible: false },
    paused: false, finished: null,      // null | "won" | "lost"
    message: "", messageUntil: 0,
    save: DC.loadSave(),
    now: 0
  };
};

DC.loadSave = function () {
  var fresh = { unlocked: 1, stars: {}, best: {}, totalFound: 0, muted: false };
  try {
    var raw = window.localStorage.getItem("dua-cermin-save");
    if (raw) {
      var parsed = JSON.parse(raw);
      for (var k in fresh) if (parsed[k] !== undefined) fresh[k] = parsed[k];
    }
  } catch (e) { /* private mode: play unsaved */ }
  return fresh;
};

DC.storeSave = function (state) {
  try {
    window.localStorage.setItem("dua-cermin-save", JSON.stringify(state.save));
  } catch (e) { /* unsaved is fine */ }
};

DC.startScene = function (state, sceneIndex, difficulty) {
  state.sceneIndex = sceneIndex;
  state.scene = DC.SCENES[sceneIndex];
  if (difficulty) state.difficulty = difficulty;
  state.props = DC.layoutProps(state.scene, sceneIndex, DC.PANEL.w, DC.PANEL.h);
  state.differences = DC.chooseDifferences(state.scene, sceneIndex, state.props);
  state.timeTotal = Math.round(state.scene.time * state.difficulty.timeMul);
  state.timeLeft = state.timeTotal;
  state.elapsed = 0;
  state.score = 0; state.streak = 0; state.bestStreak = 0; state.misses = 0;
  state.hintsLeft = state.difficulty.hints;
  state.hintRing = null; state.gong = 0; state.gongEcho = null;
  state.marks = []; state.particles = [];
  state.paused = false; state.finished = null;
  state.screen = "play";
  state.message = "Find " + state.scene.diffs + " differences";
  state.messageUntil = state.now + 2600;
  return state;
};

DC.say = function (state, text, ms) {
  state.message = text;
  state.messageUntil = state.now + (ms || 2200);
};

DC.burst = function (state, x, y, side) {
  for (var i = 0; i < 16; i++) {
    var a = (i / 16) * Math.PI * 2;
    state.particles.push({
      x: x, y: y, side: side,
      vx: Math.cos(a) * (40 + (i % 5) * 18),
      vy: Math.sin(a) * (40 + (i % 5) * 18) - 30,
      born: state.now, life: 750
    });
  }
};

// A mark attempt at panel coordinates (x, y) on either side.
// Returns "found" | "miss" | "ignored".
DC.markAt = function (state, x, y, side) {
  if (state.screen !== "play" || state.paused || state.finished) return "ignored";
  var hit = DC.differenceAt(state.differences, x, y, state.difficulty.hitR);
  if (hit) {
    hit.found = true;
    state.streak++;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    var gained = 100 + (state.streak - 1) * 25;
    state.score += gained;
    state.save.totalFound++;
    DC.burst(state, hit.x, hit.y, 0);
    DC.burst(state, hit.x, hit.y, 1);
    DC.audioFind(state.streak);
    var left = DC.remainingCount(state.differences);
    DC.say(state, "Found — " + hit.label + "  (+" + gained + ")" +
      (left ? "   " + left + " to go" : ""));
    // Cermin Gong: three finds in a row strike the great gong.
    state.gong++;
    if (state.gong >= 3 && left > 0) {
      state.gong = 0;
      var rest = state.differences.filter(function (d) { return !d.found; });
      var target = rest[Math.floor(state.elapsed * 7) % rest.length];
      state.gongEcho = {
        quarter: (target.x < DC.PANEL.w / 2 ? 0 : 1) +
                 (target.y < DC.PANEL.h / 2 ? 0 : 2),
        until: state.now + 3200
      };
      if (state.timeTotal > 0) state.timeLeft += 10;
      DC.audioGong();
      DC.say(state, "CERMIN GONG! Its echo lights one quarter" +
        (state.timeTotal > 0 ? "  (+10s)" : ""), 3200);
    }
    if (left === 0) DC.finishScene(state, true);
    return "found";
  }
  state.misses++;
  state.streak = 0;
  state.gong = 0;
  state.score = Math.max(0, state.score - 40);
  if (state.timeTotal > 0) state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.marks.push({ x: x, y: y, side: side, until: state.now + 900 });
  DC.audioMiss();
  DC.say(state, state.timeTotal > 0
    ? "Not there — 5 seconds gone" : "Not there — keep looking");
  if (state.timeTotal > 0 && state.timeLeft <= 0) DC.finishScene(state, false);
  return "miss";
};

DC.useHint = function (state) {
  if (state.screen !== "play" || state.paused || state.finished) return false;
  if (state.hintsLeft <= 0) { DC.say(state, "No hints left"); return false; }
  var rest = state.differences.filter(function (d) { return !d.found; });
  if (!rest.length) return false;
  var target = rest[0];
  for (var i = 0; i < rest.length; i++) {
    if (rest[i].y > target.y) target = rest[i]; // hint the lowest one
  }
  state.hintsLeft--;
  state.score = Math.max(0, state.score - 60);
  state.hintRing = { x: target.x, y: target.y, until: state.now + 3400 };
  DC.audioHint();
  DC.say(state, "Hint: look inside the white ring  (-60)");
  return true;
};

DC.starsFor = function (state) {
  if (state.misses === 0 && state.hintsLeft === state.difficulty.hints) return 3;
  if (state.misses <= 3) return 2;
  return 1;
};

DC.finishScene = function (state, won) {
  state.finished = won ? "won" : "lost";
  if (won) {
    var timeBonus = state.timeTotal > 0 ? Math.round(state.timeLeft) * 5 : 0;
    state.score += timeBonus;
    var stars = DC.starsFor(state);
    var id = state.scene.id;
    state.save.stars[id] = Math.max(state.save.stars[id] || 0, stars);
    state.save.best[id] = Math.max(state.save.best[id] || 0, state.score);
    state.save.unlocked = Math.max(state.save.unlocked,
      Math.min(DC.SCENES.length, state.sceneIndex + 2));
    DC.storeSave(state);
    DC.audioWin();
    DC.say(state, "Scene complete!" +
      (timeBonus ? "  Time bonus +" + timeBonus : ""), 6000);
  } else {
    DC.audioLose();
    DC.say(state, "The light faded — " +
      DC.remainingCount(state.differences) + " differences stayed hidden", 6000);
  }
};

DC.nextScene = function (state) {
  var next = state.sceneIndex + 1;
  if (next >= DC.SCENES.length) { state.screen = "map"; return false; }
  DC.startScene(state, next, state.difficulty);
  return true;
};

DC.tick = function (state, dtMs) {
  state.now += dtMs;
  if (state.screen !== "play" || state.paused || state.finished) return;
  state.elapsed += dtMs / 1000;
  if (state.timeTotal > 0) {
    state.timeLeft -= dtMs / 1000;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      DC.finishScene(state, false);
    }
  }
  state.marks = state.marks.filter(function (m) { return m.until > state.now; });
  state.particles = state.particles.filter(function (p) {
    return state.now - p.born < p.life;
  });
  if (state.hintRing && state.hintRing.until <= state.now) state.hintRing = null;
  if (state.gongEcho && state.gongEcho.until <= state.now) state.gongEcho = null;
};
