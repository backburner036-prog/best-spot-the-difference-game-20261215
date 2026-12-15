// main.js — boots Dua Cermin Nusantara: wires input, runs the frame
// loop, and provides deterministic ?shot= hooks for screenshots plus a
// ?autotest=1 play-test that exercises find, miss, hint, gong, scene
// completion and the next scene, reporting into #autotest-result.
"use strict";
var DC = window.DC || (window.DC = {});

DC.setupShot = function (state, shot) {
  state.save.unlocked = 12;
  if (shot === "cover" || shot === "1") {
    // Borobudur, three rings found, four still hidden, counter loud.
    DC.startScene(state, 0, DC.DIFFICULTIES[1]);
    state.differences.slice(0, 3).forEach(function (d) { d.found = true; });
    state.score = 375; state.streak = 3; state.gong = 2;
    state.timeLeft = 104; state.hintsLeft = 3;
    state.loupe = { x: 420, y: 330, side: 1, visible: true };
    DC.say(state, "Found — the lantern went dark  (+150)   4 to go", 999999);
  } else if (shot === "map" || shot === "2") {
    state.screen = "map";
    state.save.stars = { borobudur: 3, bali: 3, batik: 2, prau: 2, toba: 1 };
    state.save.best = { borobudur: 1240, bali: 1180, batik: 990 };
    state.save.totalFound = 41;
  } else if (shot === "codex" || shot === "3") {
    state.screen = "codex";
  } else if (shot === "expert" || shot === "4") {
    // Bromo on Expert: red clock, hint ring up, gong echo glowing.
    DC.startScene(state, 7, DC.DIFFICULTIES[2]);
    state.differences.slice(0, 6).forEach(function (d) { d.found = true; });
    state.score = 925; state.streak = 2; state.gong = 2;
    state.timeLeft = 13; state.hintsLeft = 1;
    var rest = state.differences.filter(function (d) { return !d.found; });
    var hinted = rest.filter(function (d) {
      return d.x > 90 && d.x < 510 && d.y > 80 && d.y < 420;
    })[0] || rest[0];
    state.hintRing = { x: hinted.x, y: hinted.y, until: 999999999 };
    state.gongEcho = { quarter: 3, until: 999999999 };
    state.loupe = { x: 180, y: 150, side: 0, visible: true };
    DC.say(state, "CERMIN GONG! Its echo lights one quarter  (+10s)", 999999);
  }
};

DC.runAutotest = function (state) {
  var results = [];
  function check(name, ok) { results.push((ok ? "PASS " : "FAIL ") + name); }
  check("12 scenes", DC.SCENES.length === 12);
  check("108 differences total", DC.totalDifferences() === 108);
  DC.startScene(state, 0, DC.DIFFICULTIES[1]);
  check("scene 1 has 7 differences", state.differences.length === 7);
  check("counter starts at 7", DC.remainingCount(state.differences) === 7);
  var first = state.differences[0];
  var verdict = DC.markAt(state, first.x, first.y, 1);
  check("clicking a difference finds it", verdict === "found");
  check("counter drops to 6", DC.remainingCount(state.differences) === 6);
  check("score rises", state.score > 0);
  var timeBefore = state.timeLeft;
  var missVerdict = DC.markAt(state, 6, 494, 0);
  check("clicking empty ground misses", missVerdict === "miss");
  check("miss costs 5 seconds", state.timeLeft === timeBefore - 5);
  check("miss breaks the streak", state.streak === 0);
  var hintsBefore = state.hintsLeft;
  check("hint spends and rings", DC.useHint(state) === true &&
    state.hintsLeft === hintsBefore - 1 && state.hintRing !== null);
  // Three finds in a row strike the Cermin Gong.
  var rest = state.differences.filter(function (d) { return !d.found; });
  DC.markAt(state, rest[0].x, rest[0].y, 0);
  DC.markAt(state, rest[1].x, rest[1].y, 1);
  var timePreGong = state.timeLeft;
  DC.markAt(state, rest[2].x, rest[2].y, 0);
  check("three in a row strike the gong", state.gongEcho !== null);
  check("gong adds 10 seconds", state.timeLeft === timePreGong + 10);
  // Finish the scene, then move to the next.
  state.differences.filter(function (d) { return !d.found; })
    .forEach(function (d) { DC.markAt(state, d.x, d.y, 1); });
  check("scene completes as won", state.finished === "won");
  check("stars recorded", (state.save.stars.borobudur || 0) >= 1);
  check("next scene unlocks and starts", DC.nextScene(state) === true &&
    state.sceneIndex === 1 && state.screen === "play");
  check("scene 2 has 7 differences", state.differences.length === 7);
  // Keyboard path: loupe + Enter marks.
  var target = state.differences[0];
  state.loupe = { x: target.x, y: target.y, side: 0, visible: true };
  DC.handleKey(state, "Enter");
  check("keyboard Enter marks a find", target.found === true);
  DC.handleKey(state, "h");
  check("keyboard H hints", state.hintRing !== null);
  // Timer expiry loses.
  DC.startScene(state, 2, DC.DIFFICULTIES[2]);
  state.timeLeft = 0.01;
  DC.tick(state, 100);
  check("clock expiry loses the scene", state.finished === "lost");
  // Every scene builds its full difference set.
  var allBuilt = true;
  for (var i = 0; i < DC.SCENES.length; i++) {
    DC.startScene(state, i, DC.DIFFICULTIES[1]);
    if (state.differences.length !== DC.SCENES[i].diffs) allBuilt = false;
  }
  check("every scene builds its differences", allBuilt);
  DC.startScene(state, 0, DC.DIFFICULTIES[1]);
  state.differences.slice(0, 3).forEach(function (d) { d.found = true; });
  var el = document.getElementById("autotest-result");
  var failed = results.filter(function (r) { return r.indexOf("FAIL") === 0; });
  el.textContent = "AUTOTEST " + (failed.length ? "FAIL" : "PASS") + " " +
    results.length + " checks\n" + results.join("\n");
  window.__autotest = el.textContent;
  return el.textContent;
};

DC.boot = function () {
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  var state = DC.newGame();
  DC.state = state;
  DC.attachInput(canvas, state);
  var params = new URLSearchParams(window.location.search);
  if (params.has("shot")) {
    // Screenshot framing: canvas fills the window exactly, no page chrome.
    var wrap = document.getElementById("wrap");
    wrap.style.maxWidth = "none"; wrap.style.padding = "0";
    canvas.style.border = "none"; canvas.style.borderRadius = "0";
    document.querySelector("p.howto").style.display = "none";
    DC.setupShot(state, params.get("shot"));
    state.now = 5000;
    DC.render(ctx, state);
    window.__shotReady = true;
    return;
  }
  if (params.has("autotest")) {
    DC.runAutotest(state);
    DC.render(ctx, state);
    return;
  }
  var last = performance.now();
  function frame(t) {
    var dt = Math.min(100, t - last);
    last = t;
    DC.tick(state, dt);
    DC.render(ctx, state);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", DC.boot);
} else {
  DC.boot();
}
